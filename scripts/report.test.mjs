// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Report a problem" builds a GitHub issue link with versions only.

import test from 'node:test';
import assert from 'node:assert/strict';
import { reportUrl, ISSUES } from '../src/options/report.js';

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
