// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Records what was blocked, so the popup and the history page can show it.
//
// declarativeNetRequest does the blocking but does not report the URLs it
// blocked. A blocked request does fail with ERR_BLOCKED_BY_CLIENT, though, and
// the (read-only) webRequest API lets us observe that.
//
// Two stores:
//   chrome.storage.session  "tab:<id>"  what was blocked on each tab's current page
//   chrome.storage.local    "history:<YYYY-MM-DD>"  that day's activity, newest first
//                           "stats"                 running totals per blocked domain, and the
//                                                   estimated data saved (src/savings.js)
//                           "popups"                pop-up ads closed: { total, sites: { site: { n, t, to } } }
//                           "summary:<YYYY-MM>"     a finished month in counts and company
//                                                   names only, no sites, for the yearly recap
//
// History is split into one key per day so that logging a block only rewrites
// today's rows, however much older history there is.
//
// Everything stays on this device. Incognito tabs are never written to history,
// and the user can switch history off on the history page ("historyEnabled").

import { estimateBytes } from './savings.js';
import { loadTrackers } from './trackers.js';
import { SUMMARY_PREFIX, averageBlockBytes, monthOf, summarize } from './recap/summary.js';
import { checkAchievements } from './achievements.js';
import { maybeWeeklySummary } from './weekly.js';
import { compactDay } from './compact.js';
import { wasBlocked } from './blocked.js';

const FLUSH_MS = 1000; // batch writes: a page can trigger dozens of blocks at once
const RETENTION_DAYS = 90; // older days are deleted
const DAY_ROW_LIMIT = 5000; // rows kept per day
const DOMAIN_LIMIT = 10000; // domains kept in the totals
const POPUP_SITE_LIMIT = 500; // sites kept in the pop-up list

export const HISTORY_PREFIX = 'history:';

