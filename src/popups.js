// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Pop-up and pop-under ads: new tabs or windows a page opens that go to an
// ad address. Chrome's blocking rules cannot act on those, so watch each new
// tab a page opens for its first seconds, through any redirects, and close
// it if it lands on an address from EasyList's pop-up filters
// (rules/popups.json, made by scripts/lib/popups.mjs). Nothing is sent
// anywhere.

const WATCH_MS = 10000;

/** rules/popups.json with its patterns made ready to match. */
export function compilePopupData(raw) {
  const ready = (r) => ({ ...r, rx: new RegExp(r.re, 'i') });
  return { domains: new Set(raw.domains), rules: raw.rules.map(ready), exceptions: raw.exceptions.map(ready) };
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return '';
  }
};

// The site a host belongs to, near enough: "news.bbc.co.uk" -> "bbc.co.uk".
const siteOf = (host) => {
  const parts = host.split('.');
  const n = parts.length >= 3 && parts.at(-1).length === 2 && parts.at(-2).length <= 3 ? 3 : 2;
  return parts.slice(-n).join('.');
};
const onSite = (host, list) => list.some((d) => host === d || host.endsWith('.' + d));

/** Whether a new tab going to `url`, opened from a page at `openerUrl`, is a pop-up ad. */
export function isPopupAd(url, openerUrl, data) {
  if (!/^https?:/i.test(url)) return false;
  const host = hostOf(url);
  const opener = hostOf(openerUrl);
  if (!host) return false;
  const applies = (r) =>
    (!r.tp || siteOf(host) !== siteOf(opener)) && (!r.inc || onSite(opener, r.inc)) && (!r.exc || !onSite(opener, r.exc));
  if (data.exceptions.some((r) => applies(r) && r.rx.test(url))) return false;
  for (let h = host; h.includes('.'); h = h.slice(h.indexOf('.') + 1)) {
    if (data.domains.has(h)) return true;
  }
  return data.rules.some((r) => applies(r) && r.rx.test(url));
}

let data;
const loadData = () =>
  (data ??= fetch(chrome.runtime.getURL('rules/popups.json'))
    .then((r) => r.json())
    .then(compilePopupData));

/**
 * Start watching new tabs. `shouldBlock(openerUrl)` says whether Tracewall
 * is on for the page that opened it; `onBlocked(openerTabId, url)` is told of
 * each pop-up closed.
 */
export function watchPopups({ shouldBlock, onBlocked = () => {} }) {
  const watched = new Map(); // new tab id -> { opener: Promise<{ url, tabId }>, until }

  const check = async (tabId, url) => {
    const entry = watched.get(tabId);
    if (!entry || !url) return;
    if (Date.now() > entry.until) {
      watched.delete(tabId);
      return;
    }
    const opener = await entry.opener;
    if (!opener.url || !(await shouldBlock(opener.url))) return;
    if (!isPopupAd(url, opener.url, await loadData())) return;
    if (!watched.delete(tabId)) return; // already closed by another check
    await chrome.tabs.remove(tabId).catch(() => {});
    onBlocked(opener.tabId, url);
  };

  chrome.webNavigation.onCreatedNavigationTarget.addListener(({ sourceTabId, tabId, url }) => {
    const opener = chrome.tabs.get(sourceTabId).then(
      (tab) => ({ url: tab.url ?? '', tabId: sourceTabId }),
      () => ({ url: '', tabId: sourceTabId }),
    );
    watched.set(tabId, { opener, until: Date.now() + WATCH_MS });
    check(tabId, url);
  });
  // Where the new tab goes next, and every redirect on the way.
  chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId, url }) => {
    if (frameId === 0) check(tabId, url);
  });
  chrome.webRequest.onBeforeRedirect.addListener(
    ({ tabId, redirectUrl }) => check(tabId, redirectUrl),
    { urls: ['<all_urls>'], types: ['main_frame'] },
  );
  chrome.tabs.onRemoved.addListener((tabId) => watched.delete(tabId));
}
