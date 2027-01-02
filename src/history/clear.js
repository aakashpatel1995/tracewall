// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// What "Clear history" deletes. Only Tracewall's own storage: the browser's
// history is never touched (Tracewall has no permission to read it).
//
// Always: the block history, totals, cookie banners and pop-ups counted,
// fingerprinting reports and the monthly summaries behind the recap.
// With "Also reset badges and counts": the badge levels reached and the
// YouTube, Twitch and scam-site counts (src/wins.js) too.
// Never: settings, exempt sites, hidden elements or the install date.

const HISTORY_KEYS = ['stats', 'consents', 'popups'];
const HISTORY_PREFIXES = ['history:', 'summary:', 'fingerprints:'];
const BADGE_KEYS = ['achievements', 'wins'];

/** The storage keys to remove, from all the keys stored. */
export function keysToClear(keys, { resetBadges = false } = {}) {
  return keys.filter((k) =>
    HISTORY_KEYS.includes(k) ||
    HISTORY_PREFIXES.some((p) => k.startsWith(p)) ||
    (resetBadges && BADGE_KEYS.includes(k)));
}
