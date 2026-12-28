// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OPTOUTS, optOutLinks } from '../src/optouts.js';

const trackers = JSON.parse(readFileSync(new URL('../data/trackers.json', import.meta.url), 'utf8'));

test('every opt-out entry names a company Tracewall knows, with a privacy policy', () => {
  for (const [company, links] of Object.entries(OPTOUTS)) {
    assert.ok(trackers[company], `${company} is not in data/trackers.json`);
    assert.ok(links.policy, `${company} has no privacy policy link`);
    for (const [kind, url] of Object.entries(links)) {
      assert.ok(['ads', 'data', 'optout', 'policy'].includes(kind), `${company}: unknown kind ${kind}`);
      assert.match(url, /^https:\/\/[^/]+\.[a-z]+\//, `${company} ${kind}: not an https URL`);
    }
  }
});

test('the biggest followers have account controls', () => {
  for (const company of ['Google', 'Meta', 'Amazon', 'Microsoft']) {
    assert.ok(OPTOUTS[company].ads, `${company} needs an ad settings link`);
  }
});

test('optOutLinks orders actions first and policy last', () => {
  assert.deepEqual(optOutLinks('Google').map(([k]) => k), ['ads', 'data', 'policy']);
  assert.deepEqual(optOutLinks('Criteo').map(([k]) => k), ['optout', 'policy']);
  assert.deepEqual(optOutLinks('Nobody Inc'), []);
});
