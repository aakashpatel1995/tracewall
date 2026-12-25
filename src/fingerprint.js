// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Fingerprinting reports from src/fingerprint/detect.js (via src/content.js):
// checked, kept per tab for the popup, and recorded in the history.
//
//   chrome.storage.session "fp:<tabId>"              { site, scripts: { host: [techniques] } }
//   chrome.storage.local   "fingerprints:<YYYY-MM-DD>" [{ t, site, host, tech: [...] }], newest first
//                          "fingerprintWatch"          false when the user switched spotting off
//                          "fingerprintBlocked"        [hosts] the user chose to block
//
// Spotting is on by default and only watches. Blocking is the user's choice per
// script host (the popup's "Block" button): a third-party host is then blocked
// on every site, by a dynamic rule built in src/background.js.

import { dateKey } from './achievements.js';
import { baseDomain } from './history/follow.js';

export const TECHNIQUES = ['audio', 'canvas', 'device', 'fonts', 'webgl'];
export const FP_PREFIX = 'fingerprints:';
const tabKey = (tabId) => `fp:${tabId}`;
const HOST_RE = /^(?=.{1,253}$)[a-z0-9-]+(\.[a-z0-9-]+)*$/;

/** A report as sent by the page, cleaned; null if it is not well formed. */
export function cleanReport(message) {
  const host = typeof message?.host === 'string' ? message.host.toLowerCase() : '';
  if (!HOST_RE.test(host) || !Array.isArray(message.techniques)) return null;
  const techniques = TECHNIQUES.filter((t) => message.techniques.includes(t));
  return techniques.length ? { host, techniques } : null;
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

/** Is host part of the site itself (its own domain or a subdomain)? */
export const sameSite = (host, site) => baseDomain(host) === baseDomain(site);

let queue = Promise.resolve();

/** Handle a "fingerprint" message from a page. */
export function handleFingerprint(message, sender) {
  const report = cleanReport(message);
  if (!report || !sender.tab) return;
  queue = queue.then(() => record(report, sender.tab)).catch(() => {});
}

async function record({ host, techniques }, tab) {
  const key = tabKey(tab.id);
  const site = hostOf(tab.url);
  const stored = (await chrome.storage.session.get(key))[key];
  const entry = stored?.site === site ? stored : { site, scripts: {} };
  const before = entry.scripts[host] ?? [];
  const merged = [...new Set([...before, ...techniques])].sort();
  entry.scripts[host] = merged;
  await chrome.storage.session.set({ [key]: entry });

  const { historyEnabled = true } = await chrome.storage.local.get('historyEnabled');
  if (tab.incognito || !historyEnabled || !site || merged.length === before.length) return;
  const day = FP_PREFIX + dateKey(Date.now());
  const rows = (await chrome.storage.local.get(day))[day] ?? [];
  const row = rows.find((r) => r.site === site && r.host === host);
  if (row) {
    row.tech = [...new Set([...row.tech, ...merged])].sort();
    row.t = Date.now();
  } else {
    rows.unshift({ t: Date.now(), site, host, tech: merged });
  }
  rows.length = Math.min(rows.length, 2000);
  await chrome.storage.local.set({ [day]: rows });
}

/**
 * Who fingerprinted, from history rows: [{ host, sites: [site], tech: [...] }],
 * most sites first, and the number of sites with any fingerprinting.
 */
export function fingerprintReport(rows) {
  const byHost = new Map();
  const sites = new Set();
  for (const { site, host, tech } of rows) {
    sites.add(site);
    const e = byHost.get(host) ?? { host, sites: new Set(), tech: new Set() };
    e.sites.add(site);
    tech.forEach((t) => e.tech.add(t));
    byHost.set(host, e);
  }
  const hosts = [...byHost.values()]
    .map((e) => ({ host: e.host, sites: [...e.sites].sort(), tech: [...e.tech].sort() }))
    .sort((a, b) => b.sites.length - a.sites.length || a.host.localeCompare(b.host));
  return { siteCount: sites.size, hosts };
}

// A new page starts a new list; a closed tab forgets its list.
chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => {
  if (frameId === 0) chrome.storage.session.remove(tabKey(tabId));
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove(tabKey(tabId)));
