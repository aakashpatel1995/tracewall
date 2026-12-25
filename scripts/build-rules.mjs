// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Downloads the filter lists and compiles them into the files the extension
// ships in rules/. Run with: npm run build
//
// To add a list: add it here AND add a matching entry to
// declarative_net_request.rule_resources in manifest.json.

import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { compile, buildCosmetics, buildCssBundle, parseStyleRule, selectorsToCss } from './lib/convert.mjs';
import { TRACKING_PARAMS } from './lib/tracking-params.mjs';

// A list with `separateCss` keeps its cosmetic rules out of generic.css and
// specific.json, in rules/<id>.css and rules/<id>-specific.json, so its switch
// in the popup turns the hiding off too (see applyStateNow in background.js).
const LISTS = [
  { id: 'ads', url: 'https://easylist.to/easylist/easylist.txt' },
  { id: 'privacy', url: 'https://easylist.to/easylist/easyprivacy.txt' },
  {
    // EasyList Cookie List. The uBlock Origin build of the same list adds
    // ":style()" rules that undo the scroll lock consent banners leave behind;
    // only those lines are taken from it.
    id: 'cookies',
    url: 'https://secure.fanboy.co.nz/fanboy-cookiemonster.txt',
    styleUrl: 'https://secure.fanboy.co.nz/fanboy-cookiemonster_ubo.txt',
    separateCss: true,
  },
];

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'rules');
await mkdir(outDir, { recursive: true });

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

const allCosmetics = [];
let totalRules = 0;

for (const list of LISTS) {
  const { rules, cosmetics, stats } = compile(await download(list.url));

  await writeFile(path.join(outDir, `${list.id}.json`), JSON.stringify(rules));
  totalRules += rules.length;

  if (list.separateCss) {
    const styleRules = list.styleUrl
      ? (await download(list.styleUrl)).split('\n').map(parseStyleRule).filter(Boolean)
      : [];
    const { css, specific } = buildCssBundle(cosmetics, styleRules);
    await writeFile(path.join(outDir, `${list.id}.css`), css);
    await writeFile(path.join(outDir, `${list.id}-specific.json`), JSON.stringify(specific));
    console.log(
      `${list.id}: ${css.split('\n').length - 1} generic CSS rules, ` +
        `${Object.keys(specific).length} sites with specific rules, ${styleRules.length} style fixes`,
    );
  } else {
    allCosmetics.push(...cosmetics);
  }

  console.log(
    `${list.id}: ${stats.network} network filters -> ${rules.length} DNR rules ` +
      `(${stats.networkSkipped} unsupported), ${stats.cosmetic} cosmetic filters ` +
      `(${stats.cosmeticSkipped} unsupported)`,
  );
}

const { generic, specific } = buildCosmetics(allCosmetics);
await writeFile(path.join(outDir, 'generic.css'), selectorsToCss(generic));
await writeFile(path.join(outDir, 'specific.json'), JSON.stringify(specific));

// Tracking-parameter stripping: one redirect rule that rewrites the URL of a
// page navigation with the listed query parameters removed.
await writeFile(
  path.join(outDir, 'params.json'),
  JSON.stringify([
    {
      id: 1,
      priority: 1,
      action: {
        type: 'redirect',
        redirect: { transform: { queryTransform: { removeParams: TRACKING_PARAMS } } },
      },
      condition: { resourceTypes: ['main_frame', 'sub_frame'] },
    },
  ]),
);
console.log(`params: ${TRACKING_PARAMS.length} tracking parameters stripped from page URLs`);

console.log(
  `cosmetic: ${generic.length} generic selectors, ${Object.keys(specific).length} sites with specific selectors`,
);
console.log(`total DNR rules: ${totalRules} (Chrome guarantees 30,000 per extension)`);
