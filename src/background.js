// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Service worker. Network blocking itself needs no code here: Chrome applies
// the static rulesets in rules/*.json on its own. This file handles the parts
// that change at runtime:
//
//   - the main on/off switch
//   - the exempt lists: whole sites ("allowlist") and single pages ("exemptPages"),
//     edited from the popup and src/options/
//   - cosmetic filtering (hiding leftover ad containers, and cookie banners
//     while the "cookies" ruleset is switched on)
//   - Global Privacy Control (rules/gpc.json plus src/gpc.js in the page)
//   - Chrome privacy settings switched on from the settings page (WebRTC,
//     third-party cookies, link pings, preloading)
//   - elements the user hid by hand with the picker (src/picker.js)
//   - the log of what was blocked (src/blocklog.js)

import { WELCOME_PAGE, goodbyeUrl } from './pages-links.js';
import { logPopupBlocked, refreshBadges } from './blocklog.js';
import { fakeDownloadHrefs, siteOf, watchPopups } from './popups.js';
import { pageKey } from './exempt.js';
import { t } from './i18n.js';
import { CONSENT_SCRIPT_ID, handleConsentMessage } from './consent.js';
import { GOOGLE_SEARCH_MATCHES } from './search-ads/domains.js';
import { handleFingerprint } from './fingerprint.js';
import { handleScamMessage, watchScams } from './scams.js';
import { hasUnseenWin, showWinOnBadge } from './achievements.js';
import { handleWinMessage } from './wins.js';
import { SPONSOR_SCRIPT_ID, handleSponsorMessage, sponsorScript } from './sponsor.js';
import { RESUME_ALARM, isPaused, pauseEnd } from './pause.js';

const COSMETIC_SCRIPT_ID = 'tracewall-cosmetic';
const SEARCH_ADS_SCRIPT_ID = 'tracewall-search-ads';
const ADS_RULESET_ID = 'ads';
const COOKIE_SCRIPT_ID = 'tracewall-cookies';
const COOKIE_RULESET_ID = 'cookies';
const GPC_SCRIPT_ID = 'tracewall-gpc';
const GPC_RULESET_ID = 'gpc';
const FINGERPRINT_SCRIPT_ID = 'tracewall-fingerprint';
const YOUTUBE_SCRIPT_ID = 'tracewall-youtube';
const YOUTUBE_CSS_ID = 'tracewall-youtube-css';
const YOUTUBE_MATCHES = ['*://*.youtube.com/*', '*://*.youtube-nocookie.com/*'];
const TWITCH_SCRIPT_ID = 'tracewall-twitch';
const TWITCH_MATCHES = ['*://*.twitch.tv/*'];
// Page fixes from the filter lists (src/scriptlets/engine.js), one script per
// file of rules/scriptlets/, each registered for its own sites only.
const FIX_SCRIPT_PREFIX = 'tracewall-fix-';
let fixIndex;
async function fixScripts(common) {
  fixIndex ??= await fetch(chrome.runtime.getURL('rules/scriptlets/index.json')).then((r) => r.json()).catch(() => ({ shards: [] }));
  const engine = 'src/scriptlets/engine.js';
  const scripts = fixIndex.shards.map(({ file, matches }, i) => ({ ...common, id: FIX_SCRIPT_PREFIX + i, matches, js: [file, engine], world: 'MAIN' }));
  // "example.*" rules can't be written as match patterns: that file runs on every page, top frame only.
  if (fixIndex.families) scripts.push({ ...common, id: FIX_SCRIPT_PREFIX + 'families', allFrames: false, js: [fixIndex.families, engine], world: 'MAIN' });
  return scripts;
}

// Chrome privacy settings Tracewall can change, each behind a switch on the
// settings page. They need the optional "privacy" permission, which the
// settings page requests when the first one is switched on. Stored wishes live
// in chrome.storage.local "privacy": { webrtc: true, ... }.
const PRIVACY_SETTINGS = {
  // Only the public IP of the default route is offered to WebRTC: local
  // addresses stay hidden, and behind a VPN the VPN's address is used.
  webrtc: { get: () => chrome.privacy.network.webRTCIPHandlingPolicy, value: 'default_public_interface_only' },
  thirdPartyCookies: { get: () => chrome.privacy.websites.thirdPartyCookiesAllowed, value: false },
  linkAuditing: { get: () => chrome.privacy.websites.hyperlinkAuditingEnabled, value: false },
  prediction: { get: () => chrome.privacy.network.networkPredictionEnabled, value: false },
};
const ALLOWLIST_RULE_ID = 1;
const OFF_RULE_ID = 2;
const FINGERPRINT_RULE_ID = 3; // fingerprinting hosts the user chose to block