function dayKey(time) {
  const d = new Date(time);
  const pad = (n) => String(n).padStart(2, '0');
  return `${HISTORY_PREFIX}${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** Delete days older than the retention period. Runs when a new day starts. */
async function pruneOldDays() {
  const cutoff = dayKey(Date.now() - RETENTION_DAYS * 86_400_000);
  const keys = Object.keys(await chrome.storage.local.get(null));
  const fpCutoff = `fingerprints:${cutoff.slice(HISTORY_PREFIX.length)}`; // see src/fingerprint.js
  const expired = keys.filter(
    (k) => k === 'history' || (k.startsWith(HISTORY_PREFIX) && k < cutoff) || (k.startsWith('fingerprints:') && k < fpCutoff),
  );
  if (expired.length) await chrome.storage.local.remove(expired);
}

export const tabKey = (tabId) => `tab:${tabId}`;

/**
 * The toolbar badge shows how many requests were blocked on the tab's page,
 * the same number as the popup. Chrome's own action count is not used: it
 * also counts requests that were only given the Global Privacy Control header.
 * A tab with nothing blocked falls back to the global text ("" or "off").
 */
export const badgeText = (count) => (count >= 1000 ? `${Math.floor(count / 1000)}k` : count ? String(count) : null);

function setTabBadge(tabId, count) {
  chrome.action.setBadgeText({ tabId, text: badgeText(count) }).catch(() => {}); // the tab may be gone
}

/** Show each open tab's count again (on), or clear them all so "off" shows (off). */
export async function refreshBadges(enabled) {
  const records = await chrome.storage.session.get(null);
  const tabs = await chrome.tabs.query({});
  for (const tab of tabs) setTabBadge(tab.id, enabled ? (records[tabKey(tab.id)]?.total ?? 0) : 0);
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

let pending = [];
let timer;
let queue = Promise.resolve();

function enqueue(event) {
  pending.push(event);
  timer ??= setTimeout(() => {
    timer = undefined;
    queue = queue.then(flush).catch(() => {});
  }, FLUSH_MS);
}

async function newTabRecord(tabId, site) {
  const tab = await chrome.tabs.get(tabId).catch(() => null);
  return {
    site: site ?? hostOf(tab?.url ?? ''),
    total: 0,
    bytes: 0, // estimated data saved on this page
    domains: {},
    incognito: Boolean(tab?.incognito),
  };
}

async function flush() {
  const events = pending.sort((a, b) => a.time - b.time);
  pending = [];

  const tabs = await chrome.storage.session.get([...new Set(events.map((e) => tabKey(e.tabId)))]);
  const { stats = { total: 0, since: Date.now(), domains: {} }, historyEnabled = true, popups = { total: 0, sites: {} } } =
    await chrome.storage.local.get(['stats', 'historyEnabled', 'popups']);
  let popupsChanged = false;
  const days = {}; // the day keys this batch touches
  let newDay = false;

  for (const event of events) {
    const key = tabKey(event.tabId);
    if (event.kind === 'page') {
      tabs[key] = await newTabRecord(event.tabId, event.host); // new page: start over
      continue;
    }

    const record = (tabs[key] ??= await newTabRecord(event.tabId));
    record.total++;
    const bytes = estimateBytes(event.type);
    record.bytes = (record.bytes ?? 0) + bytes;
    record.domains[event.host] = (record.domains[event.host] ?? 0) + 1;
    if (record.incognito || !historyEnabled) continue; // history is optional, see the history page

    if (event.type === 'popup') {
      // Which site opened it, and where it tried to go (site names only).
      const from = event.from || record.site;
      const entry = (popups.sites[from] ??= { n: 0 });
      entry.n++;
      entry.t = event.time;
      entry.to = event.host;
      popups.total++;
      popupsChanged = true;
    }

    const day = dayKey(event.time);
    if (!days[day]) {
      const stored = (await chrome.storage.local.get(day))[day];
      if (!stored) newDay = true;
      days[day] = stored ?? [];
    }
    const history = days[day];
    stats.total++;
    stats.bytes = (stats.bytes ?? 0) + bytes;
    stats.bytesSince ??= event.time; // installs from before 1.2.0 started counting here
    stats.domains[event.host] = (stats.domains[event.host] ?? 0) + 1;

    // Repeated blocks of the same domain on the same site collapse into one row.
    const latest = history[0];
    if (latest && latest.site === record.site && latest.host === event.host) {
      latest.n++;
      latest.b = (latest.b ?? 0) + bytes;
      latest.t = event.time;
    } else {
      history.unshift({ t: event.time, site: record.site, host: event.host, n: 1, b: bytes });
    }
  }

  await chrome.storage.session.set(tabs);
  for (const [key, record] of Object.entries(tabs)) setTabBadge(Number(key.slice(4)), record.total);
  if (popupsChanged) {
    const sites = Object.entries(popups.sites);
    if (sites.length > POPUP_SITE_LIMIT) popups.sites = Object.fromEntries(sites.sort((a, b) => b[1].t - a[1].t).slice(0, POPUP_SITE_LIMIT * 0.8));
    await chrome.storage.local.set({ popups });
  }
  if (!Object.keys(days).length) return;

  for (const [day, history] of Object.entries(days)) days[day] = compactDay(history, DAY_ROW_LIMIT); // combines, never drops counts
  const domains = Object.entries(stats.domains);
  if (domains.length > DOMAIN_LIMIT) {
    // Keep the most-blocked domains so the table cannot grow without bound.
    stats.domains = Object.fromEntries(domains.sort((a, b) => b[1] - a[1]).slice(0, DOMAIN_LIMIT * 0.8));
  }
  await chrome.storage.local.set({ ...days, stats });
  if (newDay) {
    await rollUpMonths();
    await pruneOldDays();
    await maybeWeeklySummary(loadTrackers).catch(() => {});
  }
  await checkAchievements({ force: newDay, loadTrackers }).catch(() => {}); // at most once a minute

}

/**
 * Keep a summary of every finished month that has history and no summary yet,
 * before its days age out. A summary holds counts and company names only, so
 * the yearly recap works after the 90 days of detailed history are gone.
 */
async function rollUpMonths() {
  const all = await chrome.storage.local.get(null);
  const thisMonth = monthOf(Date.now());
  const byMonth = {};
  for (const key of Object.keys(all)) {
    if (!key.startsWith(HISTORY_PREFIX)) continue;
    const month = key.slice(HISTORY_PREFIX.length, HISTORY_PREFIX.length + 7);
    if (month < thisMonth && !all[SUMMARY_PREFIX + month]) (byMonth[month] ??= []).push(...all[key]);
  }
  if (!Object.keys(byMonth).length) return;
  const trackers = await loadTrackers();
  const allRows = Object.keys(all).filter((k) => k.startsWith(HISTORY_PREFIX)).flatMap((k) => all[k]);
  const blockBytes = averageBlockBytes(allRows, all.stats);
  const summaries = {};
  for (const [month, rows] of Object.entries(byMonth)) summaries[SUMMARY_PREFIX + month] = summarize(rows, trackers, blockBytes);
  await chrome.storage.local.set(summaries);
}

// A new page loaded in a tab: reset that tab's list.
chrome.webNavigation.onCommitted.addListener((details) => {
  if (details.frameId !== 0) return;
  navigating.delete(details.tabId);
  enqueue({ kind: 'page', tabId: details.tabId, host: hostOf(details.url), time: Math.round(details.timeStamp) });
});

// Tabs that are leaving their page (Firefox aborts their requests).
const navigating = new Set();
chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId }) => frameId === 0 && navigating.add(tabId));
chrome.webNavigation.onErrorOccurred.addListener(({ tabId, frameId }) => frameId === 0 && navigating.delete(tabId));
chrome.tabs.onRemoved.addListener((tabId) => navigating.add(tabId)); // closing aborts too

// A request was blocked.
chrome.webRequest.onErrorOccurred.addListener(
  (details) => {
    if (details.tabId < 0 || !wasBlocked(details, navigating.has(details.tabId))) return;
    enqueue({
      kind: 'block',
      tabId: details.tabId,
      host: hostOf(details.url),
      type: details.type,
      time: Math.round(details.timeStamp),
    });
  },
  { urls: ['<all_urls>'] },
);

/**
 * A pop-up ad that the page at `fromUrl` in `tabId` opened was closed, or a tab
 * it took over was sent back (src/popups.js): count it for that page and site.
 */
export function logPopupBlocked(tabId, url, fromUrl) {
  enqueue({ kind: 'block', tabId, host: hostOf(url), from: hostOf(fromUrl ?? ''), type: 'popup', time: Date.now() });
}

chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove(tabKey(tabId)));
