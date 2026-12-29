// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Report a problem" builds a GitHub issue link with versions only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { reportUrl, ISSUES, popupLeakUrl } from '../src/options/report.js';

test('the issue link carries versions and no page', () => {
  const url = new URL(reportUrl({ version: '1.2.0', chrome: '143', platform: 'macOS', lang: 'en-US' }));
  assert.equal(`${url.origin}${url.pathname}`, ISSUES);
  assert.deepEqual([...url.searchParams.keys()], ['body']);
  const body = url.searchParams.get('body');
  assert.match(body, /Tracewall 1\.2\.0 · Chrome 143 · macOS · en-US$/);
  assert.match(body, /What happened\?/);
});

test('missing details are left out', () => {
  const body = new URL(reportUrl({ version: '1.2.0', chrome: '', platform: '', lang: 'fr' })).searchParams.get('body');
  assert.match(body, /Tracewall 1\.2\.0 · fr$/);
});

test('the footer names Firefox when run there', async () => {
  const { browserName } = await import('../src/options/report.js');
  assert.equal(browserName('Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:159.0) Gecko/20100101 Firefox/159.0'), 'Firefox 159');
  assert.equal(browserName('Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36'), 'Chrome 143');
  const body = new URL(reportUrl({ version: '1.3.0', browser: 'Firefox 159', platform: '', lang: 'en' })).searchParams.get('body');
  assert.match(body, /Tracewall 1\.3\.0 · Firefox 159 · en/);
});

test('"Ads still showing" opens the ad-leak form with the site name only', async () => {
  const { adLeakUrl } = await import('../src/options/report.js');
  const url = new URL(adLeakUrl({ hostname: 'News.Example.com', version: '2026.12.28', browser: 'Chrome 143', platform: 'macOS', lang: 'en-CA' }));
  assert.equal(`${url.origin}${url.pathname}`, ISSUES);
  assert.equal(url.searchParams.get('template'), 'ad-leak.yml');
  assert.equal(url.searchParams.get('title'), 'Ads on news.example.com');
  assert.equal(url.searchParams.get('site'), 'news.example.com');
  assert.equal(url.searchParams.get('versions'), 'Tracewall 2026.12.28 · Chrome 143 · macOS · en-CA');
  // Nothing else: no page address, path or query string.
  assert.deepEqual([...url.searchParams.keys()].sort(), ['site', 'template', 'title', 'versions']);
});

test('the ad-leak issue form exists, is labelled, and has the fields the link fills', async () => {
  const { readFileSync } = await import('node:fs');
  const form = readFileSync(new URL('../.github/ISSUE_TEMPLATE/ad-leak.yml', import.meta.url), 'utf8');
  assert.match(form, /^labels: \[ad-leak\]$/m);
  for (const id of ['site', 'versions', 'details']) assert.match(form, new RegExp(`id: ${id}$`, 'm'));
});

test('pop-up report: only the two site names, labelled ad-leak form', () => {
  const url = new URL(popupLeakUrl({ from: 'Stream.Example', to: 'ad.example', version: '2026.12.30', browser: 'Chrome 143', platform: 'macOS', lang: 'en' }));
  assert.ok(url.href.startsWith(ISSUES));
  assert.equal(url.searchParams.get('template'), 'ad-leak.yml');
  assert.equal(url.searchParams.get('site'), 'stream.example');
  assert.equal(url.searchParams.get('title'), 'Pop-up ads on stream.example');
  assert.match(url.searchParams.get('details'), /stream\.example opened a tab to ad\.example/);
  assert.equal(url.searchParams.get('versions'), 'Tracewall 2026.12.30 · Chrome 143 · macOS · en');
});
