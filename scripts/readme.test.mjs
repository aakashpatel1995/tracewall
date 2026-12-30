// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { englishTop, readme, readmeFile } from './build-readmes.mjs';
import { LANGS } from './site-strings.mjs';
import { README } from './readme-strings.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');

test('every language has README lines, with the same three questions', () => {
  assert.deepEqual(Object.keys(README).sort(), Object.keys(LANGS).sort());
  for (const [lang, r] of Object.entries(README)) assert.equal(r.show.length, 3, lang);
});

test('the READMEs are up to date with the strings (run node scripts/build-site.mjs)', () => {
  for (const lang of Object.keys(LANGS)) {
    if (lang === 'en') continue;
    assert.equal(read(readmeFile(lang)), readme(lang), readmeFile(lang));
  }
  const en = read('README.md');
  assert.equal(englishTop(en), en, 'README.md top');
});

test('each README links every other language and its own screenshots exist', () => {
  for (const lang of Object.keys(LANGS)) {
    const md = read(readmeFile(lang));
    for (const other of Object.keys(LANGS)) if (other !== lang) assert.ok(md.includes(`](${readmeFile(other)})`), `${lang} -> ${other}`);
    for (const [, src] of md.matchAll(/<img src="([^"]+)"/g)) assert.ok(existsSync(new URL(src, root)), src);
  }
});
