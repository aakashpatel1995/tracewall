// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Service worker. Network blocking itself needs no code here: Chrome applies
// the static rulesets in rules/*.json on its own. This file handles the parts
// that change at runtime:
//
//   - the main on/off switch
//   - the exempt lists: whole sites ("allowlist") and single pages ("exemptPages"),
//     edited from the popup and src/options/
//   - cosmetic filtering (hiding leftover ad containers)
//   - elements the user hid by hand with the picker (src/picker.js)
//   - the log of what was blocked (src/blocklog.js)

import './blocklog.js';
import { pageKey } from './exempt.js';

const COSMETIC_SCRIPT_ID = 'tracewall-cosmetic';
const ALLOWLIST_RULE_ID = 1;
const OFF_RULE_ID = 2;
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

  // 2. Cosmetic: re-register the content script so it skips exempt sites, or
  //    leave it unregistered while switched off.
  await chrome.scripting.unregisterContentScripts({ ids: [COSMETIC_SCRIPT_ID] }).catch(() => {});
  if (enabled) {
    const script = {
      id: COSMETIC_SCRIPT_ID,
      matches: ['http://*/*', 'https://*/*'],
      css: ['rules/generic.css'],
      js: ['src/content.js'],
      runAt: 'document_start',
      allFrames: true,
      persistAcrossSessions: true,
    };
    const exclude = [
      ...hosts.flatMap((host) => [`*://${host}/*`, `*://*.${host}/*`]),
      ...pages.flatMap((page) => [page, `${page}?*`]),
    ];
    if (exclude.length) script.excludeMatches = exclude;
    await chrome.scripting.registerContentScripts([script]);
  }

  // 3. Toolbar badge: the per-tab blocked count when on, "off" when off.
  await chrome.declarativeNetRequest.setExtensionActionOptions({ displayActionCountAsBadgeText: enabled });
  await chrome.action.setBadgeText({ text: enabled ? '' : 'off' });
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
  const { customSelectors = {} } = await chrome.storage.local.get('customSelectors');
  const selectors = [];
  // news.example.com -> look up news.example.com, then example.com
  const labels = hostname.split('.');
  for (let i = 0; i < labels.length - 1; i++) {
    const domain = labels.slice(i).join('.');
    selectors.push(...(table[domain] ?? []), ...(customSelectors[domain] ?? []));
  }
  await hideSelectors(selectors, sender);
}

function hideSelectors(selectors, sender) {
  if (!selectors.length) return;
  return chrome.scripting.insertCSS({
    target: { tabId: sender.tab.id, frameIds: [sender.frameId] },
    css: selectors.map((s) => `${s}{display:none!important}`).join('\n'),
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

chrome.runtime.onInstalled.addListener(async () => {
  await chrome.action.setBadgeBackgroundColor({ color: '#1f2937' });
  await applyState();
});

// Re-apply on every browser start, so the browser's state can never drift
// from the saved settings.
chrome.runtime.onStartup.addListener(() => applyState());

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message?.type === 'cosmetic' && sender.tab) {
    injectSpecificCss(message.hostname, sender).catch(() => {});
    return;
  }
  if (message?.type === 'addCustomSelector' && sender.tab) {
    addCustomSelector(message.hostname, message.selector, sender).catch(() => {});
    return;
  }
  if (message?.type === 'setEnabled') {
    chrome.storage.local
      .set({ enabled: Boolean(message.enabled) })
      .then(applyState)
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
