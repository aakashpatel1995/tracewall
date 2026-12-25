// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { shareHeadline, shareText, STORE_URL } from '../src/history/share.js';
import { setMessages } from '../src/i18n.js';
import { loadEnglishMessages } from './lib/messages.mjs';

setMessages(loadEnglishMessages());

const report = {
  siteCount: 134,
  companies: [
    { company: 'Google', categories: ['Advertising'], sites: Array.from({ length: 60 }, (_, i) => `site${i}.example`), blocks: 900 },
    { company: 'Meta', categories: ['Social'], sites: ['a.example', 'secret-clinic.example'], blocks: 3 },
  ],
};

test('headline counts companies and sites', () => {
  assert.equal(shareHeadline(report, 'this week'), '2 companies tried to follow me across 134 sites this week.');
  assert.equal(
    shareHeadline({ siteCount: 1, companies: [report.companies[1]] }, 'in the last 24 hours'),
    '1 company tried to follow me across 1 site in the last 24 hours.',
  );
});

test('post text names the top company and links the store', () => {
  const text = shareText(report, 'this week');
  assert.match(text, /^2 companies tried to follow me across 134 sites this week\.\nGoogle was on 60 of them\./);
  assert.ok(text.endsWith(STORE_URL));
});

test('the visited sites never appear in what is shared', () => {
  const text = shareText(report, 'this week');
  for (const { sites } of report.companies) for (const site of sites) assert.ok(!text.includes(site), site);
});
