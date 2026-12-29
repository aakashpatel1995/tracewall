// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { compile } from './lib/convert.mjs';

const root = new URL('../', import.meta.url);
const read = (file) => readFileSync(new URL(file, root), 'utf8');
const filters = read('scripts/lib/tracewall-filters.txt');

test("every one of Tracewall's own filters compiles", () => {
  const { stats } = compile(filters);
  assert.equal(stats.networkSkipped, 0, 'a network filter is not supported');
  assert.equal(stats.cosmeticSkipped, 0, 'a cosmetic filter is not supported');
  const lines = filters.split('\n').filter((l) => l.trim() && !l.startsWith('!'));
  assert.equal(stats.network + stats.cosmetic, lines.length);
});

test('the built rules include them', () => {
  const ads = read('rules/ads.json');
  for (const host of ['loopsknitting.com', 'pluginsforyou.com']) assert.ok(ads.includes(`"${host}"`), host);
  const css = read('rules/generic.css');
  for (const selector of ['[data-tracewall-check]', '[class*="adchoices" i]', '[id^="abgc"]']) {
    assert.ok(css.includes(`${selector}{display:none!important}`), selector);
  }
});

test('the content script probes the selector generic.css hides', () => {
  assert.match(read('src/content.js'), /data-tracewall-check/);
  assert.match(read('src/background.js'), /cosmetic-restore/);
});

test('Facebook: the right-hand Sponsored box, feed ads and Marketplace ads are hidden', async () => {
  const { readFileSync } = await import('node:fs');
  const specific = JSON.parse(readFileSync(new URL('../rules/specific.json', import.meta.url), 'utf8'));
  assert.ok(specific['facebook.com'].includes('[role="complementary"] section:has(a[attributionsrc])'));
  assert.ok(specific['facebook.com'].includes('[role="main"] div[data-virtualized]:has([data-ad-rendering-role^="cta"])'));
  assert.ok(specific['facebook.com'].some((s) => s.includes('/marketplace/item/')));
});
