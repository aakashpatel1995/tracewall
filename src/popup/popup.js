// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { categoryLabel } from '../history/follow.js';
import { showVersion } from '../version.js';
import { loadTrackers, lookupTracker } from '../trackers.js';
import { pageKey } from '../exempt.js';
import { formatBytes } from '../savings.js';
import { recapBanner } from '../recap/banner.js';
import { badgeName, parseKey, showWinOnBadge } from '../achievements.js';
import { FP_PREFIX, sameSite } from '../fingerprint.js';
import { t, tp, num, localize } from '../i18n.js';
import { adLeakUrl, browserName, popupLeakUrl } from '../options/report.js';
import { siteOf, isStrictValue } from '../popups.js';
import { PAUSE_MINUTES, isPaused, minutesLeft } from '../pause.js';

// Firefox for Android opens the popup as a full page (see popup.css), and
// pages opened from it would load behind it, so it closes itself there.
const MOBILE = /Android/.test(navigator.userAgent);
if (MOBILE) document.documentElement.classList.add('mobile');

/** Open a page in a new tab; on a phone, also close the popup to show it. */
async function openTab(url) {
  await chrome.tabs.create({ url });
  if (MOBILE) window.close();
}

localize(document);

const hostEl = document.getElementById('host');
const countEl = document.getElementById('count');
const countNumber = document.getElementById('count-number');
const statusPill = document.getElementById('status');
const power = document.getElementById('power');
const actions = document.getElementById('actions');
const toggleSite = document.getElementById('toggle-site');
const togglePage = document.getElementById('toggle-page');
const pickButton = document.getElementById('pick');
const pauseButton = document.getElementById('pause');
const reloadButton = document.getElementById('reload');
const resetCustom = document.getElementById('reset-custom');
const reportAds = document.getElementById('report-ads');
const strictRow = document.getElementById('strict-row');
const strictSwitch = document.getElementById('strict');
const strictAuto = document.getElementById('strict-auto');

const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
const url = tab?.url ? new URL(tab.url) : null;
const isWebPage = url && (url.protocol === 'http:' || url.protocol === 'https:');
const host = isWebPage ? url.hostname.replace(/^www\./, '') : null;
const page = isWebPage ? pageKey(tab.url) : null; // this exact page, without query string
const site = isWebPage ? siteOf(url.hostname.toLowerCase()) : null; // "news.bbc.co.uk" -> "bbc.co.uk"

// What the service worker logged for this tab's current page (src/blocklog.js).
const key = `tab:${tab?.id}`;
const stored = (await chrome.storage.session.get(key))[key];
const record = stored && url && stored.site === url.hostname ? stored : null;

// --- State and rendering ---------------------------------------------------
//
// Everything the top of the popup shows comes from `state`. A switch or button
// changes the state and calls render(); the popup stays open and the page is
// not reloaded behind the user's back. A change that only applies to newly
// loaded pages shows a "Reload page to apply" button instead.

const saved = await chrome.storage.local.get(['enabled', 'allowlist', 'exemptPages', 'customSelectors', 'strictPopups', 'pausedUntil']);
const state = {
  enabled: saved.enabled ?? true,
  allowlist: saved.allowlist ?? [], // exempt sites
  exemptPages: saved.exemptPages ?? [], // exempt single pages
  customSelectors: saved.customSelectors ?? {},
  strictPopups: saved.strictPopups ?? {}, // site -> 'on' | 'auto' | 'off'
  pausedUntil: saved.pausedUntil, // set while "Pause for 10 minutes" runs (src/pause.js)
  needsReload: false,
};

// The allowlist entry that covers this host: the host itself or a parent domain.
const coveringEntry = () => state.allowlist.find((entry) => host === entry || host.endsWith('.' + entry));

