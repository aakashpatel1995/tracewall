// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Summaries behind the recap (src/recap/): what a month or a year of blocking
// looked like. A summary holds counts and company names only, never the sites
// the user visited, so a month's summary can be kept after its daily history
// is deleted (see rollUpMonths in src/blocklog.js).

import { lookupTracker } from '../trackers.js';
import { whoFollows } from '../history/follow.js';

export const SUMMARY_PREFIX = 'summary:'; // "summary:2026-12"
const COMPANY_LIMIT = 50; // companies kept in a stored summary

const pad = (n) => String(n).padStart(2, '0');
export const monthOf = (time) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
};
const dateOf = (time) => {
  const d = new Date(time);
  return `${monthOf(time)}-${pad(d.getDate())}`;
};

const DEFAULT_BLOCK_BYTES = 5 * 1024; // when nothing better is known

/**
 * Estimated bytes per block, for history rows recorded before rows carried
 * their own estimate ("b"). Uses the rows that do have one, else the running
 * total in "stats" (counted since stats.bytesSince), else a typical size.
 */
export function averageBlockBytes(rows, stats) {
  let bytes = 0;
  let blocks = 0;
  for (const { n = 1, b } of rows) {
    if (b != null) {
      bytes += b;
      blocks += n;
    }
  }
  if (blocks) return bytes / blocks;
  if (stats?.bytes && stats.bytesSince) {
    const since = rows.filter((r) => r.t >= stats.bytesSince).reduce((sum, r) => sum + (r.n ?? 1), 0);
    if (since) return stats.bytes / since;
  }
  return DEFAULT_BLOCK_BYTES;
}

/**
 * Summarise history rows ({ t, site, host, n, b? } from src/blocklog.js).
 * Returns {
 *   total, bytes, siteCount,
 *   companies: [{ company, blocks, sites, categories }]  (sites is a count)
 *   categories: { Advertising: blocks, ... },
 *   weekday: [7 counts, Sunday first], hours: [24 counts],
 *   busiestDay: { date: "2026-12-16", blocks } | null,
 *   from, to   (first and last time seen)
 * }
 */
export function summarize(rows, trackers, fallbackBytes = DEFAULT_BLOCK_BYTES) {
  const report = whoFollows(rows, trackers);
  const categories = {};
  const weekday = Array(7).fill(0);
  const hours = Array(24).fill(0);
  const days = {};
  let total = 0;
  let bytes = 0;
  let from = Infinity;
  let to = 0;

  for (const { t, host, n = 1, b } of rows) {
    total += n;
    bytes += b ?? n * fallbackBytes;
    from = Math.min(from, t);
    to = Math.max(to, t);
    const d = new Date(t);
    weekday[d.getDay()] += n; // a collapsed row counts at the time of its latest block
    hours[d.getHours()] += n;
    const date = dateOf(t);
    days[date] = (days[date] ?? 0) + n;
    const owner = host && lookupTracker(trackers, host);
    if (owner) categories[owner.category] = (categories[owner.category] ?? 0) + n;
  }

  const [busiest] = Object.entries(days).sort((a, b) => b[1] - a[1]);
  return {
    total,
    bytes,
    siteCount: report.siteCount,
    companies: report.companies
      .map(({ company, blocks, sites, categories: cats }) => ({ company, blocks, sites: sites.length, categories: cats }))
      .slice(0, COMPANY_LIMIT),
    categories,
    weekday,
    hours,
    busiestDay: busiest ? { date: busiest[0], blocks: busiest[1] } : null,
    from: rows.length ? from : null,
    to: rows.length ? to : null,
  };
}

/**
 * Combine month summaries into a year. Sites cannot be added up across months
 * (the same site appears in many), so a year counts, per company, the months
 * it was seen in instead.
 * Returns { total, bytes, months, companies: [{ company, blocks, months, categories }],
 *           categories, weekday, hours, busiestMonth: { month, blocks } | null, from, to }
 */
export function combineMonths(entries) {
  const companies = new Map();
  const categories = {};
  const weekday = Array(7).fill(0);
  const hours = Array(24).fill(0);
  let total = 0;
  let bytes = 0;
  let busiestMonth = null;
  let from = Infinity;
  let to = 0;

  for (const { month, summary } of entries) {
    total += summary.total;
    bytes += summary.bytes;
    if (summary.from != null) from = Math.min(from, summary.from);
    if (summary.to != null) to = Math.max(to, summary.to);
    if (!busiestMonth || summary.total > busiestMonth.blocks) busiestMonth = { month, blocks: summary.total };
    summary.weekday.forEach((n, i) => (weekday[i] += n));
    summary.hours.forEach((n, i) => (hours[i] += n));
    for (const [cat, n] of Object.entries(summary.categories)) categories[cat] = (categories[cat] ?? 0) + n;
    for (const c of summary.companies) {
      const entry = companies.get(c.company) ?? { company: c.company, blocks: 0, months: 0, categories: new Set() };
      entry.blocks += c.blocks;
      entry.months += 1;
      c.categories.forEach((cat) => entry.categories.add(cat));
      companies.set(c.company, entry);
    }
  }

  return {
    total,
    bytes,
    months: entries.length,
    companies: [...companies.values()]
      .map((c) => ({ ...c, categories: [...c.categories].sort() }))
      .sort((a, b) => b.months - a.months || b.blocks - a.blocks || a.company.localeCompare(b.company)),
    categories,
    weekday,
    hours,
    busiestMonth: busiestMonth?.blocks ? busiestMonth : null,
    from: entries.length && from !== Infinity ? from : null,
    to: to || null,
  };
}
