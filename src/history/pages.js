// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Page numbers to show under the recent activity table: the first, the last,
 * and two either side of the current one. null marks a gap ("…").
 * Pages count from 0.
 */
export function pageList(current, count) {
  const pages = new Set([0, count - 1]);
  for (let i = current - 2; i <= current + 2; i++) if (i >= 0 && i < count) pages.add(i);
  const sorted = [...pages].filter((i) => i >= 0).sort((a, b) => a - b);
  const out = [];
  sorted.forEach((p, i) => {
    if (i && p - sorted[i - 1] > 1) out.push(null);
    out.push(p);
  });
  return out;
}
