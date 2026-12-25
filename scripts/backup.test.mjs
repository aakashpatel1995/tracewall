// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Busy days are combined, not trimmed; backups round-trip and merge safely.

import test from 'node:test';
import assert from 'node:assert/strict';
import { compactDay } from '../src/compact.js';
import { makeBackup, mergeBackup, readBackup } from '../src/history/backup.js';

const day = Date.UTC(2026, 11, 24, 12);
const total = (rows) => rows.reduce((s, r) => s + (r.n ?? 1), 0);

test('a busy day keeps every block when it is compacted', () => {
  const rows = [];
  for (let i = 0; i < 9000; i++) rows.unshift({ t: day + i * 1000, site: `s${i % 300}.com`, host: `h${i % 7}.net`, n: 1, b: 10 });
  const out = compactDay(rows, 5000);
  assert.ok(out.length <= 5000);
  assert.equal(total(out), 9000);
  assert.equal(out.reduce((s, r) => s + r.b, 0), 90_000);
  assert.deepEqual(out.slice(0, 1250), rows.slice(0, 1250)); // the newest stay as they were
  assert.ok(out.every((r, i) => i === 0 || out[i - 1].t >= r.t)); // still newest first
});

test('a day under the limit is untouched', () => {
  const rows = [{ t: day, site: 'a.com', host: 'x.net', n: 2 }];
  assert.equal(compactDay(rows, 5000), rows);
});

const here = {
  stats: { total: 100, since: day, domains: { 'x.net': 5 } },
  'history:2026-12-24': [{ t: day, site: 'a.com', host: 'x.net', n: 2, b: 10 }],
  'summary:2026-11': { total: 50 },
  installedAt: day,
  achievements: { unlocked: { 'blocks:1': day }, seen: day },
  sponsorSkip: true,
  allowlist: ['keep.me'],
};

test('a backup holds history and totals, not settings', () => {
  const backup = makeBackup(here, '1.3.0', day);
  assert.deepEqual(Object.keys(backup.data).sort(), ['achievements', 'history:2026-12-24', 'installedAt', 'stats', 'summary:2026-11']);
  assert.deepEqual(readBackup(JSON.parse(JSON.stringify(backup))), backup.data);
  assert.throws(() => readBackup({ kind: 'other' }));
  assert.throws(() => readBackup(null));
});

test('restoring adds new rows once and keeps the larger totals', () => {
  const older = {
    stats: { total: 400, since: day - 9e9, domains: { 'x.net': 3, 'y.net': 9 } },
    'history:2026-12-24': [{ t: day, site: 'a.com', host: 'x.net', n: 2, b: 10 }, { t: day - 5, site: 'b.com', host: 'y.net', n: 1 }],
    'history:2026-09-01': [{ t: day - 9e9, site: 'c.com', host: 'z.net', n: 4 }, { t: 'bad' }],
    'summary:2026-11': { total: 20 },
    'summary:2026-08': { total: 70 },
    installedAt: day - 9e9,
    achievements: { unlocked: { 'blocks:1': day - 9e9, 'days:7': day - 1 }, seen: 0 },
    allowlist: ['evil.example'],
  };
  const { changes, days } = mergeBackup(here, readBackup(makeBackup(older, '1.2.0')));
  assert.equal(days, 2);
  assert.equal(changes['history:2026-12-24'].length, 2); // the shared row is not doubled
  assert.equal(changes['history:2026-09-01'].length, 1); // the bad row is skipped
  assert.equal(changes['summary:2026-11'], undefined); // ours is fuller
  assert.equal(changes['summary:2026-08'].total, 70);
  assert.deepEqual(changes.stats.domains, { 'x.net': 5, 'y.net': 9 });
  assert.equal(changes.stats.total, 400);
  assert.equal(changes.stats.since, day - 9e9);
  assert.equal(changes.installedAt, day - 9e9);
  assert.deepEqual(changes.achievements.unlocked, { 'blocks:1': day - 9e9, 'days:7': day - 1 });
  assert.equal(changes.allowlist, undefined); // settings are never restored

  const again = mergeBackup({ ...here, ...changes }, readBackup(makeBackup(older, '1.2.0')));
  assert.equal(again.days, 0); // restoring the same file twice adds nothing
});
