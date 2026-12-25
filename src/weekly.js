// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The weekly summary: on the first day of a new week that Tracewall blocks
// something, a notification with last week's numbers. Off until the user
// switches it on in the settings, which also asks Chrome for the optional
// "notifications" permission. Made from the history on this device.
//   chrome.storage.local "weeklySummary": true | false
//                        "weeklyShown": "2026-12-21"  (the Monday of the last week shown)

import { t, tp, num } from './i18n.js';
import { whoFollows } from './history/follow.js';
import { dateKey } from './achievements.js';

const HISTORY_PREFIX = 'history:';

/** Monday 00:00 of the week containing time (weeks start on Monday). */
export function weekStart(time) {
  const d = new Date(time);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

/** The seven dates ("YYYY-MM-DD") of the week before the one containing time. */
export function lastWeekDates(time) {
  const d = weekStart(time);
  d.setHours(12); // noon: safe across daylight-saving changes
  const dates = [];
  for (let i = 7; i >= 1; i--) dates.push(dateKey(d.getTime() - i * 86_400_000));
  return dates;
}

/** What the notification says, or null when nothing was blocked. */
export function weeklyMessage(rows, trackers, banners = 0, fingerprinted = 0) {
  const total = rows.reduce((sum, r) => sum + (r.n ?? 1), 0);
  if (!total) return null;
  const { siteCount, companies } = whoFollows(rows, trackers);
  const parts = [tp('weekly_blocked', total, tp('weekly_siteCount', siteCount))];
  const top = companies[0];
  if (top && siteCount > 1) parts.push(t('weekly_top', top.company, num(top.sites.length)));
  if (banners) parts.push(tp('weekly_banners', banners));
  if (fingerprinted) parts.push(tp('weekly_fingerprinted', fingerprinted));
  return { title: t('weekly_title'), message: parts.reduce((all, part) => all + (/[。！？]$/.test(all) ? '' : ' ') + part) };
}

/** Show last week's summary once, if switched on and allowed. */
export async function maybeWeeklySummary(loadTrackers, now = Date.now()) {
  const { weeklySummary = false, weeklyShown, consents } = await chrome.storage.local.get(['weeklySummary', 'weeklyShown', 'consents']);
  if (!weeklySummary || !chrome.notifications) return;
  listen();
  const thisWeek = dateKey(weekStart(now));
  if (weeklyShown === thisWeek) return;
  await chrome.storage.local.set({ weeklyShown: thisWeek }); // once per week, even if nothing to say
  const dates = lastWeekDates(now);
  const days = await chrome.storage.local.get(dates.map((d) => HISTORY_PREFIX + d));
  const rows = Object.values(days).flat();
  const fpDays = await chrome.storage.local.get(dates.map((d) => `fingerprints:${d}`)); // src/fingerprint.js
  const fingerprinted = new Set(Object.values(fpDays).flat().map((r) => r.site)).size;
  const banners = dates.reduce((sum, d) => sum + (consents?.days?.[d] ?? 0), 0);
  const text = weeklyMessage(rows, await loadTrackers(), banners, fingerprinted);
  if (!text) return;
  chrome.notifications.create('tracewall-weekly', {
    type: 'basic',
    iconUrl: chrome.runtime.getURL('icons/icon128.png'),
    title: text.title,
    message: text.message,
    contextMessage: t('weekly_open'),
  });
}

// Clicking the notification opens the history page. chrome.notifications
// exists only once the permission is granted, which can happen while running.
let listening = false;
function listen() {
  if (listening || !chrome.notifications) return;
  listening = true;
  chrome.notifications.onClicked.addListener((id) => {
    if (id !== 'tracewall-weekly') return;
    chrome.tabs.create({ url: chrome.runtime.getURL('src/history/history.html') });
    chrome.notifications.clear(id);
  });
}
if (globalThis.ServiceWorkerGlobalScope && globalThis instanceof globalThis.ServiceWorkerGlobalScope) {
  listen(); // only in the background, not on pages that import weekStart
  chrome.permissions.onAdded.addListener(listen);
}