// Robot checks ("Verify you are human") look for anything that changed the
// browser's own functions, and fail when they find it. Tracewall's page
// scripts stay out of their frames, so they see the browser as it is.
const HUMAN_CHECK_FRAMES = [
  '*://challenges.cloudflare.com/*',
  '*://hcaptcha.com/*',
  '*://*.hcaptcha.com/*',
  '*://www.google.com/recaptcha/*',
  '*://recaptcha.net/*',
  '*://www.recaptcha.net/*',
  '*://*.arkoselabs.com/*',
  '*://*.funcaptcha.com/*',
  '*://*.captcha-delivery.com/*',
];
const PAGE_RULE_BASE = 1000; // exempt pages use ids from here up, two per page
const OVERRIDE_PRIORITY = 100; // above every static rule
const ALL_RESOURCE_TYPES = [
  'main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest',
  'ping', 'csp_report', 'media', 'websocket', 'webtransport', 'webbundle', 'other',
];

async function getAllowlist() {
  const { allowlist = [] } = await chrome.storage.local.get('allowlist');
  return allowlist;
}

function isAllowlisted(hostname, allowlist) {
  return allowlist.some((host) => hostname === host || hostname.endsWith('.' + host));
}

async function getExemptPages() {
  const { exemptPages = [] } = await chrome.storage.local.get('exemptPages');
  return exemptPages;
}

async function isEnabled() {
  const { enabled = true } = await chrome.storage.local.get('enabled');
  return enabled;
}

/** Whether the "Hide cookie banners" switch (the "cookies" ruleset) is on. */
async function isCookieHidingOn() {
  const rulesets = await chrome.declarativeNetRequest.getEnabledRulesets();
  return rulesets.includes(COOKIE_RULESET_ID);
}

// Changes are applied one at a time. Flipping a switch quickly would otherwise
// run two updates at once, and they would trip over each other (for example
// both trying to register the same content script).
let applying = Promise.resolve();
function applyState() {
  applying = applying.catch(() => {}).then(applyStateNow);
  return applying;
}