function render() {
  const siteExempt = Boolean(host && coveringEntry());
  const pageExempt = Boolean(page && state.exemptPages.includes(page));
  const paused = siteExempt || pageExempt;
  const status = !state.enabled ? 'off' : paused ? 'paused' : 'protected';

  power.checked = state.enabled;
  document.body.classList.toggle('off', !state.enabled);

  statusPill.textContent = { off: t('popup_statusOff'), paused: t('popup_statusExempt'), protected: t('popup_statusProtected') }[status];
  statusPill.className = `pill ${status}`;
  statusPill.hidden = !host && state.enabled;

  hostEl.textContent = host ?? t('popup_notWebPage');
  countNumber.hidden = true;
  if (!state.enabled && isPaused(state.pausedUntil, Date.now())) {
    countEl.textContent = t('popup_pausedFor', num(minutesLeft(state.pausedUntil, Date.now())));
  } else if (!state.enabled) {
    countEl.textContent = t('popup_turnedOff');
  } else if (!host) {
    countEl.textContent = t('popup_onlyWebPages');
  } else if (paused) {
    countEl.textContent = t(siteExempt ? 'popup_siteExempt' : 'popup_pageExempt');
  } else {
    const n = record?.total ?? 0;
    countNumber.textContent = num(n);
    countNumber.hidden = false;
    // The big number above is n; this is the rest of the sentence after it.
    countEl.textContent = tp('popup_blockedOnPage', n);
    if (record?.bytes) {
      countEl.append(t('popup_bytesSaved', formatBytes(record.bytes)));
      countEl.title = t('popup_bytesSavedHint');
    }
  }

  const siteControls = Boolean(host) && state.enabled;
  actions.hidden = !siteControls;
  toggleSite.textContent = siteExempt ? t('popup_unexemptSite') : t('popup_exemptSite');
  toggleSite.classList.toggle('primary', siteExempt);
  // The page button is pointless once the whole site is exempt.
  togglePage.hidden = siteExempt || !page;
  togglePage.textContent = pageExempt ? t('popup_unexemptPage') : t('popup_exemptPage');
  togglePage.classList.toggle('primary', pageExempt);

  // Only where Tracewall is actually blocking: a report from a paused site says nothing.
  reportAds.hidden = !siteControls || paused;

  const hidden = host ? (state.customSelectors[host]?.length ?? 0) : 0;
  resetCustom.hidden = !siteControls || !hidden;
  resetCustom.textContent = tp('popup_restoreHidden', hidden);

  // Strict pop-up blocking for this site (src/popups.js).
  const strict = state.strictPopups[site];
  strictRow.hidden = !siteControls || paused;
  strictSwitch.checked = isStrictValue(strict);
  strictAuto.hidden = strict !== 'auto';

  reloadButton.hidden = !(state.needsReload && host);
}

/** Ask the service worker to apply a setting. Returns false if it failed. */
async function send(message) {
  try {
    return (await chrome.runtime.sendMessage(message))?.ok === true;
  } catch {
    return false;
  }
}

// Main on/off switch.
power.addEventListener('change', async () => {
  const enabled = power.checked;
  power.disabled = true;
  if (await send({ type: 'setEnabled', enabled })) {
    state.enabled = enabled;
    state.pausedUntil = undefined; // the switch ends a pause
    state.needsReload = true;
  }
  power.disabled = false;
  render(); // also puts the switch back if the change failed
});

// Pause everywhere for a few minutes (src/pause.js), for a sign-in or a robot
// check that fails while Tracewall is on. The page reloads so it can try again.
pauseButton.addEventListener('click', async () => {
  pauseButton.disabled = true;
  if (await send({ type: 'pause' })) {
    state.enabled = false;
    state.pausedUntil = Date.now() + PAUSE_MINUTES * 60_000;
    if (tab?.id && isWebPage) chrome.tabs.reload(tab.id).catch(() => {});
  }
  pauseButton.disabled = false;
  render();
});

// Exempt this site, or stop exempting it. The full list is on the options page.
toggleSite.addEventListener('click', async () => {
  const entry = coveringEntry();
  const allowlist = entry ? state.allowlist.filter((e) => e !== entry) : [...state.allowlist, host];
  toggleSite.disabled = true;
  if (await send({ type: 'setAllowlist', allowlist })) {
    state.allowlist = allowlist;
    state.needsReload = true;
  }
  toggleSite.disabled = false;
  render();
});

// Exempt only this page, or stop exempting it.
togglePage.addEventListener('click', async () => {
  const pages = state.exemptPages.includes(page)
    ? state.exemptPages.filter((p) => p !== page)
    : [...state.exemptPages, page];
  togglePage.disabled = true;
  if (await send({ type: 'setExemptPages', pages })) {
    state.exemptPages = pages;
    state.needsReload = true;
  }
  togglePage.disabled = false;
  render();
});

