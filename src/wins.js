// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Wins people can see: YouTube videos whose ads were removed, Twitch ad breaks
// covered, scam sites stopped. Kept as running totals in chrome.storage.local
// "wins" ({ youtube, twitch, scams }) for the badges in src/achievements.js.
// Counted on this device only; nothing is sent anywhere.

import { checkAchievements } from './achievements.js';
import { loadTrackers } from './trackers.js';

export const WIN_KINDS = ['youtube', 'twitch', 'scams'];
// A page could send the same win over and over; count at most one a while per tab.
const MIN_GAP_MS = { youtube: 20_000, twitch: 60_000, scams: 0 };
const last = new Map(); // "tabId:kind" -> time

let queue = Promise.resolve();
/** Add one win of this kind (one at a time, so counts are never lost). */
export function countWin(kind, tabId = -1, now = Date.now()) {
  if (!WIN_KINDS.includes(kind)) return Promise.resolve(false);
  const key = `${tabId}:${kind}`;
  if (last.has(key) && now - last.get(key) < MIN_GAP_MS[kind]) return Promise.resolve(false);
  last.set(key, now);
  queue = queue.catch(() => {}).then(async () => {
    const { wins = {} } = await chrome.storage.local.get('wins');
    wins[kind] = (wins[kind] ?? 0) + 1;
    await chrome.storage.local.set({ wins });
    await checkAchievements({ force: true, loadTrackers }).catch(() => {});
    return true;
  });
  return queue;
}

/** { type: 'win', kind } from src/content.js (YouTube) or src/twitch/ads.js. Returns true if handled. */
export function handleWinMessage(message, sender) {
  if (message?.type !== 'win' || !sender.tab) return false;
  const host = (() => {
    try {
      return new URL(sender.url).hostname;
    } catch {
      return '';
    }
  })();
  // Only from the sites each win belongs to.
  const from = { youtube: /(^|\.)youtube(-nocookie)?\.com$/, twitch: /(^|\.)twitch\.tv$/ }[message.kind];
  if (!from || !from.test(host)) return true;
  countWin(message.kind, sender.tab.id);
  return true;
}