/** Make Chrome's state match the stored settings: the on/off switch and the allowlist. */
async function applyStateNow() {
  const hosts = await getAllowlist();
  const pages = await getExemptPages();
  const enabled = await isEnabled();

  // 1. Network: dynamic rules that outrank every static rule.
  const rules = [];
  if (!enabled) {
    // Switched off: let every request through, everywhere.
    rules.push({
      id: OFF_RULE_ID,
      priority: OVERRIDE_PRIORITY,
      action: { type: 'allow' },
      condition: { resourceTypes: ALL_RESOURCE_TYPES },
    });
  } else {
    if (hosts.length) {
      // Exempt sites: let everything through on pages of those sites.
      rules.push({
        id: ALLOWLIST_RULE_ID,
        priority: OVERRIDE_PRIORITY,
        action: { type: 'allowAllRequests' },
        condition: { requestDomains: hosts, resourceTypes: ['main_frame'] },
      });
    }
    // Fingerprinters the user chose to block (popup), on every site but their
    // own. Exempt sites and pages still let them through: their rules rank higher.
    const { fingerprintBlocked = [] } = await chrome.storage.local.get('fingerprintBlocked');
    if (fingerprintBlocked.length) {
      rules.push({
        id: FINGERPRINT_RULE_ID,
        priority: 1,
        action: { type: 'block' },
        condition: {
          requestDomains: fingerprintBlocked,
          domainType: 'thirdParty',
          resourceTypes: ['script', 'xmlhttprequest', 'sub_frame', 'ping', 'websocket', 'other'],
        },
      });
    }
    // Exempt pages: the same, for one exact address. "|" anchors the match to
    // the start and end of the URL; the second rule allows any query string.
    pages.forEach((page, i) => {
      [`|${page}|`, `|${page}?`].forEach((urlFilter, j) => {
        rules.push({
          id: PAGE_RULE_BASE + i * 2 + j,
          priority: OVERRIDE_PRIORITY,
          action: { type: 'allowAllRequests' },
          condition: { urlFilter, resourceTypes: ['main_frame'] },
        });
      });
    });
  }
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((rule) => rule.id), // every dynamic rule is ours
    addRules: rules,
  });

  // 2. Cosmetic: re-register the content scripts so they skip exempt sites, or
  //    leave them unregistered while switched off. Cookie-banner CSS has its
  //    own script so the "Hide cookie banners" switch can remove it.
  // Every registered script is one of ours, all made right below: remove them
  // in one call. Chrome rewrites its saved list on each call (about 3 seconds
  // with page fixes), so one call per id made switching off take 30 seconds.
  const registered = (await chrome.scripting.getRegisteredContentScripts()).map((s) => s.id);
  if (registered.length) await chrome.scripting.unregisterContentScripts({ ids: registered }).catch(() => {});
  if (enabled) {
    const common = {
      matches: ['http://*/*', 'https://*/*'],
      runAt: 'document_start',
      allFrames: true,
      persistAcrossSessions: true,
    };
    const exclude = [
      ...HUMAN_CHECK_FRAMES,
      ...hosts.flatMap((host) => [`*://${host}/*`, `*://*.${host}/*`]),
      ...pages.flatMap((page) => [page, `${page}?*`]),
    ];
    common.excludeMatches = exclude;

    const scripts = [
      { ...common, id: COSMETIC_SCRIPT_ID, css: ['rules/generic.css'], js: ['src/content.js', 'src/fake-downloads.js'] },
    ];
    const rulesets = await chrome.declarativeNetRequest.getEnabledRulesets();
    if (rulesets.includes(ADS_RULESET_ID)) {
      // Sponsored results on Google search, which EasyList leaves alone (src/search-ads/).
      scripts.push({ ...common, id: SEARCH_ADS_SCRIPT_ID, matches: GOOGLE_SEARCH_MATCHES, allFrames: false, css: ['src/search-ads/google.css'], js: ['src/search-ads/google.js'] });
      // YouTube video ads (src/youtube/): drop the ad schedule from the video
      // data before the player reads it, skip any ad that plays anyway, and
      // hide the ad boxes around the player. Embeds on other sites too.
      scripts.push({ ...common, id: YOUTUBE_SCRIPT_ID, matches: YOUTUBE_MATCHES, js: ['src/youtube/ads.js'], world: 'MAIN' });
      scripts.push({ ...common, id: YOUTUBE_CSS_ID, matches: YOUTUBE_MATCHES, css: ['src/youtube/ads.css'] });
      // Twitch stream ads (src/twitch/ads.js): they are part of the stream, so
      // mute them and cover them with a panel until the stream is back.
      scripts.push({ ...common, id: TWITCH_SCRIPT_ID, matches: TWITCH_MATCHES, js: ['src/twitch/ads.js'] });
      // Page fixes: switch off anti-adblock walls, pop-under scripts and the like.
      scripts.push(...(await fixScripts(common)));
    }
    if (rulesets.includes(COOKIE_RULESET_ID)) {
      // Click "Reject all" where Autoconsent knows the banner (src/consent.js),
      // and hide the rest with the EasyList Cookie List.
      scripts.push({ ...common, id: CONSENT_SCRIPT_ID, js: ['src/vendor/autoconsent/content.js'] });
      scripts.push({ ...common, id: COOKIE_SCRIPT_ID, css: ['rules/cookies.css'] });
    }
    if (rulesets.includes(GPC_RULESET_ID)) {
      scripts.push({ ...common, id: GPC_SCRIPT_ID, js: ['src/gpc.js'], world: 'MAIN' });
    }
    // Spot fingerprinting (src/fingerprint/detect.js), unless switched off in the settings.
    const { fingerprintWatch = true } = await chrome.storage.local.get('fingerprintWatch');
    if (fingerprintWatch) {
      scripts.push({ ...common, id: FINGERPRINT_SCRIPT_ID, js: ['src/fingerprint/detect.js'], world: 'MAIN' });
    }
    // Sponsor skipping on YouTube (src/sponsor.js), only once switched on in the settings.
    const sponsor = await sponsorScript(common);
    if (sponsor) scripts.push(sponsor);
    await chrome.scripting.registerContentScripts(scripts);
  }

  // Chrome privacy settings: applied while Tracewall is on, released when off.
  await applyPrivacySettings(enabled);

  // 3. Toolbar badge: the per-tab blocked count when on (set by src/blocklog.js), "off" when off.
  // Firefox has no setExtensionActionOptions (and no built-in count to turn off).
  await chrome.declarativeNetRequest.setExtensionActionOptions?.({ displayActionCountAsBadgeText: false });
  await chrome.action.setBadgeText({ text: enabled ? '' : t('popup_badgeOff') });
  await refreshBadges(enabled);
}

