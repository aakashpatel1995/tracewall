// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// What the popup's recap banner says. At the start of a period, a finished
// recap is the one worth sharing, so:
//   January:            "Your 2026 recap is ready"           until it is opened
//   1st-7th of a month: "Your November recap is ready"       until it is opened
//   otherwise:          "Your December recap · 6,173 blocked this month"

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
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
    if (blocks) return { period: lastYear, title: `Your ${lastYear} recap is ready`, sub: `${blocks.toLocaleString('en-US')} blocked last year`, ready: true };
  }

  if (now.getDate() <= READY_DAYS) {
    const prev = month === 0 ? `${year - 1}-12` : `${year}-${pad(month)}`;
    const blocks = blocksIn(all, prev);
    if (blocks && !seen.includes(prev)) {
      const name = MONTHS[Number(prev.slice(5)) - 1];
      return { period: prev, title: `Your ${name} recap is ready`, sub: `${blocks.toLocaleString('en-US')} blocked in ${name}`, ready: true };
    }
  }

  const current = `${year}-${pad(month + 1)}`;
  const blocks = blocksIn(all, current);
  if (!blocks) return null;
  return { period: current, title: `Your ${MONTHS[month]} recap`, sub: `${blocks.toLocaleString('en-US')} blocked this month`, ready: false };
}
