// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// A day of history is capped at a number of rows (src/blocklog.js). When a
// busy day reaches the cap, older rows are combined instead of dropped, so
// the counts, companies, sites and hours behind the month summaries and the
// yearly recap stay whole. Rows are { t, site, host, n, b }, newest first.

/** Combine rows that share keyOf(row): add up n and b, keep the latest time. */
export function mergeRows(rows, keyOf) {
  const merged = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    const entry = merged.get(key);
    if (!entry) {
      merged.set(key, { ...row, n: row.n ?? 1 });
      continue;
    }
    entry.n += row.n ?? 1;
    entry.b = entry.b != null && row.b != null ? entry.b + row.b : undefined; // unknown if either is
    if (row.t > entry.t) entry.t = row.t;
  }
  const out = [...merged.values()];
  for (const row of out) if (row.b === undefined) delete row.b;
  return out.sort((a, b) => b.t - a.t);
}

const hour = (t) => new Date(t).getHours();
const siteHostHour = (row) => `${row.site}\n${row.host}\n${hour(row.t)}`;
const siteHost = (row) => `${row.site}\n${row.host}`;

/**
 * Bring a day under `limit` rows. The newest quarter stays as recorded; the
 * rest is combined per site, domain and hour, or if that is still too many,
 * per site and domain. Only a day with more distinct site-domain pairs than
 * the limit loses its oldest rows.
 */
export function compactDay(rows, limit) {
  if (rows.length <= limit) return rows;
  const newest = rows.slice(0, Math.floor(limit / 4));
  const older = rows.slice(newest.length);
  for (const keyOf of [siteHostHour, siteHost]) {
    const out = newest.concat(mergeRows(older, keyOf));
    if (out.length <= limit) return out;
  }
  return mergeRows(rows, siteHost).slice(0, limit);
}
