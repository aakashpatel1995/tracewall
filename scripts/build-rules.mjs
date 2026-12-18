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
import { compile, buildCosmetics, selectorsToCss } from './lib/convert.mjs';
import { TRACKING_PARAMS } from './lib/tracking-params.mjs';

const LISTS = [
  { id: 'ads', url: 'https://easylist.to/easylist/easylist.txt' },
  { id: 'privacy', url: 'https://easylist.to/easylist/easyprivacy.txt' },
];

const outDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'rules');
await mkdir(outDir, { recursive: true });

const allCosmetics = [];
let totalRules = 0;

for (const list of LISTS) {
  const response = await fetch(list.url);
  if (!response.ok) throw new Error(`${list.url}: HTTP ${response.status}`);
  const { rules, cosmetics, stats } = compile(await response.text());

  await writeFile(path.join(outDir, `${list.id}.json`), JSON.stringify(rules));
  allCosmetics.push(...cosmetics);
  totalRules += rules.length;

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
