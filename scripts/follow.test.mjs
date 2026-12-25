// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { whoFollows } from '../src/history/follow.js';

const trackers = new Map([
  ['doubleclick.net', { company: 'Google', category: 'Advertising' }],
  ['google-analytics.com', { company: 'Google', category: 'Analytics' }],
  ['facebook.net', { company: 'Meta', category: 'Social' }],
  ['facebook.com', { company: 'Meta', category: 'Social' }],
  ['criteo.com', { company: 'Criteo', category: 'Advertising' }],
]);

const row = (site, host, n = 1, t = 1000) => ({ t, site, host, n });

test('counts the distinct sites each company was blocked on', () => {
  const rows = [
    row('news.com', 'stats.g.doubleclick.net', 5),
    row('news.com', 'www.google-analytics.com', 2),
    row('shop.com', 'doubleclick.net'),
    row('www.shop.com', 'connect.facebook.net'),
    row('blog.org', 'unknown-tracker.io'),
  ];
  const { siteCount, companies } = whoFollows(rows, trackers);
  assert.equal(siteCount, 3); // news.com, shop.com (www. folded in), blog.org
  assert.deepEqual(companies, [
    { company: 'Google', categories: ['Advertising', 'Analytics'], sites: ['news.com', 'shop.com'], blocks: 8 },
    { company: 'Meta', categories: ['Social'], sites: ['shop.com'], blocks: 1 },
  ]);
});

test('a company on its own site, or a site on its own subdomain, is not following you', () => {
  const rows = [
    row('www.facebook.com', 'connect.facebook.net'), // Meta on Meta
    row('criteo.com', 'static.criteo.com'), // own subdomain
    row('bbc.co.uk', 'tracker.co.uk'), // different sites despite the shared co.uk
  ];
  const { siteCount, companies } = whoFollows(rows, new Map([...trackers, ['tracker.co.uk', { company: 'T', category: 'Ads' }]]));
  assert.equal(siteCount, 3);
  assert.deepEqual(companies.map((c) => c.company), ['T']);
});

test('only rows inside the period count, and ties sort by blocks then name', () => {
  const rows = [
    row('a.com', 'criteo.com', 1, 500), // before the period
    row('a.com', 'doubleclick.net', 1, 2000),
    row('b.com', 'criteo.com', 3, 2000),
  ];
  const { siteCount, companies } = whoFollows(rows, trackers, 1000);
  assert.equal(siteCount, 2);
  assert.deepEqual(companies.map((c) => [c.company, c.sites.length, c.blocks]), [
    ['Criteo', 1, 3],
    ['Google', 1, 1],
  ]);
});

test('empty history', () => {
  assert.deepEqual(whoFollows([], trackers), { siteCount: 0, companies: [] });
});
