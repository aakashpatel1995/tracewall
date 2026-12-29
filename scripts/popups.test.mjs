// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { compilePopups, parsePopupFilter, patternToRegex } from './lib/popups.mjs';
import { compilePopupData, isPopupAd } from '../src/popups.js';

const data = (text) => compilePopupData(JSON.parse(JSON.stringify(compilePopups(text))));

test('only $popup filters are taken, plain hosts kept as hosts', () => {
  const out = compilePopups(['||ads.example^$popup', '||tracker.example^', 'example.com##.ad', '! comment', '&popunder=$popup', '||x.example^$popup,third-party'].join('\n'));
  assert.deepEqual(out.domains, ['ads.example']);
  assert.equal(out.rules.length, 2);
  assert.equal(out.exceptions.length, 0);
});

test('filters with options we do not understand are skipped', () => {
  assert.equal(parsePopupFilter('||a.example^$popup,redirect=noop'), null);
  assert.equal(parsePopupFilter('||a.example^$popup,1p'), null);
  assert.equal(parsePopupFilter('/ads[0-9]/$popup'), null);
});

test('address patterns follow Adblock Plus rules', () => {
  const rx = new RegExp(patternToRegex('||pop.example^*zone='), 'i');
  assert.ok(rx.test('https://pop.example/go?zone=1'));
  assert.ok(rx.test('https://cdn.pop.example/x?zone=2'));
  assert.ok(!rx.test('https://notpop.example/go?zone=1'));
  assert.ok(!rx.test('https://site.example/?u=pop.example/zone='));
});

test('a new tab to an ad host or subdomain is a pop-up ad', () => {
  const d = data('||ads.example^$popup');
  assert.ok(isPopupAd('https://ads.example/x', 'https://news.example/', d));
  assert.ok(isPopupAd('https://go.ads.example/x', 'https://news.example/', d));
  assert.ok(!isPopupAd('https://example.org/', 'https://news.example/', d));
  assert.ok(!isPopupAd('https://badads.example/', 'https://news.example/', d));
});

test('third-party, domain= and exception filters are honoured', () => {
  const d = data(['/go/offer$popup,third-party', '/promo$popup,domain=movies.example', '@@||partner.example^$popup,domain=shop.example', '||partner.example^$popup'].join('\n'));
  assert.ok(isPopupAd('https://offers.example/go/offer', 'https://movies.example/', d));
  assert.ok(!isPopupAd('https://www.movies.example/go/offer', 'https://movies.example/', d), 'same site: not third-party');
  assert.ok(isPopupAd('https://x.example/promo', 'https://www.movies.example/watch', d));
  assert.ok(!isPopupAd('https://x.example/promo', 'https://news.example/', d));
  assert.ok(isPopupAd('https://partner.example/', 'https://news.example/', d));
  assert.ok(!isPopupAd('https://partner.example/', 'https://shop.example/', d), 'exception wins');
});

test('non-web addresses are never treated as pop-ups', () => {
  const d = data('||ads.example^$popup');
  assert.ok(!isPopupAd('about:blank', 'https://news.example/', d));
  assert.ok(!isPopupAd('chrome://newtab/', 'https://news.example/', d));
});

test('the built pop-up list loads and matches', async () => {
  const { readFileSync } = await import('node:fs');
  const raw = JSON.parse(readFileSync(new URL('../rules/popups.json', import.meta.url), 'utf8'));
  const d = compilePopupData(raw);
  assert.ok(raw.domains.length > 1000);
  assert.ok(isPopupAd(`https://${raw.domains[0]}/`, 'https://news.example/', d));
  assert.ok(!isPopupAd('https://en.wikipedia.org/wiki/Main_Page', 'https://news.example/', d));
});
