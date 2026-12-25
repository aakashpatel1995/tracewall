// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// src/fingerprint.js: checking reports from pages, and the history report.

import assert from 'node:assert/strict';
import { test } from 'node:test';

globalThis.chrome = {
  webNavigation: { onCommitted: { addListener() {} } },
  tabs: { onRemoved: { addListener() {} } },
};
const { cleanReport, fingerprintReport, sameSite } = await import('../src/fingerprint.js');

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
