// Copyright (C) 2027 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Naver Whale Store listing: the Chrome Web Store texts in Korean and English
// with the browser named Whale, plus the Korean screenshots, icon and promo
// tile, ready to upload. Whale runs the Chrome zip as it is.
//
//   node scripts/whale-listing.mjs   → dist/whale/

import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { section } from './firefox-listing.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// The install-warning sentence names the browser: Whale instead of Chrome.
export const WHALE = {
  ko: ['Tracewall을 설치하면 Chrome이', 'Tracewall을 설치하면 웨일이'],
  en: ['When you install Tracewall, Chrome warns', 'When you install Tracewall, Whale warns'],
};

/** { name, summary, description } for 'ko' or 'en'. */
export function whaleListing(lang) {
  const md = read(lang === 'en' ? 'store/listing.md' : `store/locales/${lang}.md`);
  const name = JSON.parse(read(`_locales/${lang}/messages.json`)).extName.message;
  const summary = section(md, 'Short description');
  const description = section(md, 'Detailed description');
  const [from, to] = WHALE[lang];
  if (description.split(from).length !== 2) throw new Error(`${lang}: expected exactly one "${from}"`);
  return { name, summary, description: description.replace(from, () => to) };
}

// Screenshots in upload order (Korean), as in store/gallery/locales/ko/.
export const SHOTS = ['1-popup', '2-follow', '4-recap', '5-fingerprint', '6-achievements'];

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = new URL('dist/whale/', root);
  mkdirSync(out, { recursive: true });
  for (const lang of ['ko', 'en']) {
    const { name, summary, description } = whaleListing(lang);
    writeFileSync(new URL(`listing-${lang}.txt`, out), `이름 / NAME\n${name}\n\n요약 / SUMMARY\n${summary}\n\n설명 / DESCRIPTION\n${description}\n`);
  }
  SHOTS.forEach((s, i) => copyFileSync(new URL(`store/gallery/locales/ko/${s}.png`, root), new URL(`screenshot-${i + 1}-${s}.png`, out)));
  copyFileSync(new URL('icons/icon128.png', root), new URL('icon-128.png', out));
  copyFileSync(new URL('store/promo-small.png', root), new URL('promo-440x280.png', out));
  console.log('dist/whale/: Korean and English texts, 5 Korean screenshots, icon, promo tile');
}
