// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Cookie consent banners: click "Reject all" for the user.
//
// The work is done by DuckDuckGo's Autoconsent (src/vendor/autoconsent/, MPL-2.0),
// which knows the buttons of 2,000+ consent platforms and sites. Its script runs in
// every page (registered in src/background.js as "tracewall-consent") and talks to
// this file:
//   init        -> we send the rules for that page's address and the settings
//   eval        -> some platforms are only reachable from the page itself; we run the
//                  named function bundled with Autoconsent there (never downloaded code)
//   optOutResult / autoconsentDone -> we remember it for the popup
// Everything happens on this device. Where no rule matches, the banner-hiding CSS
// (rules/cookies.css) still hides it.

import { evalSnippets, filterCompactRules } from './vendor/autoconsent/autoconsent.esm.js';

export const CONSENT_SCRIPT_ID = 'tracewall-consent';
const CONSENT_KEY = (tabId) => `consent:${tabId}`;

const CONFIG = {
  enabled: true,
  autoAction: 'optOut', // always reject
  logs: { errors: false },
};

let rules;
const loadRules = () => (rules ??= fetch(chrome.runtime.getURL('rules/autoconsent.json')).then((r) => r.json()));

const toFrame = (sender, message) =>
  chrome.tabs.sendMessage(sender.tab.id, message, { frameId: sender.frameId }).catch(() => {});

/**
 * Handle a message from Autoconsent's page script. Returns true if it was one.
 * Nothing is sent back as a response: replies go to the frame as messages.
 */
export function handleConsentMessage(message, sender) {
  if (!sender.tab || typeof message?.type !== 'string') return false;
  switch (message.type) {
    case 'init': {
      const url = sender.url ?? message.url;
      loadRules().then((all) => {
        const compact = filterCompactRules(all, { url, mainFrame: sender.frameId === 0 });
        toFrame(sender, { type: 'initResp', rules: { autoconsent: [], compact }, config: CONFIG });
      });
      return true;
    }
    case 'eval': {
      const snippet = evalSnippets[message.snippetId];
      const reply = (result) => toFrame(sender, { type: 'evalResp', id: message.id, result });
      if (!snippet) {
        reply(false); // only bundled, named functions are ever run
        return true;
      }
      chrome.scripting
        .executeScript({ target: { tabId: sender.tab.id, frameIds: [sender.frameId] }, world: 'MAIN', func: snippet })
        .then(([result]) => reply(result?.result))
        .catch(() => reply(false));
      return true;
    }
    case 'optOutResult':
      if (message.result) record(sender.tab.id, message.cmp, 'rejected');
      return true;
    case 'autoconsentDone':
      record(sender.tab.id, message.cmp, message.isCosmetic ? 'hidden' : 'rejected');
      return true;
    case 'cmpDetected':
    case 'popupFound':
    case 'optInResult':
    case 'selfTestResult':
    case 'autoconsentError':
    case 'visualDelay':
    case 'report':
      return true;
    default:
      return false;
  }
}

// What happened on each tab's page, for the popup: { cmp, outcome }.
async function record(tabId, cmp, outcome) {
  const key = CONSENT_KEY(tabId);
  const previous = (await chrome.storage.session.get(key))[key];
  if (previous?.outcome === 'rejected' && outcome === 'hidden') return; // keep the stronger result
  await chrome.storage.session.set({ [key]: { cmp, outcome, time: Date.now() } });
  if (outcome === 'rejected' && previous?.cmp !== cmp) {
    // Its own key: src/blocklog.js rewrites "stats" often.
    const { consentsRejected = 0 } = await chrome.storage.local.get('consentsRejected');
    await chrome.storage.local.set({ consentsRejected: consentsRejected + 1 });
  }
}

// Forget a tab's result when it loads a new page or closes.
chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => {
  if (frameId === 0) chrome.storage.session.remove(CONSENT_KEY(tabId));
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove(CONSENT_KEY(tabId)));
