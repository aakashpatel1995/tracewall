// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Downloads the filter lists and compiles them into the files the extension
// ships in rules/. Run with: npm run build
//
// To add a list: add it here AND add a matching entry to
// declarative_net_request.rule_resources in manifest.json.

import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { compile, buildCosmetics, buildCssBundle, parseStyleRule, selectorsToCss } from './lib/convert.mjs';
import { TRACKING_PARAMS } from './lib/tracking-params.mjs';
import { compilePopups } from './lib/popups.mjs';
import { regionalOnly } from './lib/regional.mjs';

// A list with `separateCss` keeps its cosmetic rules out of generic.css and
// specific.json, in rules/<id>.css and rules/<id>-specific.json, so its switch
// in the popup turns the hiding off too (see applyStateNow in background.js).
const LISTS = [
  {
    id: 'ads',
    url: 'https://easylist.to/easylist/easylist.txt',
    extra: 'tracewall-filters.txt',
    // Regional lists for sites EasyList covers lightly. Only their parts that
    // cannot touch other sites are taken (see regionalOnly below).
    regional: [
      'https://easylist-downloads.adblockplus.org/easylistchina.txt', // EasyList China (GPL-3.0 / CC BY-SA 3.0)
      'https://easylist-downloads.adblockplus.org/advblock.txt', // RU AdList (CC BY-SA 3.0)
      'https://filters.adtidy.org/extension/ublock/filters/7.txt', // AdGuard Japanese filter (GPL-3.0)
      'https://cdn.jsdelivr.net/npm/@list-kr/filterslists@latest/dist/filterslist-uBlockOrigin.txt', // List-KR (GPL-3.0)
    ],
  },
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
const libDir = path.join(path.dirname(fileURLToPath(import.meta.url)), 'lib');

async function download(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${url}: HTTP ${response.status}`);
  return response.text();
}

const allCosmetics = [];
let totalRules = 0;

for (const list of LISTS) {
  let text = await download(list.url);
  // Tracewall's own filters (scripts/lib/), added after the list so they
  // compile with it and follow the same switch in the popup.
  if (list.extra) text += '\n' + (await readFile(path.join(libDir, list.extra), 'utf8'));
  for (const url of list.regional ?? []) text += '\n' + regionalOnly(await download(url));
  const { rules, cosmetics, stats } = compile(text);
  // Pop-up filters, which blocking rules cannot express (src/popups.js).
  if (list.id === 'ads') {
    const popups = compilePopups(text);
    await writeFile(path.join(outDir, 'popups.json'), JSON.stringify(popups));
    console.log(`popups: ${popups.domains.length} ad hosts, ${popups.rules.length} address patterns, ${popups.exceptions.length} exceptions`);
  }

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

// Global Privacy Control: one rule that adds "Sec-GPC: 1" to every request,
// asking sites not to sell or share the user's data. Priority 3 sits above
// the lists' own allow rules (priority 2), which would otherwise switch the
// header off for the requests they match; the exempt-site rules (priority
// 100) still win, so exempt sites are left alone.
await writeFile(
  path.join(outDir, 'gpc.json'),
  JSON.stringify([
    {
      id: 1,
      priority: 3,
      action: {
        type: 'modifyHeaders',
        requestHeaders: [{ header: 'Sec-GPC', operation: 'set', value: '1' }],
      },
      condition: {
        resourceTypes: [
          'main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object',
          'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other',
        ],
      },
    },
  ]),
);
console.log('gpc: Sec-GPC header added to every request');

console.log(
  `cosmetic: ${generic.length} generic selectors, ${Object.keys(specific).length} sites with specific selectors`,
);
console.log(`total DNR rules: ${totalRules} (Chrome guarantees 30,000 per extension)`);
