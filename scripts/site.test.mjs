// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The public site (scripts/build-site.mjs): the tracker directory and the
// comparison table come out of the extension's own data.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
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

test('every site language has every text, with the same placeholders', async () => {
  const { LANGS, STRINGS } = await import('./site-strings.mjs');
  const locales = readdirSync(new URL('_locales/', root)).sort();
  assert.deepEqual(Object.keys(LANGS).sort(), locales); // same languages as the extension
  const holes = (v) => JSON.stringify(v).match(/\{\w+\}/g)?.sort() ?? [];
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : typeof v);
  for (const lang of Object.keys(LANGS)) {
    for (const [key, en] of Object.entries(STRINGS.en)) {
      const t = STRINGS[lang][key];
      assert.ok(t !== undefined, `${lang}.${key} missing`);
      assert.deepEqual(shape(t), shape(en), `${lang}.${key} shape`);
      assert.deepEqual(holes(t), holes(en), `${lang}.${key} placeholders`);
    }
    assert.match(STRINGS[lang].h1, /\*[^*]+\*/, `${lang} headline needs a highlighted word`);
  }
});

test('each page is in its language and points to all the others', async () => {
  const { page, sitemap, pageUrl } = await import('./build-site.mjs');
  const { LANGS } = await import('./site-strings.mjs');
  const de = page('de');
  assert.match(de, /<html lang="de">/);
  assert.match(de, /<link rel="canonical" href="https:\/\/tracewall.azee.ca\/de\/">/);
  assert.equal((de.match(/rel="alternate" hreflang=/g) ?? []).length, Object.keys(LANGS).length + 1);
  assert.match(de, /src="\.\.\/img\/1-popup.png"/);
  assert.match(de, /&hl=de"/);
  const visible = de.replace(/<script[\s\S]*?<\/script>/g, '').replace(/data-(all|some)="[^"]*"/g, '');
  assert.doesNotMatch(visible, /\{\w+\}/); // every placeholder filled
  assert.match(page('en'), /src="img\/1-popup.png"/);
  assert.equal((sitemap().match(/<loc>/g) ?? []).length, Object.keys(LANGS).length);
  assert.equal(pageUrl('zh_CN'), 'https://tracewall.azee.ca/zh-cn/');
});