/**
 * Set each Chrome privacy setting the user switched on, and hand back
 * (clear) the rest, so Chrome's own setting applies again. Does nothing
 * until the user has granted the optional "privacy" permission.
 */
async function applyPrivacySettings(enabled) {
  if (!(await chrome.permissions.contains({ permissions: ['privacy'] }))) return;
  const { privacy = {} } = await chrome.storage.local.get('privacy');
  for (const [key, { get, value }] of Object.entries(PRIVACY_SETTINGS)) {
    try {
      const setting = get();
      if (!setting) continue; // not in this version of Chrome
      if (enabled && privacy[key]) await setting.set({ value });
      else await setting.clear({});
    } catch {
      // Another extension or a policy controls this setting: leave it.
    }
  }
}

// Site-specific selectors, { "example.com": [".ad", ...] }. Loaded on demand
// because a service worker is shut down whenever it is idle.
let specificSelectors;
function loadSpecificSelectors() {
  specificSelectors ??= fetch(chrome.runtime.getURL('rules/specific.json')).then((r) => r.json());
  return specificSelectors;
}

/** Hide the ad containers that only exist on this frame's site. */
async function injectSpecificCss(hostname, sender) {
  const tabUrl = sender.tab.url ?? '';
  const tabHost = tabUrl ? new URL(tabUrl).hostname : '';
  if (!(await isEnabled())) return;
  if (isAllowlisted(tabHost, await getAllowlist())) return;
  if ((await getExemptPages()).includes(pageKey(tabUrl))) return;

  const table = await loadSpecificSelectors();
  const cookieTable = (await isCookieHidingOn()) ? await loadCookieRules() : {};
  const { customSelectors = {} } = await chrome.storage.local.get('customSelectors');
  const selectors = [];
  const cookieRules = [];
  // news.example.com -> look up news.example.com, then example.com
  const labels = hostname.split('.');
  for (let i = 0; i < labels.length - 1; i++) {
    const domain = labels.slice(i).join('.');
    selectors.push(...(table[domain] ?? []), ...(customSelectors[domain] ?? []));
    cookieRules.push(...(cookieTable[domain] ?? []));
  }
  await injectCss([...selectors.map(hideRule), ...cookieRules].join('\n'), sender);
}

/**
 * A page stripped the hiding stylesheets (src/content.js noticed): put them
 * back as user styles, which the page cannot override, then the site's own.
 */
async function restoreCosmetics(hostname, sender) {
  const tabUrl = sender.tab.url ?? '';
  const tabHost = tabUrl ? new URL(tabUrl).hostname : '';
  if (!(await isEnabled())) return;
  if (isAllowlisted(tabHost, await getAllowlist())) return;
  if ((await getExemptPages()).includes(pageKey(tabUrl))) return;
  const files = ['rules/generic.css'];
  if (await isCookieHidingOn()) files.push('rules/cookies.css');
  await chrome.scripting.insertCSS({
    target: { tabId: sender.tab.id, frameIds: [sender.frameId] },
    files,
    origin: 'USER',
  });
  await injectSpecificCss(hostname, sender);
}

// Cookie-banner rules for single sites, { "example.com": ["sel{...}", ...] },
// already rendered as CSS rules: some undo a scroll lock instead of hiding.
let cookieRules;
function loadCookieRules() {
  cookieRules ??= fetch(chrome.runtime.getURL('rules/cookies-specific.json')).then((r) => r.json());
  return cookieRules;
}

const hideRule = (selector) => `${selector}{display:none!important}`;

function hideSelectors(selectors, sender) {
  return injectCss(selectors.map(hideRule).join('\n'), sender);
}

function injectCss(css, sender) {
  if (!css) return;
  return chrome.scripting.insertCSS({
    target: { tabId: sender.tab.id, frameIds: [sender.frameId] },
    css,
    origin: 'USER',
  });
}