// Strict pop-up blocking: every new tab this site opens that the user did not
// click a link to is closed. Turned off here, it stays off (no automatic re-enable).
strictSwitch.addEventListener('change', async () => {
  const { strictPopups = {} } = await chrome.storage.local.get('strictPopups');
  state.strictPopups = { ...strictPopups, [site]: strictSwitch.checked ? 'on' : 'off' };
  await chrome.storage.local.set({ strictPopups: state.strictPopups });
  render();
});

// A pop-up that got through: a page on another site opened this tab, and not from a link the user clicked.
// One click closes it and turns on strict pop-up blocking for that site;
// "Close it and report it" also opens a pre-filled report the user reviews.
// src/popups.js marks tabs a page opened without a click on a link to them.
const openedBy = isWebPage && state.enabled ? (await chrome.storage.session.get(`opened:${tab.id}`))[`opened:${tab.id}`] : null;
const opener = openedBy ? { id: openedBy.openerTabId, url: openedBy.fromUrl } : null;
const openerUrl = opener ? new URL(opener.url) : null;
if (openerUrl && siteOf(openerUrl.hostname.toLowerCase()) !== site) {
  const from = openerUrl.hostname.replace(/^www\./, '');
  const closeButton = document.getElementById('popup-ad-close');
  closeButton.textContent = t('popup_popupAdClose', from);
  document.getElementById('popup-ad').hidden = false;
  const closePopup = (reportUrl) =>
    send({ type: 'closePopup', tabId: tab.id, openerTabId: opener.id, url: tab.url, fromUrl: opener.url, reportUrl });
  closeButton.addEventListener('click', () => closePopup());
  document.getElementById('popup-ad-report').addEventListener('click', () =>
    closePopup(popupLeakUrl({
      from: openerUrl.hostname,
      to: url.hostname,
      version: chrome.runtime.getManifest().version,
      browser: browserName(navigator.userAgent),
      platform: navigator.userAgentData?.platform ?? '',
      lang: chrome.i18n.getUILanguage(),
    })));
}

// Element picker: hide anything on the page by clicking it.
pickButton.addEventListener('click', async () => {
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, files: ['src/picker.js'] });
  window.close(); // the picker needs the page, so get out of the way
});

// Bring back the elements the user hid on this site.
resetCustom.addEventListener('click', async () => {
  delete state.customSelectors[host];
  await chrome.storage.local.set({ customSelectors: state.customSelectors });
  state.needsReload = true;
  render();
});

reloadButton.addEventListener('click', async () => {
  await chrome.tabs.reload(tab.id);
  window.close();
});

render();

// Cookie banner: Tracewall clicked "Reject all" on this page (src/consent.js).
const consentKey = `consent:${tab?.id}`;
const consent = (await chrome.storage.session.get(consentKey))[consentKey];
document.getElementById('consent').hidden = !(consent?.outcome === 'rejected' && isWebPage && state.enabled);

// --- Blocked on this page --------------------------------------------------

const blockedList = document.getElementById('blocked-list');
const blockedDomains = Object.entries(record?.domains ?? {}).sort((a, b) => b[1] - a[1]);
const trackers = await loadTrackers();
for (const [domain, n] of blockedDomains) {
  const li = document.createElement('li');
  const owner = lookupTracker(trackers, domain);
  const dot = document.createElement('span');
  // "Session replay" -> class "session-replay", coloured in theme.css
  dot.className = `dot ${owner ? owner.category.toLowerCase().replace(/\s+/g, '-') : ''}`;
  const name = document.createElement('span');
  name.className = 'host';
  name.textContent = name.title = domain;
  if (owner) {
    const label = document.createElement('small');
    label.textContent = t('popup_trackerOwner', owner.company, categoryLabel(owner.category));
    name.append(label);
  }
  const count = document.createElement('span');
  count.className = 'n';
  count.textContent = num(n);
  li.append(dot, name, count);
  blockedList.append(li);
}
if (!blockedDomains.length) {
  const li = document.createElement('li');
  li.className = 'empty';
  li.textContent = t('popup_nothingBlocked');
  blockedList.append(li);
}

// --- Fingerprinting on this page (src/fingerprint/detect.js) --------------------

