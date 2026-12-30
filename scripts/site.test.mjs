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
  assert.match(de, /src="\.\.\/img\/de\/1-popup.png"/); // screenshots in the page's own language
  assert.match(de, /&hl=de"/);
  const visible = de.replace(/<script[\s\S]*?<\/script>/g, '').replace(/data-(all|some)="[^"]*"/g, '');
  assert.doesNotMatch(visible, /\{\w+\}/); // every placeholder filled
  assert.match(page('en'), /src="img\/1-popup.png"/);
  assert.equal((sitemap().match(/<loc>/g) ?? []).length, 3 * Object.keys(LANGS).length); // home, faq, privacy
  assert.equal(pageUrl('zh_CN'), 'https://tracewall.azee.ca/zh-cn/');
});

test('privacy, FAQ and goodbye texts exist in every language, shaped like the English', async () => {
  const { LANGS } = await import('./site-strings.mjs');
  const { pageTexts } = await import('./build-site.mjs');
  const shape = (v) => (Array.isArray(v) ? v.map(shape) : typeof v);
  const en = pageTexts('en');
  const headings = (md) => md.split('\n').filter((l) => l.startsWith('## ')).length;
  const links = (md) => [...md.matchAll(/\]\(([^)]+)\)/g)].map((m) => m[1]);
  const source = { privacy: readFileSync(new URL('PRIVACY.md', root), 'utf8'), faq: readFileSync(new URL('FAQ.md', root), 'utf8') };
  for (const lang of Object.keys(LANGS).filter((l) => l !== 'en')) {
    const p = pageTexts(lang);
    for (const [key, value] of Object.entries(en)) {
      assert.deepEqual(shape(p[key]), shape(value), `${lang} pages.json ${key}`);
    }
    assert.deepEqual(p.byeReasons.map((r) => r[3]), en.byeReasons.map((r) => r[3]), `${lang} bye targets`);
    assert.ok(p.byeReasons.every((r, i) => r[1].includes('{exempt}') === en.byeReasons[i][1].includes('{exempt}')), `${lang} {exempt}`);
    for (const kind of ['privacy', 'faq']) {
      const md = readFileSync(new URL(`site/content/${lang}/${kind}.md`, root), 'utf8');
      assert.equal(headings(md), headings(source[kind]), `${lang} ${kind} headings`);
      assert.deepEqual(links(md), links(source[kind]), `${lang} ${kind} links`);
    }
  }
});

test('the extra pages: links stay on the site, goodbye page is not indexed, 404 knows every language', async () => {
  const { docPage, byePage, notFoundPage } = await import('./build-site.mjs');
  const { LANGS } = await import('./site-strings.mjs');
  const faq = docPage('de', 'faq');
  assert.match(faq, /<html lang="de">/);
  assert.match(faq, /href="https:\/\/tracewall.azee.ca\/de\/privacy\/"/);
  assert.doesNotMatch(faq, /PRIVACY\.md/);
  const bye = byePage('ja');
  assert.match(bye, /noindex/);
  assert.doesNotMatch(bye.replace(/<script[\s\S]*?<\/script>/g, ''), /\{\w+\}/);
  assert.match(bye, /utm_source=bye/);
  const nf = notFoundPage();
  for (const l of Object.keys(LANGS)) assert.ok(nf.includes(`"lang":"${LANGS[l].hreflang}"`), l);
});

test('robots.txt welcomes AI crawlers and llms.txt links real pages', async () => {
  const { robots, llms, SITE } = await import('./build-site.mjs');
  assert.match(robots(), /User-agent: GPTBot\nAllow: \//);
  assert.match(robots(), new RegExp(`Sitemap: ${SITE}sitemap.xml`));
  const text = llms();
  assert.match(text, /^# Tracewall\n\n> /);
  for (const [, url] of text.matchAll(/\]\((https?:[^)]+)\)/g)) assert.match(url, /^https:\/\//);
  assert.match(text, /github\.com\/aakashpatel1995\/tracewall/);
});

test('every translated page has its own 8 screenshots', async () => {
  const { LANGS } = await import('./site-strings.mjs');
  for (const lang of Object.keys(LANGS)) {
    if (lang === 'en') continue;
    const files = readdirSync(new URL(`../store/gallery/locales/${lang}/`, import.meta.url));
    assert.equal(files.filter((f) => f.endsWith('.png')).length, 8, lang);
  }
});

test('each translated comparison has the same table and cites the same sources in every cell', async () => {
  const { LANGS } = await import('./site-strings.mjs');
  const cells = (md) => md.replace(/<!--[\s\S]*?-->/g, '').split('\n').filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l))
    .map((l) => l.slice(1, -1).split('|').slice(1).map((c) => (c.match(/\[\d+\]\*?/g) ?? []).join(' ')));
  const en = cells(readFileSync(new URL('site/compare.md', root), 'utf8'));
  for (const lang of Object.keys(LANGS)) {
    if (lang === 'en') continue;
    assert.deepEqual(cells(readFileSync(new URL(`site/content/${lang}/compare.md`, root), 'utf8')), en, lang);
  }
});
