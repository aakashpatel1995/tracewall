// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// src/search-ads/: the Google domains the sponsored-results script runs on.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { GOOGLE_DOMAINS, GOOGLE_SEARCH_MATCHES } from '../src/search-ads/domains.js';

test('Google domains: unique, valid, result pages only', () => {
  assert.equal(new Set(GOOGLE_DOMAINS).size, GOOGLE_DOMAINS.length);
  for (const d of GOOGLE_DOMAINS) assert.match(d, /^google(\.[a-z]{2,3}){1,2}$/);
  for (const m of GOOGLE_SEARCH_MATCHES) assert.match(m, /^\*:\/\/\*\.google(\.[a-z]{2,3}){1,2}\/search\*$/);
});

test('the script never hides the results list', () => {
  const js = readFileSync(new URL('../src/search-ads/google.js', import.meta.url), 'utf8');
  assert.match(js, /KEEP = '#rso, #search/);
  assert.match(js, /querySelector\('#rso, #search'\)/);
});
