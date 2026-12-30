// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Achievements, the tracker map's country totals, time saved and the weekly summary.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { setMessages } from '../src/i18n.js';
import { loadEnglishMessages } from './lib/messages.mjs';
import { ACHIEVEMENTS, badgeName, companyBlocks, currentStreak, evaluate, goalText, measure, newlyReached, parseKey } from '../src/achievements.js';
import { COMPANY_COUNTRY, COUNTRY_POINT, GRID, byCountry } from '../src/places.js';
import { formatDuration } from '../src/savings.js';
import { lastWeekDates, weekStart, weeklyMessage } from '../src/weekly.js';

setMessages(loadEnglishMessages());

const trackersJson = JSON.parse(readFileSync('data/trackers.json', 'utf8'));
const trackers = new Map();
for (const [company, cats] of Object.entries(trackersJson)) {
  for (const [category, domains] of Object.entries(cats)) for (const d of domains) trackers.set(d, { company, category });
}

test('streak counts days in a row back from today, or from yesterday', () => {
  const now = new Date(2026, 11, 24, 15).getTime();
  assert.equal(currentStreak(['2026-12-24', '2026-12-23', '2026-12-22', '2026-12-20'], now), 3);
  assert.equal(currentStreak(['2026-12-23', '2026-12-22'], now), 2, 'today has no block yet');
  assert.equal(currentStreak(['2026-12-21'], now), 0);
  // across a month and a daylight-saving change
  const march = new Date(2026, 2, 30, 9).getTime();
  assert.equal(currentStreak(['2026-03-30', '2026-03-29', '2026-03-28', '2026-03-27'], march), 4);
});

test('measure and evaluate badge levels', () => {
  const stats = { total: 1500, bytes: 12 * 1024 * 1024, domains: { 'doubleclick.net': 900, 'criteo.com': 300, 'mc.yandex.ru': 200, 'unknown.example': 100 } };
  const now = new Date(2026, 11, 24, 15).getTime();
  const values = measure({
    stats,
    consents: { total: 12 },
    popups: { total: 7, sites: { 'stream.example': { n: 7, t: now, to: 'ad.example' } } },
    wins: { youtube: 12, twitch: 2 },
    installedAt: now - 10 * 86_400_000,
    fingerprintBlocked: ['fp.net'],
    customSelectors: { 'a.com': ['.x', '.y'], 'b.com': ['.z'] },
    'history:2026-12-24': [{ t: now, site: 'a.com', host: 'doubleclick.net', n: 40 }, { t: now, site: 'b.com', host: 'criteo.com', n: 70 }],
    'history:2026-12-23': [{ t: now, site: 'a.com', host: 'doubleclick.net', n: 30 }],
    'fingerprints:2026-12-24': [{ t: now, site: 'c.com', host: 'fp.net', tech: ['canvas'] }],
  }, trackers, now);
  assert.deepEqual(values, {
    blocks: 1500, banners: 12, popups: 7, youtube: 12, twitch: 2, scams: 0, saved: 12 * 1024 * 1024, companies: 3, countries: 3, domains: 4, days: 11, fpBlocked: 1, picked: 3,
    streak: 2, sites: 2, dayRecord: 110, fpSites: 1,
    ads: 1200, analytics: 200, social: 0, replay: 0, marketing: 0, google: 900, meta: 0, amazon: 0, microsoft: 0,
  });
  const badges = Object.fromEntries(evaluate(values).map((b) => [b.id, b]));
  assert.equal(badges.blocks.level, 3); // 100, 500, 1,000
  assert.equal(badges.blocks.reached, 1000);
  assert.equal(badges.blocks.next, 2500);
  assert.ok(Math.abs(badges.blocks.progress - 500 / 1500) < 1e-9);
  assert.equal(badges.banners.level, 3); // 1, 5, 10
  assert.equal(badges.popups.level, 2); // 1, 5
  assert.equal(badges.countries.level, 2); // 2, 3
  assert.equal(badges.google.level, 1);
  assert.equal(badges.dayRecord.level, 1);
  assert.equal(badges.streak.level, 0);
  assert.equal(badges.streak.reached, null);
});

test('levels once reached stay after the history is cleared', () => {
  const values = { blocks: 0, banners: 0, saved: 0, companies: 0, countries: 0, streak: 0 };
  const badges = evaluate(values, { 'blocks:100': 1, 'blocks:1000': 2 });
  assert.equal(badges.find((b) => b.id === 'blocks').level, 3, 'up to the highest stored level');
  assert.equal(badges.find((b) => b.id === 'blocks').unlockedAt, 2);
});

