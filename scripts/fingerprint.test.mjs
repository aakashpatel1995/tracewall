// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// src/fingerprint.js: checking reports from pages, and the history report.

import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.chrome = {
  webNavigation: { onCommitted: { addListener() {} } },
  tabs: { onRemoved: { addListener() {} } },
};
const { autoBlockable, cleanReport, fingerprintReport, sameSite } = await import('../src/fingerprint.js');

test('reports from pages are checked: a hostname and known techniques only', () => {
  assert.deepEqual(cleanReport({ host: 'Static.LICDN.com', techniques: ['canvas', 'audio', 'evil'] }), { host: 'static.licdn.com', techniques: ['audio', 'canvas'] });
  assert.equal(cleanReport({ host: 'a b.com', techniques: ['canvas'] }), null);
  assert.equal(cleanReport({ host: '<img>', techniques: ['canvas'] }), null);
  assert.equal(cleanReport({ host: 'x.com', techniques: 'canvas' }), null);
  assert.equal(cleanReport({ host: 'x.com', techniques: ['nope'] }), null);
  assert.equal(cleanReport(null), null);
});

test("a site's own subdomains are the site itself", () => {
  assert.ok(sameSite('static.ticketmaster.com', 'www.ticketmaster.com'));
  assert.ok(sameSite('a.bbc.co.uk', 'www.bbc.co.uk'));
  assert.ok(!sameSite('static.licdn.com', 'linkedin.com'));
});

test('history report: scripts by number of sites', () => {
  const report = fingerprintReport([
    { site: 'a.com', host: 'fp.net', tech: ['canvas'] },
    { site: 'b.com', host: 'fp.net', tech: ['audio'] },
    { site: 'b.com', host: 'b.com', tech: ['webgl', 'device'] },
  ]);
  assert.equal(report.siteCount, 2);
  assert.deepEqual(report.hosts[0], { host: 'fp.net', sites: ['a.com', 'b.com'], tech: ['audio', 'canvas'] });
  assert.equal(report.hosts.length, 2);
});

test('automatic blocking: known trackers and vendors only, never the site, sign-in, payment, maps or shared hosting', () => {
  const trackers = new Map([
    ['doubleclick.net', { company: 'Google', category: 'Advertising' }],
    ['criteo.com', { company: 'Criteo', category: 'Advertising' }],
    ['snap.licdn.com', { company: 'LinkedIn (Microsoft)', category: 'Advertising' }],
  ]);
  assert.ok(autoBlockable('static.criteo.com', 'www.nytimes.com', trackers), 'known tracker');
  assert.ok(autoBlockable('fpnpmcdn.fpjs.io', 'shop.example', trackers), 'fingerprinting vendor');
  assert.ok(!autoBlockable('static.licdn.com', 'www.linkedin.com', trackers), "a site's own second domain");
  assert.ok(!autoBlockable('m.media-amazon.com', 'www.amazon.com', trackers), "a site's own second domain");
  assert.ok(!autoBlockable('www.hilton.com', 'www.hilton.com', trackers), "the site's own code");
  assert.ok(!autoBlockable('maps.googleapis.com', 'www.hilton.com', trackers), 'maps');
  assert.ok(!autoBlockable('m.stripe.network', 'www.cnn.com', trackers), 'payment');
  assert.ok(!autoBlockable('d8c14d4960ca.edge.sdk.awswaf.com', 'www.booking.com', trackers), 'bot check');
  assert.ok(!autoBlockable('d229oaghhl3bjt.cloudfront.net', 'www.hilton.com', trackers), 'shared hosting');
  assert.ok(!autoBlockable('criteo.com', '', trackers), 'no site');
});