/** Remember an element the user picked with the element picker, and hide it. */
async function addCustomSelector(hostname, selector, sender) {
  const host = hostname.replace(/^www\./, '');
  const { customSelectors = {} } = await chrome.storage.local.get('customSelectors');
  customSelectors[host] = [...new Set([...(customSelectors[host] ?? []), selector])];
  await chrome.storage.local.set({ customSelectors });
  await hideSelectors([selector], sender);
}

chrome.runtime.onInstalled.addListener(async ({ reason }) => {
  // Used only by the popup, to wait a few days before asking for a rating.
  const { installedAt } = await chrome.storage.local.get('installedAt');
  if (!installedAt) await chrome.storage.local.set({ installedAt: Date.now() });
  // A first install opens the welcome page (part of the extension; loads nothing online).
  if (reason === 'install') chrome.tabs.create({ url: chrome.runtime.getURL(WELCOME_PAGE) }).catch(() => {});
  await showWinOnBadge(await hasUnseenWin());
  // An update can drop alarms: a pause still running gets its alarm back, one already over ends.
  await resumeIfDue();
  const { pausedUntil } = await chrome.storage.local.get('pausedUntil');
  if (isPaused(pausedUntil, Date.now())) await chrome.alarms.create(RESUME_ALARM, { when: pausedUntil });
  await applyState();
});
// The badge colour is not kept across browser restarts.
chrome.runtime.onStartup.addListener(async () => showWinOnBadge(await hasUnseenWin()));

// Removing Tracewall opens the goodbye page on its website, in the browser's
// language. The address carries nothing else.
chrome.runtime.setUninstallURL?.(goodbyeUrl(chrome.i18n.getUILanguage()));

// Re-apply on every browser start, so the browser's state can never drift
// from the saved settings.
chrome.runtime.onStartup.addListener(() => resumeIfDue().then(applyState));

// The end of a pause (src/pause.js): switch Tracewall back on. An alarm missed
// while the browser was closed fires on the next start; resumeIfDue also
// catches a pause that ended while the browser was closed.
async function resumeIfDue() {
  const { pausedUntil } = await chrome.storage.local.get('pausedUntil');
  if (pausedUntil === undefined || isPaused(pausedUntil, Date.now())) return;
  await chrome.storage.local.remove('pausedUntil');
  await chrome.storage.local.set({ enabled: true });
}
chrome.alarms.onAlarm.addListener(async (alarm) => {
  if (alarm.name !== RESUME_ALARM) return;
  await resumeIfDue();
  await applyState();
});

// Pop-up ads (src/popups.js): close new tabs a page opens to an ad address,
// and send back tabs an ad takes over, while Tracewall and its ads list are on
// and the page is not exempt.
async function adBlockingOn(pageUrl) {
  if (!(await isEnabled())) return false;
  if (!(await chrome.declarativeNetRequest.getEnabledRulesets()).includes(ADS_RULESET_ID)) return false;
  const host = new URL(pageUrl).hostname;
  if (isAllowlisted(host, await getAllowlist())) return false;
  return !(await getExemptPages()).includes(pageKey(pageUrl));
}
const recordClick = watchPopups({ shouldBlock: adBlockingOn, onBlocked: logPopupBlocked });

// Scam and phishing warning (src/scams.js, src/warning/).
watchScams();