const fpRecord = (await chrome.storage.session.get(`fp:${tab?.id}`))[`fp:${tab?.id}`];
const fpScripts = fpRecord && isWebPage && state.enabled ? Object.entries(fpRecord.scripts) : [];
let { fingerprintBlocked = [], fingerprintAuto = {} } = await chrome.storage.local.get(['fingerprintBlocked', 'fingerprintAuto']);
// A blocked script no longer runs, so this page cannot report it. Keep showing
// blocked scripts this site loaded before (from the history), so Undo stays in reach.
if (isWebPage && state.enabled && fingerprintBlocked.length) {
  const stored = await chrome.storage.local.get(null);
  const seen = new Map();
  for (const [key, rows] of Object.entries(stored)) {
    if (!key.startsWith(FP_PREFIX)) continue;
    for (const r of rows) if (r.site === url.hostname && fingerprintBlocked.includes(r.host)) seen.set(r.host, r.tech);
  }
  for (const [blockedHost, tech] of seen) if (!fpScripts.some(([h]) => h === blockedHost)) fpScripts.push([blockedHost, tech]);
}
const techniqueLabel = (tech) => t(`fp_${tech}`);

function renderFingerprints() {
  const section = document.getElementById('fingerprints');
  section.hidden = !fpScripts.length;
  if (!fpScripts.length) return;
  document.getElementById('fp-title').textContent = tp('popup_fpTitle', fpScripts.length);
  document.getElementById('fp-list').replaceChildren(
    ...fpScripts.map(([fpHost, techniques]) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'host';
      name.textContent = name.title = fpHost;
      const owner = lookupTracker(trackers, fpHost);
      const own = sameSite(fpHost, host ?? '');
      const label = document.createElement('small');
      const auto = fingerprintAuto[fpHost] && fingerprintBlocked.includes(fpHost) ? t('popup_fpAutoBlocked') : null;
      label.textContent = [own ? t('popup_fpThisSite') : owner?.company, auto, techniques.map(techniqueLabel).join(', ')].filter(Boolean).join(' · ');
      name.append(label);
      li.append(name);
      if (!own) {
        // The site's own scripts cannot be blocked without breaking it.
        const blocked = fingerprintBlocked.includes(fpHost);
        const button = document.createElement('button');
        button.type = 'button';
        button.className = `btn fp-block${blocked ? ' on' : ''}`;
        button.textContent = blocked ? t('popup_fpUnblock') : t('popup_fpBlock');
        button.addEventListener('click', async () => {
          const next = blocked ? fingerprintBlocked.filter((h) => h !== fpHost) : [...fingerprintBlocked, fpHost];
          const response = await chrome.runtime.sendMessage({ type: 'setFingerprintBlocked', hosts: next }).catch(() => null);
          if (response?.ok) {
            fingerprintBlocked = next;
            delete fingerprintAuto[fpHost];
            state.needsReload = true;
            render();
            renderFingerprints();
          }
        });
        li.append(button);
      }
      return li;
    }),
  );
}
renderFingerprints();

// Firefox for Android ignores openOptionsPage() from the popup.
document.getElementById('open-exempt').addEventListener('click', () =>
  MOBILE ? openTab(chrome.runtime.getURL('src/options/options.html')) : chrome.runtime.openOptionsPage());

showVersion(document.getElementById('version'), document.getElementById('update'));

// "Ads still showing on this site?": a pre-filled GitHub issue with this site's
// name (no page address) that the user reviews and submits themselves.
reportAds.addEventListener('click', () =>
  openTab(
    adLeakUrl({
      hostname: url.hostname,
      version: chrome.runtime.getManifest().version,
      browser: browserName(navigator.userAgent),
      platform: navigator.userAgentData?.platform ?? '',
      lang: chrome.i18n.getUILanguage(),
    }),
  ));

const openRecap = (period) =>
  openTab(chrome.runtime.getURL(`src/recap/recap.html${period ? `?period=${period}` : ''}`));
document.getElementById('open-recap').addEventListener('click', () => openRecap());
showRecapBanner();

/** The recap banner: a finished recap when one is ready, else this month's. See src/recap/banner.js. */
async function showRecapBanner() {
  const all = await chrome.storage.local.get(null);
  const banner = recapBanner(new Date(), all, all.recapSeen ?? []);
  if (!banner) return; // the footer link stays as the way in
  const button = document.getElementById('recap-banner');
  document.getElementById('recap-title').textContent = banner.title;
  document.getElementById('recap-sub').textContent = banner.sub;
  button.classList.toggle('ready', banner.ready);
  button.hidden = false;
  document.getElementById('open-recap').hidden = true;
  button.addEventListener('click', async () => {
    // A finished recap stops being announced once it has been opened.
    if (banner.ready) await chrome.storage.local.set({ recapSeen: [...(all.recapSeen ?? []), banner.period].slice(-24) });
    openRecap(banner.period);
  });
}

