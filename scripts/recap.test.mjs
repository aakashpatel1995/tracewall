// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { summarize, combineMonths, averageBlockBytes } from '../src/recap/summary.js';
import { buildSlides, recapText, monthName } from '../src/recap/slides.js';
import { setMessages } from '../src/i18n.js';
import { loadEnglishMessages } from './lib/messages.mjs';

setMessages(loadEnglishMessages());

const trackers = new Map([
  ['doubleclick.net', { company: 'Google', category: 'Advertising' }],
  ['google-analytics.com', { company: 'Google', category: 'Analytics' }],
  ['facebook.net', { company: 'Meta', category: 'Social' }],
  ['criteo.com', { company: 'Criteo', category: 'Advertising' }],
]);

// Wednesday 16 December 2026, 21:05 local time
const wed9pm = new Date(2026, 11, 16, 21, 5).getTime();
const rows = [
  { t: wed9pm, site: 'secret-clinic.example', host: 'doubleclick.net', n: 30, b: 30 * 15360 },
  { t: wed9pm, site: 'news.example', host: 'doubleclick.net', n: 10, b: 10 * 15360 },
  { t: wed9pm, site: 'news.example', host: 'connect.facebook.net', n: 5, b: 5 * 8192 },
  { t: wed9pm - 86_400_000, site: 'shop.example', host: 'criteo.com', n: 2 },
  { t: wed9pm, site: 'blog.example', host: 'unknown.io', n: 3 },
];

test('summarize counts blocks, sites, categories and peak times', () => {
  const s = summarize(rows, trackers);
  assert.equal(s.total, 50);
  assert.equal(s.bytes, 40 * 15360 + 5 * 8192 + 5 * 5120); // 5 blocks without a size at the typical 5 KB
  assert.equal(s.siteCount, 4);
  assert.deepEqual(s.companies.map((c) => [c.company, c.sites, c.blocks]), [
    ['Google', 2, 40],
    ['Criteo', 1, 2],
    ['Meta', 1, 5],
  ].sort((a, b) => b[1] - a[1] || b[2] - a[2]));
  assert.deepEqual(s.categories, { Advertising: 42, Social: 5 });
  assert.equal(s.weekday.indexOf(Math.max(...s.weekday)), 3); // Wednesday
  assert.equal(s.hours.indexOf(Math.max(...s.hours)), 21);
  assert.deepEqual(s.busiestDay, { date: '2026-12-16', blocks: 48 });
});

test('a stored summary contains no sites', () => {
  const json = JSON.stringify(summarize(rows, trackers));
  for (const { site } of rows) assert.ok(!json.includes(site), site);
});

test('combineMonths adds months and counts months per company', () => {
  const nov = summarize([{ t: new Date(2026, 10, 3).getTime(), site: 'a.example', host: 'facebook.net', n: 7 }], trackers);
  const dec = summarize(rows, trackers);
  const year = combineMonths([
    { month: '2026-11', summary: nov },
    { month: '2026-12', summary: dec },
  ]);
  assert.equal(year.total, 57);
  assert.equal(year.months, 2);
  assert.deepEqual(year.companies[0], { company: 'Meta', blocks: 12, months: 2, categories: ['Social'] });
  assert.deepEqual(year.busiestMonth, { month: '2026-12', blocks: 50 });
});

test('month slides tell the story, without any visited site', () => {
  const s = summarize(rows, trackers);
  const slides = buildSlides('month', s, 'December 2026', true);
  const types = slides.map((x) => x.type);
  assert.deepEqual(types, ['intro', 'number', 'number', 'top', 'list', 'list', 'peak', 'saved', 'persona', 'outro']);
  assert.match(slides[0].title, /Your December 2026\nin trackers/);
  assert.equal(slides[3].title, 'Google');
  assert.equal(slides.find((x) => x.type === 'persona').title, 'The Ad Dodger');
  const everything = JSON.stringify(slides) + recapText('month', s, 'December 2026');
  for (const { site } of rows) assert.ok(!everything.includes(site), site);
});