// The "privacy" permission was just granted: apply the switches waiting for it.
chrome.permissions.onAdded.addListener(() => applyState());

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (handleConsentMessage(message, sender)) return; // cookie banners, src/consent.js
  if (handleSponsorMessage(message, sender, sendResponse, applyState)) return true; // src/sponsor.js
  if (handleWinMessage(message, sender)) return; // YouTube and Twitch wins, src/wins.js
  const scam = handleScamMessage(message, sender); // the warning page, src/scams.js
  if (scam) {
    scam.then(sendResponse, () => sendResponse({ ok: false }));
    return true;
  }
  // "Pop-up ad? Close it" in the popup (never from a page): close the tab,
  // count it, turn on strict pop-up blocking for the site that opened it, and
  // open the pre-filled report if the user asked for one.
  if (message?.type === 'closePopup' && sender.url?.startsWith(chrome.runtime.getURL(''))) {
    (async () => {
      const site = siteOf(new URL(message.fromUrl).hostname.toLowerCase());
      const { strictPopups = {} } = await chrome.storage.local.get('strictPopups');
      await chrome.storage.local.set({ strictPopups: { ...strictPopups, [site]: 'on' } });
      logPopupBlocked(message.openerTabId, message.url, message.fromUrl);
      if (typeof message.reportUrl === 'string' && message.reportUrl.startsWith('https://github.com/aakashpatel1995/tracewall/issues/new?')) {
        await chrome.tabs.create({ url: message.reportUrl }).catch(() => {});
      }
      await chrome.tabs.remove(message.tabId).catch(() => {});
      sendResponse({ ok: true });
    })().catch(() => sendResponse({ ok: false }));
    return true;
  }
  // Fake download buttons (src/fake-downloads.js): which of these links to hide.
  if (message?.type === 'fakeDownloads' && sender.tab?.url && Array.isArray(message.hrefs)) {
    const hrefs = message.hrefs.filter((h) => typeof h === 'string').slice(0, 50);
    adBlockingOn(sender.tab.url)
      .then((on) => (on ? fakeDownloadHrefs(hrefs, sender.tab.url) : []))
      .then((fake) => sendResponse({ fake }), () => sendResponse({ fake: [] }));
    return true;
  }
  if (message?.type === 'click' && sender.tab) {
    recordClick(sender.tab.id, message); // strict pop-up blocking, src/popups.js
    return;
  }
  if (message?.type === 'cosmetic' && sender.tab) {
    injectSpecificCss(message.hostname, sender).catch(() => {});
    return;
  }
  if (message?.type === 'cosmetic-restore' && sender.tab) {
    restoreCosmetics(message.hostname, sender).catch(() => {});
    return;
  }
  if (message?.type === 'fingerprint' && sender.tab) {
    handleFingerprint(message, sender, applyState);
    return;
  }
  if (message?.type === 'setFingerprintBlocked') {
    // Keep only well-formed hostnames; anything else would break the rule.
    const hosts = [...new Set((message.hosts ?? []).filter((h) => typeof h === 'string' && /^[a-z0-9.-]{1,253}$/.test(h)))];
    chrome.storage.local
      .get(['fingerprintBlocked', 'fingerprintAllowed', 'fingerprintAuto'])
      .then(({ fingerprintBlocked = [], fingerprintAllowed = [], fingerprintAuto = {} }) => {
        // A host the user unblocks is never blocked automatically again; one
        // they block themselves leaves that list.
        const removed = fingerprintBlocked.filter((h) => !hosts.includes(h));
        const allowed = [...new Set([...fingerprintAllowed.filter((h) => !hosts.includes(h)), ...removed])];
        const auto = Object.fromEntries(Object.entries(fingerprintAuto).filter(([h]) => hosts.includes(h)));
        return chrome.storage.local.set({ fingerprintBlocked: hosts, fingerprintAllowed: allowed, fingerprintAuto: auto });
      })
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'fingerprintWatchChanged') {
    applyState()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'addCustomSelector' && sender.tab) {
    addCustomSelector(message.hostname, message.selector, sender).catch(() => {});
    return;
  }
  if (message?.type === 'setEnabled') {
    // The main switch used by hand ends a pause (src/pause.js).
    chrome.alarms.clear(RESUME_ALARM).catch(() => {});
    chrome.storage.local
      .remove('pausedUntil')
      .then(() => chrome.storage.local.set({ enabled: Boolean(message.enabled) }))
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'pause') {
    // "Pause for 10 minutes" (src/pause.js): off everywhere, back on by itself.
    const pausedUntil = pauseEnd(Date.now());
    chrome.storage.local
      .set({ enabled: false, pausedUntil })
      .then(() => chrome.alarms.create(RESUME_ALARM, { when: pausedUntil }))
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'setPrivacy') {
    const privacy = {};
    for (const key of Object.keys(PRIVACY_SETTINGS)) privacy[key] = Boolean(message.privacy?.[key]);
    chrome.storage.local
      .set({ privacy })
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'rulesetsChanged') {
    // A Protection switch changed in the popup: the cookie-banner CSS follows
    // the "cookies" ruleset.
    applyState()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'setExemptPages') {
    // Keep only well-formed page addresses; anything else would break the rules.
    const pages = [...new Set((message.pages ?? []).filter((page) => pageKey(page) === page))];
    chrome.storage.local
      .set({ exemptPages: pages })
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'setAllowlist') {
    chrome.storage.local
      .set({ allowlist: message.allowlist })
      .then(applyState)
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true; // keep the channel open for the async response
  }
});