test('newly reached levels, and keys parse back', () => {
  const values = { blocks: 1200, banners: 1, saved: 0, companies: 0, countries: 0, streak: 7 };
  assert.deepEqual(newlyReached(values, { 'blocks:100': 1 }), ['blocks:500', 'blocks:1000', 'banners:1', 'streak:3', 'streak:7']);
  assert.deepEqual(parseKey('streak:7'), { id: 'streak', goal: 7, icon: '🔥', level: 2 });
  assert.equal(parseKey('nope:1'), null);
});

test('every badge has a name and goal text', () => {
  for (const { id, goals } of ACHIEVEMENTS) for (const goal of goals) assert.doesNotMatch(goalText(id, goal), /ach_/);
  assert.equal(goalText('blocks', 1000), 'Block 1,000 tracking attempts');
  assert.equal(goalText('banners', 1), 'Reject 1 cookie banner');
  assert.equal(goalText('saved', 1024 * 1024 * 1024), 'Save 1.0 GB of data');
  assert.equal(goalText('google', 1000), 'Block 1,000 requests to Google');
  assert.equal(badgeName('google'), 'Google blocker');
});

test('countries: every tracker company has one, with a point on the map', () => {
  for (const company of Object.keys(trackersJson)) assert.ok(COMPANY_COUNTRY[company], company);
  for (const code of new Set(Object.values(COMPANY_COUNTRY))) {
    const [lon, lat] = COUNTRY_POINT[code];
    assert.ok(lon >= GRID.west && lon <= GRID.west + GRID.cols * GRID.step && lat <= GRID.north && lat >= GRID.north - GRID.rows * GRID.step, code);
  }
  const world = JSON.parse(readFileSync('data/world-dots.json', 'utf8'));
  assert.equal(world.cols, GRID.cols);
  assert.ok(world.dots.length > 2000);
});

test('blocks add up by country, unknown companies left out', () => {
  const companies = companyBlocks({ 'doubleclick.net': 50, 'facebook.net': 30, 'criteo.com': 20, 'x.example': 99 }, trackers);
  const { countries, total } = byCountry(companies);
  assert.equal(total, 100);
  assert.deepEqual(countries.map((c) => [c.code, c.blocks]), [['US', 80], ['FR', 20]]);
  assert.deepEqual(countries[0].companies, ['Google', 'Meta']);
});

test('time saved reads naturally', () => {
  assert.equal(formatDuration(0), '0 sec');
  assert.equal(formatDuration(45), '45 sec');
  assert.equal(formatDuration(38 * 60), '38 min');
  assert.equal(formatDuration(9000), '2.5 hr');
  assert.equal(formatDuration(38 * 60, 'long'), '38 minutes');
});

test('weekly summary: last week, Monday to Sunday', () => {
  const wednesday = new Date(2026, 11, 23, 10).getTime();
  assert.equal(weekStart(wednesday).getDate(), 21);
  assert.equal(weekStart(new Date(2026, 11, 27, 22).getTime()).getDate(), 21, 'Sunday belongs to the week before');
  assert.deepEqual(lastWeekDates(wednesday), ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20']);
});

test('weekly summary text', () => {
  const rows = [
    { t: 1, site: 'news.example', host: 'doubleclick.net', n: 30 },
    { t: 2, site: 'shop.example', host: 'doubleclick.net', n: 10 },
    { t: 3, site: 'blog.example', host: 'criteo.com', n: 2 },
  ];
  assert.deepEqual(weeklyMessage(rows, trackers, 4), {
    title: 'Your week with Tracewall',
    message: '42 tracking attempts blocked on 3 sites. Google tried to follow you on 2 of them. 4 cookie banners rejected.',
  });
  assert.equal(weeklyMessage([], trackers), null);
});

test('100–200 levels, goals rising, ids unique, every company exists', async () => {
  const { ACHIEVEMENTS, LEVEL_COUNT } = await import('../src/achievements.js');
  assert.ok(LEVEL_COUNT >= 100 && LEVEL_COUNT <= 200, `${LEVEL_COUNT} levels`);
  assert.equal(new Set(ACHIEVEMENTS.map((a) => a.id)).size, ACHIEVEMENTS.length);
  for (const a of ACHIEVEMENTS) {
    a.goals.forEach((g, i) => i && assert.ok(g > a.goals[i - 1], `${a.id} goals rise`));
    if (a.company) assert.ok(trackersJson[a.company], `${a.company} in trackers.json`);
  }
});