test('quiet periods skip the slides they have no data for', () => {
  const s = summarize([{ t: wed9pm, site: 'a.example', host: 'unknown.io', n: 3 }], trackers);
  const types = buildSlides('month', s, 'December 2026').map((x) => x.type);
  assert.deepEqual(types, ['intro', 'number', 'saved', 'persona', 'outro']);
});

test('year slides and post text', () => {
  const year = combineMonths([{ month: '2026-12', summary: summarize(rows, trackers) }]);
  const slides = buildSlides('year', year, '2026', true);
  assert.match(slides.find((x) => x.type === 'top').caption, /followed you in 1\nof 1 month/);
  assert.equal(recapText('year', year, '2026'), 'My 2026 in trackers: 50 tracking attempts blocked. Google followed me the most. Made on my device with Tracewall. #TracewallRecap');
  assert.equal(monthName('2026-12'), 'December 2026');
});

test('rows recorded before sizes were kept still count toward data saved', () => {
  const old = [{ t: 1000, site: 'a.example', host: 'doubleclick.net', n: 10 }];
  // From the running total: 100 KB over the 10 blocks since counting began
  assert.equal(averageBlockBytes(old, { bytes: 102400, bytesSince: 500 }), 10240);
  assert.equal(summarize(old, trackers, 10240).bytes, 102400);
  // From rows that do carry a size
  assert.equal(averageBlockBytes([...old, { t: 2000, site: 'b.example', host: 'x.io', n: 4, b: 8000 }], null), 2000);
  // Nothing known: a typical size, so the slide still appears
  assert.ok(summarize(old, trackers).bytes > 0);
});

import { recapBanner, blocksIn } from '../src/recap/banner.js';

const store = {
  'summary:2026-11': { total: 9100 },
  'history:2026-12-03': [{ n: 4000 }, { n: 173 }],
  'history:2026-12-20': [{ n: 2000 }],
  'history:2027-01-01': [{ n: 12 }],
};

test('blocksIn adds history and summaries, without counting a month twice', () => {
  assert.equal(blocksIn(store, '2026'), 9100 + 6173);
  assert.equal(blocksIn({ ...store, 'summary:2026-12': { total: 6173 } }, '2026'), 9100 + 6173);
});

test('in January the year recap is ready, until it is opened', () => {
  const jan5 = new Date(2027, 0, 5);
  // Data from November on: about 9 weeks, so the banner says so
  assert.deepEqual(recapBanner(jan5, store), { period: '2026', title: 'Your first 9 weeks with Tracewall', sub: '15,273 blocked since you started', ready: true });
  // A full year of data: the year recap
  assert.equal(recapBanner(jan5, { ...store, 'summary:2026-02': { total: 5 } }).title, 'Your 2026 recap is ready');
  // Started on 20 December: 2 weeks
  assert.equal(recapBanner(jan5, { 'history:2026-12-20': [{ n: 9 }] }).title, 'Your first 2 weeks with Tracewall');
  // Opened: the finished December is next, during the first week
  assert.equal(recapBanner(jan5, store, ['2026']).title, 'Your December recap is ready');
  // Both opened: back to this month
  assert.deepEqual(recapBanner(jan5, store, ['2026', '2026-12']), { period: '2027-01', title: 'Your January recap', sub: '12 blocked this month', ready: false });
  // Late January: still the year until opened
  assert.equal(recapBanner(new Date(2027, 0, 28), store).period, '2026');
});

test('in the first week of a month the last month is ready', () => {
  assert.equal(recapBanner(new Date(2026, 11, 3), store).title, 'Your November recap is ready');
  assert.equal(recapBanner(new Date(2026, 11, 8), store).title, 'Your December recap');
  assert.equal(recapBanner(new Date(2026, 11, 3), {}), null);
});
