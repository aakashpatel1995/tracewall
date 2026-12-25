// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Who follows you": for each tracking company, the sites it tried to follow
// the user on. Built only from the block history already on this device
// (rows from src/blocklog.js: { t, site, host, n }) and data/trackers.json.

import { lookupTracker } from '../trackers.js';
import { t } from '../i18n.js';

/**
 * The display name of a tracker category from data/trackers.json, e.g.
 * "Session replay" -> the history_category_SessionReplay message. The raw
 * category stays the data key; unknown categories show as they are.
 */
export function categoryLabel(category) {
  const key = `history_category_${String(category).replace(/[^A-Za-z]/g, '')}`;
  const label = t(key);
  return label === key ? category : label;
}

const siteName = (host) => host.replace(/^www\./, '');
// The registrable part of a hostname, roughly: the last two labels, or three
// for country domains like bbc.co.uk and abc.net.au. Only used to spot a
// site's own subdomains (stats.example.com on example.com).
export function baseDomain(host) {
  const labels = host.split('.');
  const countrySecondLevel =
    labels.length > 2 && labels.at(-1).length === 2 && labels.at(-2).length <= 3;
  return labels.slice(countrySecondLevel ? -3 : -2).join('.');
}

/**
 * rows     history rows, any order
 * trackers Map from loadTrackers()
 * since    only rows at or after this time (ms) count
 *
 * Returns { siteCount, companies: [{ company, categories, sites, blocks }] },
 * most widespread company first. siteCount is the number of sites where
 * Tracewall blocked anything in the period: the "of N sites" in the report.
 * A company blocked on its own site (Meta on facebook.com) is not counted
 * there: that is the site itself, not someone following you to it.
 */
export function whoFollows(rows, trackers, since = 0) {
  const allSites = new Set();
  const byCompany = new Map();

  for (const { t, site, host, n = 1 } of rows) {
    if (t < since || !site || !host) continue;
    const name = siteName(site);
    allSites.add(name);

    const owner = lookupTracker(trackers, host);
    if (!owner) continue;
    if (lookupTracker(trackers, name)?.company === owner.company) continue;
    if (baseDomain(host) === baseDomain(name)) continue; // stats.example.com on example.com

    let entry = byCompany.get(owner.company);
    if (!entry) {
      entry = { company: owner.company, categories: new Set(), sites: new Set(), blocks: 0 };
      byCompany.set(owner.company, entry);
    }
    entry.categories.add(owner.category);
    entry.sites.add(name);
    entry.blocks += n;
  }

  const companies = [...byCompany.values()]
    .map((e) => ({
      company: e.company,
      categories: [...e.categories].sort(),
      sites: [...e.sites].sort(),
      blocks: e.blocks,
    }))
    .sort(
      (a, b) => b.sites.length - a.sites.length || b.blocks - a.blocks || a.company.localeCompare(b.company),
    );
  return { siteCount: allSites.size, companies };
}
