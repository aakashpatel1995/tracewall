// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { collapse, filterListSites, plainListSites, scamRules, SCAM_BLOCKED_TYPES, WARNING_PAGE } from './lib/scams.mjs';

test('scam lists: whole sites only, never big platforms', () => {
  const fromFilters = filterListSites(['||scam.example^$doc', '||also-bad.example^', '||ads.example^$script', '||x.example/path^', 'site.example##.box', '||github.com^$doc'].join('\n'));
  assert.deepEqual([...fromFilters].sort(), ['also-bad.example', 'scam.example']);
  const fromPlain = plainListSites(['! comment', 'phish.example', 'evil.weebly.com', 'weebly.com', 'host.example/login.php', '1.2.3.4', 'not a host'].join('\n'));
  assert.deepEqual([...fromPlain].sort(), ['1.2.3.4', 'evil.weebly.com', 'phish.example']);
});

test('scam lists: a site under a listed parent is covered by the parent', () => {
  assert.deepEqual(collapse(['a.bad.example', 'bad.example', 'good.example', 'x.good2.example']), ['bad.example', 'good.example', 'x.good2.example']);
});

test('scam rules: pages go to the warning page, anything else loaded from them is blocked', () => {
  const rules = scamRules(['a.example', 'b.example', 'c.example'], 2);
  assert.equal(rules.length, 4);
  assert.deepEqual(rules[0].action, { type: 'redirect', redirect: { extensionPath: WARNING_PAGE } });
  assert.deepEqual(rules[0].condition, { requestDomains: ['a.example', 'b.example'], resourceTypes: ['main_frame'] });
  assert.equal(rules[1].action.type, 'block');
  // A skimmer sends card data out with a script, fetch, beacon or image: all blocked, not only frames.
  for (const type of ['sub_frame', 'script', 'xmlhttprequest', 'ping', 'image', 'websocket']) assert.ok(rules[1].condition.resourceTypes.includes(type), type);
  assert.ok(!SCAM_BLOCKED_TYPES.includes('main_frame')); // pages get the warning, not a blank error
  assert.deepEqual(rules.map((r) => r.id), [1, 2, 3, 4]);
});
