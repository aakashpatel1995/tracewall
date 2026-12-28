// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { nextVersion } from './lib/calver.mjs';
import { isNewer } from '../src/version.js';

const on = (y, m, d) => new Date(y, m - 1, d, 12);

test('the version is the release date, without leading zeros', () => {
  assert.equal(nextVersion('1.7.0', on(2026, 12, 28)), '2026.12.28');
  assert.equal(nextVersion('2026.12.28', on(2027, 1, 5)), '2027.1.5');
});

test('more releases the same day add .1, .2 ...', () => {
  assert.equal(nextVersion('2026.12.28', on(2026, 12, 28)), '2026.12.28.1');
  assert.equal(nextVersion('2026.12.28.1', on(2026, 12, 28)), '2026.12.28.2');
  assert.equal(nextVersion('2026.12.28.9', on(2026, 12, 28)), '2026.12.28.10');
});

test('every version is higher than the last, across months and years', () => {
  let version = '1.7.0';
  for (const day of [on(2026, 12, 28), on(2026, 12, 28), on(2026, 12, 31), on(2027, 1, 1), on(2027, 10, 2), on(2028, 2, 29)]) {
    const next = nextVersion(version, day);
    assert.ok(isNewer(next, version), `${next} > ${version}`);
    // Chrome: up to 4 parts, each 0-65535, no leading zeros.
    assert.match(next, /^(0|[1-9]\d*)(\.(0|[1-9]\d*)){2,3}$/);
    assert.ok(next.split('.').every((n) => Number(n) <= 65535));
    version = next;
  }
});

test('a clock set in the past is refused instead of going backwards', () => {
  assert.throws(() => nextVersion('2027.1.5', on(2026, 12, 28)), /not be higher/);
});
