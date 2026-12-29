// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { compilePopups, parsePopupFilter, patternToRegex } from './lib/popups.mjs';
import { compilePopupData, isPopupAd, strictAllows, isTakeover } from '../src/popups.js';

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

// --- Strict pop-up blocking and tab takeover -----------------------------------

const NOW = 1_000_000;
const clickOn = (href, extra = {}) => ({ href, overlay: false, time: NOW - 200, ...extra });
const EMPTY = compilePopupData({ domains: ['adnet.example'], rules: [], exceptions: [] });

test('strict: a tab to the link the user clicked stays open', () => {
  assert.equal(strictAllows('https://news.example/story', 'https://stream.test/watch', clickOn('https://news.example/story'), NOW), true);
  // a redirecting link counts by its site
  assert.equal(strictAllows('https://www.news.example/x', 'https://stream.test/', clickOn('https://news.example/y'), NOW), true);
});

test('strict: a tab the user did not click a link to is closed', () => {
  assert.equal(strictAllows('https://random-ad.example/', 'https://stream.test/', clickOn(''), NOW), false); // clicked the page, not a link
  assert.equal(strictAllows('https://random-ad.example/', 'https://stream.test/', clickOn('https://news.example/'), NOW), false);
  assert.equal(strictAllows('https://random-ad.example/', 'https://stream.test/', undefined, NOW), false);
  assert.equal(strictAllows('https://random-ad.example/', 'https://stream.test/', clickOn('https://random-ad.example/', { time: NOW - 9000 }), NOW), false); // stale click
});

test('strict: an invisible link stretched over the page does not count', () => {
  assert.equal(strictAllows('https://random-ad.example/', 'https://stream.test/', clickOn('https://random-ad.example/', { overlay: true }), NOW), false);
});

test('strict: same-site tabs, blank tabs, sign-in, payment and share windows stay open', () => {
  for (const url of ['https://player.stream.test/2', 'about:blank', 'https://accounts.google.com/o/oauth2', 'https://www.paypal.com/checkoutnow', 'https://x.com/intent/post', 'https://checkout.stripe.com/c/pay', 'https://www.amazon.com/ap/signin', 'https://shop.app/pay', 'https://js.klarna.com/x', 'https://kauth.kakao.com/oauth', 'https://login.yahoo.com/']) {
    assert.equal(strictAllows(url, 'https://stream.test/', undefined, NOW), true, url);
  }
});

test('takeover: a tab sent to a known ad address goes back', () => {
  assert.equal(isTakeover({ url: 'https://adnet.example/go', prevUrl: 'https://site.test/', transition: 'link', data: EMPTY, now: NOW }), true);
});

test('takeover: a page that reopened itself in a new tab and then left goes back', () => {
  const opened = { url: 'https://site.test/movie', time: NOW - 500 };
  assert.equal(isTakeover({ url: 'https://unknown.example/', prevUrl: 'https://site.test/movie', transition: 'link', qualifiers: ['client_redirect'], opened, data: EMPTY, now: NOW }), true);
  // the new tab went elsewhere (a real link in a new tab): leave it
  assert.equal(isTakeover({ url: 'https://unknown.example/', prevUrl: 'https://site.test/movie', transition: 'link', opened: { url: 'https://docs.example/', time: NOW - 500 }, data: EMPTY, now: NOW }), false);
});

test('takeover: strict sites go back when the click was not on a link there', () => {
  const base = { url: 'https://unknown.example/', prevUrl: 'https://stream.test/', transition: 'link', strict: true, data: EMPTY, now: NOW };
  assert.equal(isTakeover({ ...base, click: clickOn('') }), true);
  assert.equal(isTakeover({ ...base, click: clickOn('https://unknown.example/a') }), false);
  assert.equal(isTakeover({ ...base, click: clickOn('https://unknown.example/a'), strict: false }), false);
});

test('takeover: what the user does themselves is never undone', () => {
  const base = { url: 'https://adnet.example/', prevUrl: 'https://site.test/', data: EMPTY, now: NOW };
  assert.equal(isTakeover({ ...base, transition: 'typed' }), false);
  assert.equal(isTakeover({ ...base, transition: 'reload' }), false);
  assert.equal(isTakeover({ ...base, transition: 'link', qualifiers: ['forward_back'] }), false);
  assert.equal(isTakeover({ ...base, transition: 'auto_bookmark' }), false);
  // same site, sign-in forms and ordinary links on normal sites
  assert.equal(isTakeover({ url: 'https://shop.site.test/', prevUrl: 'https://site.test/', transition: 'link', data: EMPTY, now: NOW }), false);
  assert.equal(isTakeover({ url: 'https://bank.example/', prevUrl: 'https://site.test/', transition: 'form_submit', strict: true, click: clickOn(''), data: EMPTY, now: NOW }), false);
  assert.equal(isTakeover({ url: 'https://news.example/', prevUrl: 'https://site.test/', transition: 'link', click: clickOn(''), data: EMPTY, now: NOW }), false);
});
