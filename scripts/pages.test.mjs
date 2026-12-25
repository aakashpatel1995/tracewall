// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pageList } from '../src/history/pages.js';

test('one page, a few pages', () => {
  assert.deepEqual(pageList(0, 1), [0]);
  assert.deepEqual(pageList(1, 4), [0, 1, 2, 3]);
});

test('many pages: first, last and two either side, with gaps', () => {
  assert.deepEqual(pageList(0, 20), [0, 1, 2, null, 19]);
  assert.deepEqual(pageList(10, 20), [0, null, 8, 9, 10, 11, 12, null, 19]);
  assert.deepEqual(pageList(19, 20), [0, null, 17, 18, 19]);
  assert.deepEqual(pageList(3, 20), [0, 1, 2, 3, 4, 5, null, 19]);
});
