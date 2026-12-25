// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// What the popup's recap banner says. At the start of a period, a finished
// recap is the one worth sharing, so:
//   January:            "Your 2026 recap is ready"           until it is opened
//                       ("Your first 3 weeks with Tracewall" when the year's data is short)
//   1st-7th of a month: "Your November recap is ready"       until it is opened
//   otherwise:          "Your December recap · 6,173 blocked this month"

import { t, tp, uiLocale } from '../i18n.js';

const monthName = (year, month) => new Intl.DateTimeFormat(uiLocale(), { month: 'long' }).format(new Date(year, month, 1)); // month 0-11
const READY_DAYS = 7; // a finished month is offered for the first week of the next
const pad = (n) => String(n).padStart(2, '0');

/** Blocks recorded in a period ("2026" or "2026-12") from history rows and month summaries. */
export function blocksIn(all, period) {
  let blocks = 0;
  for (const [key, value] of Object.entries(all)) {
    if (key.startsWith(`history:${period}`)) for (const row of value) blocks += row.n ?? 1;
    else if (key.startsWith(`summary:${period}`) && !hasHistory(all, key.slice(8))) blocks += value.total ?? 0;
  }
  return blocks;
}

// A month's summary repeats its history while that history is still kept.
const hasHistory = (all, month) => Object.keys(all).some((k) => k.startsWith(`history:${month}`));

// When the data starts so late in the year that "Your 2026 recap" would
// overpromise, say how long it covers instead.
const SHORT_YEAR_WEEKS = 13;
const WEEK_MS = 7 * 86_400_000;

/** The first day with any data in a year, from history day keys and summary month keys. */
function firstDayIn(all, year) {
  let first = null;
  for (const key of Object.keys(all)) {
    const m = key.match(/^(?:history|summary):(\d{4})-(\d{2})(?:-(\d{2}))?$/);
    if (!m || m[1] !== year) continue;
    const day = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3] ?? 1));
    if (!first || day < first) first = day;
  }
  return first;
}

/**
 * all   chrome.storage.local contents; seen: the periods already opened from the banner
 * Returns { period, title, sub, ready } or null when there is nothing to show.
 */
export function recapBanner(now, all, seen = []) {
  const year = now.getFullYear();
  const month = now.getMonth(); // 0-11

  const lastYear = String(year - 1);
  if (month === 0 && !seen.includes(lastYear)) {
    const blocks = blocksIn(all, lastYear);
    if (blocks) {
      const weeks = Math.max(1, Math.round((new Date(year, 0, 1) - firstDayIn(all, lastYear)) / WEEK_MS));
      if (weeks < SHORT_YEAR_WEEKS) {
        return { period: lastYear, title: tp('recap_bannerFirstWeeks', weeks), sub: tp('recap_bannerSinceStartSub', blocks), ready: true };
      }
      return { period: lastYear, title: t('recap_bannerYearReady', lastYear), sub: tp('recap_bannerYearSub', blocks), ready: true };
    }
  }

  if (now.getDate() <= READY_DAYS) {
    const prev = month === 0 ? `${year - 1}-12` : `${year}-${pad(month)}`;
    const blocks = blocksIn(all, prev);
    if (blocks && !seen.includes(prev)) {
      const name = monthName(Number(prev.slice(0, 4)), Number(prev.slice(5)) - 1);
      return { period: prev, title: t('recap_bannerMonthReady', name), sub: tp('recap_bannerMonthSub', blocks, name), ready: true };
    }
  }

  const current = `${year}-${pad(month + 1)}`;
  const blocks = blocksIn(all, current);
  if (!blocks) return null;
  return { period: current, title: t('recap_bannerCurrent', monthName(year, month)), sub: tp('recap_bannerCurrentSub', blocks), ready: false };
}
