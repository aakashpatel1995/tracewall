// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const CATEGORIES = new Set([
  'Advertising',
  'Analytics',
  'Social',
  'Session replay',
  'Marketing',
  'Consent management',
  'Anti-adblock',
  'Error monitoring',
]);

const data = JSON.parse(await readFile(new URL('../data/trackers.json', import.meta.url), 'utf8'));

test('data/trackers.json uses known categories and valid, unique domains', () => {
  const seen = new Map();
  for (const [company, categories] of Object.entries(data)) {
    for (const [category, domains] of Object.entries(categories)) {
      assert.ok(CATEGORIES.has(category), `${company}: unknown category "${category}"`);
      for (const domain of domains) {
        assert.match(domain, /^([a-z0-9-]+\.)+[a-z0-9-]+$/, `${company}: bad domain "${domain}"`);
        assert.ok(!seen.has(domain), `${domain} is listed under both ${seen.get(domain)} and ${company}`);
        seen.set(domain, company);
      }
    }
  }
});
