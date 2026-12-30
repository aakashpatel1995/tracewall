// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Scam and phishing warning. The "scams" ruleset (rules/scams.json, built by
// scripts/lib/scams.mjs) sends pages on known scam, phishing and malware sites
// to src/warning/warning.html before they load, and blocks anything other
// pages load from those sites, such as a skimmer sending card data out. Chrome does not tell that page
// where the user was going, so the address is noted here as the tab starts to
// navigate. "Continue anyway" lets that one site through until the browser
// restarts (a session rule). Nothing is looked up online: the lists ship with
// Tracewall.

import { countWin } from './wins.js';

export const SCAM_RULESET_ID = 'scams';
const ALLOW_PRIORITY = 51; // just above the scam rules (50)
const FIRST_ALLOW_ID = 1000;

const going = new Map(); // tabId -> address the tab is navigating to

export function watchScams() {
  chrome.webNavigation.onBeforeNavigate.addListener(({ tabId, frameId, url }) => {
    if (frameId !== 0 || !/^https?:/.test(url)) return;
    going.set(tabId, url);
    // The service worker may be stopped before the warning page asks.
    chrome.storage.session.set({ [`scamNav:${tabId}`]: url }).catch(() => {});
  });
  chrome.tabs.onRemoved.addListener((tabId) => {
    going.delete(tabId);
    chrome.storage.session.remove(`scamNav:${tabId}`).catch(() => {});
  });
}

/** Messages from the warning page. Returns a promise for the reply, or undefined if not ours. */
export function handleScamMessage(message, sender) {
  const tabId = sender.tab?.id;
  if (tabId === undefined || !sender.url?.startsWith(chrome.runtime.getURL('src/warning/'))) return undefined;
  if (message?.type === 'scamWarning') {
    return wentTo(tabId).then((url) => {
      if (url) countWin('scams', tabId); // a scam site stopped: a win (src/wins.js)
      return { url };
    });
  }
  if (message?.type === 'scamContinue') return continueTo(tabId, message.url);
  return undefined;
}

async function wentTo(tabId) {
  if (going.has(tabId)) return going.get(tabId);
  const key = `scamNav:${tabId}`;
  return (await chrome.storage.session.get(key))[key] ?? null;
}

/** "Continue anyway": let this site through for the rest of the browser session, then go there. */
async function continueTo(tabId, url) {
  let host;
  try {
    ({ hostname: host } = new URL(url));
  } catch {
    return { ok: false };
  }
  if (!/^https?:/.test(url) || url !== (await wentTo(tabId))) return { ok: false }; // only where the tab was really going
  const rules = await chrome.declarativeNetRequest.getSessionRules();
  if (!rules.some((r) => r.condition.requestDomains?.includes(host))) {
    const id = Math.max(FIRST_ALLOW_ID - 1, ...rules.map((r) => r.id)) + 1;
    await chrome.declarativeNetRequest.updateSessionRules({
      addRules: [{ id, priority: ALLOW_PRIORITY, action: { type: 'allow' }, condition: { requestDomains: [host] } }], // every request to it, so the site works
    });
  }
  await chrome.tabs.update(tabId, { url });
  return { ok: true };
}
