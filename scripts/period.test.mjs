// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bannersIn } from '../src/history/period.js';

const consents = {
  total: 50,
  months: { '2026-10': 20, '2026-11': 18, '2026-12': 12 },
  days: { '2026-12-25': 2, '2026-12-24': 3, '2026-12-19': 4, '2026-12-12': 1 },
};
const now = new Date(2026, 11, 25, 15);

test('banners rejected in a period', () => {
  assert.equal(bannersIn(consents, 0, now), 50); // all time
  assert.equal(bannersIn(consents, 1, now), 2); // today
  assert.equal(bannersIn(consents, 7, now), 9); // 19th to 25th
  assert.equal(bannersIn(consents, 30, now), 30); // from November, by month
  assert.equal(bannersIn(consents, 90, now), 50);
  assert.equal(bannersIn(undefined, 7, now), 0);
});
