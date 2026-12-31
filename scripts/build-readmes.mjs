// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// README.<lang>.md in every language Tracewall speaks, and the language row,
// badges and "What it shows you" section at the top of README.md. Built with
// the site (scripts/build-site.mjs), from the site's own translations
// (site-strings.mjs) plus a few README-only lines (readme-strings.mjs), so the
// numbers and wording match the website.

import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { LANGS, STRINGS } from './site-strings.mjs';
import { README } from './readme-strings.mjs';

const root = new URL('../', import.meta.url);
const read = (p) => readFileSync(new URL(p, root), 'utf8');
const json = (p) => JSON.parse(read(p));
const REPO = 'aakashpatel1995/tracewall';
const STORE_ID = 'hlplclffpgjedclekknpmnidcabjiejo';
const SITE = 'https://tracewall.azee.ca/';
const FIREFOX = 'https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github';
const ISSUES = `https://github.com/${REPO}/issues`;
const SHOWN = ['2-follow', '1-popup', '4-recap']; // matches README[lang].show
const SHOT_INDEX = { '1-popup': 0, '2-follow': 1, '4-recap': 3 }; // caption in STRINGS[lang].shots

const fill = (text, vars) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
export const readmeFile = (lang) => (lang === 'en' ? 'README.md' : `README.${LANGS[lang].hreflang}.md`);
const siteUrl = (lang, sub = '') => SITE + (LANGS[lang].dir ? `${LANGS[lang].dir}/` : '') + sub;
const storeUrl = (lang) => `https://chromewebstore.google.com/detail/${STORE_ID}?utm_source=github&hl=${LANGS[lang].store}`;
const shotDir = (lang) => (lang === 'en' ? 'store/gallery/chrome-store' : `store/gallery/locales/${lang}`);

function numbers() {
  const network = ['ads', 'privacy', 'cookies'].reduce((n, f) => n + json(`rules/${f}.json`).length, 0);
  const specific = json('rules/specific.json');
  return { network, cosmetic: Object.values(specific).flat().length, sites: Object.keys(specific).length, n: readdirSync(new URL('_locales/', root)).length };
}

/** The row of languages, the current one in bold. */
export function languageRow(lang) {
  return Object.keys(LANGS).map((l) => (l === lang ? `**${LANGS[l].name}**` : `[${LANGS[l].name}](${readmeFile(l)})`)).join(' · ');
}

function badges(lang, n) {
  return [
    `[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/${STORE_ID}?label=Chrome%20Web%20Store)](${storeUrl(lang)})`,
    `[![Firefox Add-ons](https://img.shields.io/amo/v/tracewall-adblocker?label=Firefox%20Add-ons)](${FIREFOX})`,
    `[![GitHub stars](https://img.shields.io/github/stars/${REPO}?style=flat)](https://github.com/${REPO}/stargazers)`,
    '[![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE)',
    `[![${n} languages](https://img.shields.io/badge/languages-${n}-ceff1a)](${siteUrl(lang)})`,
  ].join(' ');
}

function showcases(lang) {
  const r = README[lang], s = STRINGS[lang];
  return `## ${r.showH}\n\n` + r.show.map(([q, a], i) => {
    const f = SHOWN[i];
    return `### ${q}\n\n${a}\n\n<img src="${shotDir(lang)}/${f}.png" width="100%" alt="${s.shots[SHOT_INDEX[f]].replace(/"/g, '&quot;')}">`;
  }).join('\n\n');
}

/** README.<lang>.md: what Tracewall is and does, in that language. */
export function readme(lang, nums = numbers()) {
  const r = README[lang], s = STRINGS[lang];
  const fmt = (x) => x.toLocaleString(LANGS[lang].hreflang);
  const vars = { network: fmt(nums.network), cosmetic: fmt(nums.cosmetic), sites: fmt(nums.sites), n: nums.n };
  const list = (items) => items.map(([h, p]) => `- **${h}**: ${fill(p, vars)}`).join('\n');
  return `<!-- Built by scripts/build-readmes.mjs from scripts/site-strings.mjs and scripts/readme-strings.mjs. Edit those, not this file. -->

# Tracewall

${languageRow(lang)}

${badges(lang, nums.n)}

**${s.hero}**

**[${s.addChrome}](${storeUrl(lang)})** · **[${s.addFirefox}](${FIREFOX})** · [tracewall.azee.ca](${siteUrl(lang)}) · [${s.faq}](${siteUrl(lang, 'faq/')}) · [${s.privacy}](${siteUrl(lang, 'privacy/')}) · [${s.report}](${ISSUES})

${s.facts.map((f) => fill(f, vars)).join(' · ')}

${showcases(lang)}

## ${s.featuresH}

${s.featuresLead}

${list(s.features)}

## ${s.coverageH}

${s.coverageLead}

${list(s.coverage)}

## ${r.installH}

${fill(r.install, { store: storeUrl(lang) })}

## ${r.communityH}

${fill(r.community, { issues: ISSUES })}

${r.more}

---

${s.footer}
`;
}

/** Puts the language row, badges and "What it shows you" between the markers in README.md. */
export function englishTop(md, nums = numbers()) {
  const put = (text, name, body) => text.replace(new RegExp(`(<!-- ${name} -->)[\\s\\S]*?(<!-- /${name} -->)`), `$1\n${body}\n$2`);
  return put(put(md, 'languages', `${languageRow('en')}\n\n${badges('en', nums.n)}`), 'showcases', showcases('en'));
}

export function writeReadmes() {
  const nums = numbers();
  for (const lang of Object.keys(LANGS)) if (lang !== 'en') writeFileSync(new URL(readmeFile(lang), root), readme(lang, nums));
  writeFileSync(new URL('README.md', root), englishTop(read('README.md'), nums));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  writeReadmes();
  console.log(`READMEs written in ${Object.keys(LANGS).length} languages`);
}
