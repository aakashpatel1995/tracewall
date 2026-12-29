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
export const siteOf = (host) => {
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

// --- Strict pop-up blocking ---------------------------------------------------
//
// Streaming and download sites open ad tabs on addresses no list knows yet.
// On a site with strict pop-up blocking on, a new tab may only go where the
// user clicked a link to, stay on the same site, or open one of the sign-in,
// payment and sharing pages below. Everything else it opens is closed.

const CLICK_MS = 3000;

// Pop-ups people want: sign-in, payment and share windows.
const SAFE_POPUP_SITES = [
  'google.com', 'apple.com', 'microsoftonline.com', 'live.com', 'microsoft.com', 'okta.com', 'auth0.com',
  'facebook.com', 'x.com', 'twitter.com', 'linkedin.com', 'reddit.com', 'pinterest.com', 'tumblr.com',
  'whatsapp.com', 'wa.me', 't.me', 'telegram.me', 'bsky.app', 'vk.com', 'discord.com', 'github.com',
  'paypal.com', 'stripe.com', 'youtube.com',
  // More sign-in and payment windows ("Sign in with ...", "Pay with ...").
  'amazon.com', 'shop.app', 'shopify.com', 'klarna.com', 'afterpay.com', 'clearpay.co.uk', 'affirm.com',
  'venmo.com', 'paypal.me', 'yahoo.com', 'yahoo.co.jp', 'instagram.com', 'tiktok.com', 'twitch.tv',
  'steamcommunity.com', 'steampowered.com', 'gitlab.com', 'bitbucket.org', 'atlassian.com', 'slack.com',
  'zoom.us', 'dropbox.com', 'kakao.com', 'naver.com', 'line.me', 'yandex.ru', 'yandex.com', 'mail.ru',
  'ok.ru', 'qq.com', 'alipay.com',
];

/**
 * Whether, with strict pop-up blocking on, the page at `openerUrl` may open a
 * new tab at `url`. `click` is the user's last click in the opener tab:
 * { href, overlay, time }, where `overlay` marks a link stretched invisibly
 * over the page (the usual way to turn any click into an ad tab).
 */
export function strictAllows(url, openerUrl, click, now = Date.now()) {
  if (!/^https?:/i.test(url)) return true; // about:blank and the like: judge where it goes next
  const host = hostOf(url);
  const site = siteOf(host);
  if (site === siteOf(hostOf(openerUrl))) return true;
  if (onSite(host, SAFE_POPUP_SITES)) return true;
  if (!click || click.overlay || now - click.time > CLICK_MS || !click.href) return false;
  return siteOf(hostOf(click.href)) === site;
}

// --- Tab takeover -------------------------------------------------------------
//
// Some ads skip the new tab and take over the one the user is in: the page
// sends it to an ad address, or reopens itself in a new tab and sends the old
// tab to the ad ("pop-under"). Then the tab is sent back.

// Navigations the user started themselves: never undone.
const USER_TRANSITIONS = new Set(['typed', 'auto_bookmark', 'generated', 'keyword', 'keyword_generated', 'reload', 'start_page', 'auto_toplevel']);

/**
 * Whether the tab's move from `prevUrl` to `url` is an ad taking it over.
 * `opened` is the last new tab this tab opened: { url, time }.
 */
export function isTakeover({ url, prevUrl, transition, qualifiers = [], opened, click, strict, data, now = Date.now() }) {
  if (!/^https?:/i.test(url) || !/^https?:/i.test(prevUrl ?? '')) return false;
  if (USER_TRANSITIONS.has(transition) || qualifiers.includes('forward_back') || qualifiers.includes('from_address_bar')) return false;
  const site = siteOf(hostOf(url));
  const prevSite = siteOf(hostOf(prevUrl));
  if (site === prevSite) return false;
  if (isPopupAd(url, prevUrl, data)) return true;
  // The page reopened itself in a new tab a moment ago, and now leaves.
  if (opened && now - opened.time < CLICK_MS && siteOf(hostOf(opened.url)) === prevSite) return true;
  // Strict site: the user clicked, but not on a link to where the tab is going.
  if (strict && click && now - click.time < CLICK_MS && transition === 'link' && !onSite(hostOf(url), SAFE_POPUP_SITES)) {
    return click.overlay || !click.href || siteOf(hostOf(click.href)) !== site;
  }
  return false;
}

let data;
const loadData = () =>
  (data ??= fetch(chrome.runtime.getURL('rules/popups.json'))
    .then((r) => r.json())
    .then(compilePopupData));

/**
 * Fake download buttons (src/fake-downloads.js): of the download-looking
 * links on the page at `pageUrl` that leave the site, the ones to hide: those
 * going to a pop-up ad address, or all of them where the site has strict
 * pop-up blocking on.
 */
export async function fakeDownloadHrefs(hrefs, pageUrl) {
  const { strictPopups = {} } = await chrome.storage.local.get('strictPopups');
  if (isStrictValue(strictPopups[siteOf(hostOf(pageUrl))])) return hrefs;
  const ads = await loadData();
  return hrefs.filter((href) => isPopupAd(href, pageUrl, ads));
}

/** Strict pop-up blocking per site, from storage: { [site]: 'on' | 'auto' | 'off' }. */
export const isStrictValue = (value) => value === 'on' || value === 'auto';

async function strictSites() {
  const { strictPopups = {} } = await chrome.storage.local.get('strictPopups');
  return strictPopups;
}

/**
 * Start watching new tabs and tab moves. `shouldBlock(openerUrl)` says whether
 * Tracewall is on for the page; `onBlocked(tabId, url)` is told of each pop-up
 * closed or takeover undone, and the page it came from: onBlocked(tabId, url, fromUrl). Returns `recordClick(tabId, click)`, to be fed
 * the user's clicks from src/content.js.
 */
export function watchPopups({ shouldBlock, onBlocked = () => {} }) {
  const watched = new Map(); // new tab id -> { opener: Promise<{ url, tabId }>, until, strictDone }
  const clicks = new Map(); // tab id -> { href, overlay, time }
  const opened = new Map(); // tab id -> the last new tab it opened: { url, time }
  // Tab id -> address its page is on. Kept in session storage: the service
  // worker sleeps between events and would forget it.
  const navKey = (tabId) => `nav:${tabId}`;
  const lastUrl = {
    get: async (tabId) => (await chrome.storage.session.get(navKey(tabId)))[navKey(tabId)],
    set: (tabId, url) => chrome.storage.session.set({ [navKey(tabId)]: url }).catch(() => {}),
    delete: (tabId) => chrome.storage.session.remove(navKey(tabId)).catch(() => {}),
  };

  const strictFor = async (pageUrl) => isStrictValue((await strictSites())[siteOf(hostOf(pageUrl))]);

  // A site that opened a known ad tab gets strict blocking, unless the user turned it off there.
  const markAuto = async (pageUrl) => {
    const site = siteOf(hostOf(pageUrl));
    const sites = await strictSites();
    if (!site || sites[site]) return;
    await chrome.storage.local.set({ strictPopups: { ...sites, [site]: 'auto' } });
  };

  const close = async (tabId, opener, url) => {
    if (!watched.delete(tabId)) return; // already closed by another check
    await chrome.tabs.remove(tabId).catch(() => {});
    onBlocked(opener.tabId, url, opener.url);
  };

  const check = async (tabId, url) => {
    const entry = watched.get(tabId);
    if (!entry || !url) return;
    if (Date.now() > entry.until) {
      watched.delete(tabId);
      return;
    }
    const opener = await entry.opener;
    if (!opener.url || !(await shouldBlock(opener.url))) return;
    if (isPopupAd(url, opener.url, await loadData())) {
      await close(tabId, opener, url);
      markAuto(opener.url);
      return;
    }
    // Judge the first real address the tab is opened at: was it a link the user clicked?
    if (entry.strictDone || !/^https?:/i.test(url)) return;
    entry.strictDone = true;
    // The click can reach us a moment after the tab opens.
    if (!clicks.has(opener.tabId)) await new Promise((r) => setTimeout(r, 300));
    if (strictAllows(url, opener.url, clicks.get(opener.tabId))) return;
    if (await strictFor(opener.url)) {
      await close(tabId, opener, url);
      return;
    }
    // Not strict here: leave it open, but let the popup offer "Pop-up ad? Close it".
    chrome.storage.session.set({ [`opened:${tabId}`]: { fromUrl: opener.url, openerTabId: opener.tabId } }).catch(() => {});
  };

  chrome.webNavigation.onCreatedNavigationTarget.addListener(({ sourceTabId, tabId, url }) => {
    const opener = chrome.tabs.get(sourceTabId).then(
      (tab) => ({ url: tab.url ?? '', tabId: sourceTabId }),
      () => ({ url: '', tabId: sourceTabId }),
    );
    watched.set(tabId, { opener, until: Date.now() + WATCH_MS });
    opened.set(sourceTabId, { url, tabId, time: Date.now() });
    check(tabId, url);
  });
  // Where the new tab goes next, and every redirect on the way.
  chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId, url }) => {
    if (frameId !== 0) return;
    check(tabId, url);
    // A new tab opened at about:blank and sent on: that is the address it was opened for.
    const pending = [...opened.values()].find((o) => o.tabId === tabId);
    if (pending && !/^https?:/i.test(pending.url)) pending.url = url;
  });
  chrome.webRequest.onBeforeRedirect.addListener(
    ({ tabId, redirectUrl }) => check(tabId, redirectUrl),
    { urls: ['<all_urls>'], types: ['main_frame'] },
  );

  // Tab takeover: the tab the user is in was sent somewhere. Send it back if it was an ad.
  chrome.webNavigation.onCommitted.addListener(async ({ tabId, frameId, url, transitionType, transitionQualifiers }) => {
    if (frameId !== 0) return;
    const prevUrl = await lastUrl.get(tabId);
    lastUrl.set(tabId, url);
    if (!prevUrl || !(await shouldBlock(prevUrl))) return;
    const now = Date.now();
    const takeover = isTakeover({
      url, prevUrl, transition: transitionType, qualifiers: transitionQualifiers,
      opened: opened.get(tabId), click: clicks.get(tabId), strict: await strictFor(prevUrl),
      data: await loadData(), now,
    });
    if (!takeover) return;
    opened.delete(tabId);
    clicks.delete(tabId);
    lastUrl.set(tabId, prevUrl);
    await chrome.tabs.goBack(tabId).catch(() => chrome.tabs.update(tabId, { url: prevUrl }).catch(() => {}));
    onBlocked(tabId, url, prevUrl);
  });

  chrome.tabs.onRemoved.addListener((tabId) => {
    watched.delete(tabId);
    clicks.delete(tabId);
    opened.delete(tabId);
    lastUrl.delete(tabId);
    chrome.storage.session.remove(`opened:${tabId}`).catch(() => {});
  });

  return function recordClick(tabId, { href = '', overlay = false } = {}) {
    clicks.set(tabId, { href: String(href).slice(0, 2048), overlay: Boolean(overlay), time: Date.now() });
  };
}
