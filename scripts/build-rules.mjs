// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Downloads the filter lists and compiles them into the files the extension
// ships in rules/. Run with: npm run build
//
// To add a list: add it here AND add a matching entry to
// declarative_net_request.rule_resources in manifest.json.

import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { compile, buildCosmetics, buildCssBundle, parseStyleRule, selectorsToCss } from './lib/convert.mjs';
import { TRACKING_PARAMS } from './lib/tracking-params.mjs';
import { compilePopups } from './lib/popups.mjs';
import { regionalOnly } from './lib/regional.mjs';
import { collapse, filterListSites, plainListSites, scamRules } from './lib/scams.mjs';
import { applyDirectives, compileScriptlets, shardScriptlets, shardFile } from './lib/scriptlets.mjs';

// A list with `separateCss` keeps its cosmetic rules out of generic.css and
// specific.json, in rules/<id>.css and rules/<id>-specific.json, so its switch
// in the popup turns the hiding off too (see applyStateNow in background.js).
const UBO = 'https://ublockorigin.github.io/uAssets/filters';
const ADG_BASE = 'https://filters.adtidy.org/extension/ublock/filters/2.txt'; // AdGuard Base filter (GPL-3.0)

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
    // Lists added whole (their blocking and hiding rules), minus exceptions
    // to hiding rules, which would undo EasyList's hiding on every site.
    more: [
      `${UBO}/filters.txt`, // uBlock filters (GPL-3.0)
      `${UBO}/quick-fixes.txt`, // uBlock filters – Quick fixes (GPL-3.0)
      `${UBO}/unbreak.txt`, // uBlock filters – Unbreak (GPL-3.0)
    ],
    // Lists whose site-specific hiding rules are taken, but not their
    // blocking rules (they would not fit in Chrome's rule limit).
    hidingOnly: [ADG_BASE],
  },
  { id: 'privacy', url: 'https://easylist.to/easylist/easyprivacy.txt', more: [`${UBO}/privacy.txt`] }, // uBlock filters – Privacy (GPL-3.0)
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

// A list that pulls in other files ("!#include part.txt"), with those files
// read in, and its "!#if" blocks settled.
async function downloadWhole(url, depth = 0) {
  const text = await download(url);
  const parts = [];
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^!#include\s+(\S+)/);
    if (m && depth < 3) parts.push(await downloadWhole(new URL(m[1], url).href, depth + 1));
    else parts.push(line);
  }
  return applyDirectives(parts.join('\n'));
}

// Lines to leave out of an added list: exceptions to hiding rules (see
// `more` above) and page fixes (compiled on their own, below).
const notFixOrHidingException = (line) => !line.includes('#@#') && !line.includes('+js(') && !line.includes('//scriptlet(');
// Only site-specific hiding rules ("example.com##.ad").
const siteHidingOnly = (line) => /^[^#\s]+##[^+]/.test(line.trim()) && !line.includes('#@#');

// Text of every list, gathered for the page fixes.
let fixText = '';

const allCosmetics = [];
let totalRules = 0;

for (const list of LISTS) {
  let text = await download(list.url);
  // Tracewall's own filters (scripts/lib/), added after the list so they
  // compile with it and follow the same switch in the popup.
  if (list.extra) text += '\n' + (await readFile(path.join(libDir, list.extra), 'utf8'));
  for (const url of list.regional ?? []) {
    const raw = await download(url);
    fixText += '\n' + raw;
    text += '\n' + regionalOnly(raw);
  }
  for (const url of list.more ?? []) {
    const raw = await downloadWhole(url);
    fixText += '\n' + raw;
    text += '\n' + raw.split('\n').filter(notFixOrHidingException).join('\n');
  }
  for (const url of list.hidingOnly ?? []) {
    const raw = await downloadWhole(url);
    fixText += '\n' + raw;
    text += '\n' + raw.split('\n').filter(siteHidingOnly).join('\n');
  }
  if (list.id === 'ads') fixText += '\n' + text;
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

// Page fixes (src/scriptlets/engine.js), split by site into small files that
// background.js registers for just those sites. They follow the ads switch.
{
  const fixDir = path.join(outDir, 'scriptlets');
  await rm(fixDir, { recursive: true, force: true });
  await mkdir(fixDir, { recursive: true });
  const compiled = compileScriptlets(fixText);
  const { shards, families } = shardScriptlets(compiled, 64);
  const index = { shards: [], families: null };
  for (const [i, shard] of shards.entries()) {
    const file = `rules/scriptlets/s${String(i).padStart(2, '0')}.js`;
    await writeFile(path.join(outDir, '..', file), shardFile({ hosts: shard.hosts }));
    index.shards.push({ file, matches: shard.matches });
  }
  if (Object.keys(families).length) {
    index.families = 'rules/scriptlets/families.js';
    await writeFile(path.join(outDir, '..', index.families), shardFile({ families }));
  }
  await writeFile(path.join(fixDir, 'index.json'), JSON.stringify(index));
  const sites = shards.reduce((n, s) => n + Object.keys(s.hosts).length, 0);
  console.log(`page fixes: ${compiled.stats.rules} on ${sites} sites (+${Object.keys(families).length} site families) in ${shards.length} files`);
}

// Scam and phishing warning (src/warning/): whole sites from three lists.
{
  const sites = new Set([
    ...filterListSites(await download(`${UBO}/badware.txt`)), // uBlock filters – Badware risks (GPL-3.0)
    ...plainListSites(await download('https://malware-filter.gitlab.io/malware-filter/urlhaus-filter-online.txt')), // URLhaus via malware-filter (CC0)
    ...plainListSites(await download('https://malware-filter.gitlab.io/malware-filter/phishing-filter.txt')), // Phishing Filter via malware-filter (CC BY-SA 4.0)
  ]);
  const hosts = collapse(sites);
  const rules = scamRules(hosts);
  await writeFile(path.join(outDir, 'scams.json'), JSON.stringify(rules));
  totalRules += rules.length;
  console.log(`scams: ${hosts.length} scam, phishing and malware sites in ${rules.length} rules`);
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
