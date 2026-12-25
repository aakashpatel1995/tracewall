// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The public site (scripts/build-site.mjs): the tracker directory and the
// comparison table come out of the extension's own data.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { trackerRows, compareHtml, inline } from './build-site.mjs';

const root = new URL('../', import.meta.url);

test('every tracker company is listed once, with its domains and a country', () => {
  const trackers = JSON.parse(readFileSync(new URL('data/trackers.json', root), 'utf8'));
  const rows = trackerRows(trackers);
  assert.equal(rows.length, Object.keys(trackers).length);
  const google = rows.find((r) => r.company === 'Google');
  assert.ok(google.domains.includes('doubleclick.net'));
  assert.equal(google.country, 'US');
  assert.deepEqual(rows.filter((r) => !r.country).map((r) => r.company), []);
});

test('the comparison table keeps every row and links its sources', () => {
  const html = compareHtml(readFileSync(new URL('site/compare.md', root), 'utf8'));
  assert.match(html, /<th class="us">Tracewall<\/th>/);
  assert.equal((html.match(/<tr>/g) ?? []).length, 8); // head + 7 questions
  assert.match(html, /<li id="src-10">/);
  assert.doesNotMatch(html, /DRAFT/); // the editor's note stays out
});

test('inline Markdown escapes HTML', () => {
  assert.equal(inline('<b>x</b> **y**'), '&lt;b&gt;x&lt;/b&gt; <strong>y</strong>');
});