document.getElementById('open-history').addEventListener('click', () => {
  openTab(chrome.runtime.getURL('src/history/history.html'));
});

// --- Filter lists ----------------------------------------------------------

const enabledRulesets = new Set(await chrome.declarativeNetRequest.getEnabledRulesets());
for (const checkbox of document.querySelectorAll('input[data-ruleset]')) {
  const id = checkbox.dataset.ruleset;
  checkbox.checked = enabledRulesets.has(id);
  checkbox.addEventListener('change', async () => {
    try {
      await chrome.declarativeNetRequest.updateEnabledRulesets(
        checkbox.checked ? { enableRulesetIds: [id] } : { disableRulesetIds: [id] },
      );
      // The service worker re-registers the cookie-banner CSS to match.
      chrome.runtime.sendMessage({ type: 'rulesetsChanged' }).catch(() => {});
    } catch {
      checkbox.checked = !checkbox.checked; // e.g. Chrome's rule quota is exhausted
    }
  });
}

// --- New badge levels, and the rating request -----------------------------------
//
// New badge levels since the achievements were last seen (src/achievements.js)
// are announced here. Opening the popup also clears the volt toolbar badge
// that announced them.
//
// The rating request shows once, a week after install, or after three days
// when there is a new badge level to celebrate, with the user's own count of
// blocked ads and trackers. Nothing is sent anywhere: "Rate it" only opens
// the store page in a new tab.

const DAY_MS = 24 * 60 * 60 * 1000;
const REVIEWS_URL = 'https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo/reviews';
{
  const { achievements, installedAt, ratePrompt, stats } = await chrome.storage.local.get(['achievements', 'installedAt', 'ratePrompt', 'stats']);
  const fresh = Object.entries(achievements?.unlocked ?? {})
    .filter(([, time]) => time > (achievements.seen ?? 0))
    .map(([key]) => parseKey(key))
    .filter(Boolean)
    .sort((a, b) => b.level - a.level);
  const button = document.getElementById('badge-banner');
  if (fresh.length) {
    const [first] = fresh;
    document.getElementById('badge-icon').textContent = fresh.length === 1 ? first.icon : '🏅';
    document.getElementById('badge-text').textContent =
      fresh.length === 1 ? t('popup_newBadge', badgeName(first.id), num(first.level)) : tp('popup_newBadges', fresh.length);
    button.hidden = false;
    // One new level: straight to its share card. Several: to the list, where each has Share.
    if (fresh.length === 1) document.querySelector('#badge-banner .badge-go').textContent = t('popup_recapShare');
    const hash = fresh.length === 1 ? `#share-badge=${first.id}` : '#achievements';
    button.addEventListener('click', () => {
      chrome.tabs.create({ url: chrome.runtime.getURL(`src/history/history.html${hash}`) });
      window.close();
    });
  }
  // The win has been shown: the toolbar badge goes back to its usual colour.
  if (achievements) chrome.storage.local.set({ achievements: { ...achievements, shownInPopup: Date.now() } });
  showWinOnBadge(false);

  const rate = document.getElementById('rate');
  const age = installedAt ? Date.now() - installedAt : 0;
  rate.hidden = Boolean(ratePrompt) || !installedAt || !(age >= 7 * DAY_MS || (age >= 3 * DAY_MS && fresh.length > 0));
  if (!rate.hidden && (stats?.total ?? 0) >= 100) document.getElementById('rate-question').textContent = t('popup_rateBlocked', num(stats.total));
  const closeRatePrompt = async () => {
    rate.hidden = true;
    await chrome.storage.local.set({ ratePrompt: 'done' });
  };
  document.getElementById('rate-open').addEventListener('click', async () => {
    await closeRatePrompt();
    openTab(REVIEWS_URL);
  });
  document.getElementById('rate-dismiss').addEventListener('click', closeRatePrompt);
}

// Everything is drawn: from now on, switches slide when clicked.
requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.remove('preload')));
