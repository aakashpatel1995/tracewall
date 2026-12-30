// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ALIASES, applyDirectives, compileScriptlets, parseLine, shardScriptlets, shardFile, splitArgs } from './lib/scriptlets.mjs';

test('page fixes: arguments split on commas, with escapes and quotes', () => {
  assert.deepEqual(splitArgs('a, b\\, c, \'d, e\', '), ['a', 'b, c', 'd, e', '']);
  assert.deepEqual(splitArgs('/a\\.b/'), ['/a\\.b/']);
});

test('page fixes: both spellings, short names and site lists', () => {
  assert.deepEqual(parseLine('a.com,~b.a.com##+js(aopr, adsBlocked)'), { hosts: ['a.com'], not: ['b.a.com'], exception: false, name: 'abortOnRead', args: ['adsBlocked'] });
  assert.deepEqual(parseLine("x.org#%#//scriptlet('set-constant', 'canRunAds', 'true')"), { hosts: ['x.org'], not: [], exception: false, name: 'setConstant', args: ['canRunAds', 'true'] });
  assert.equal(parseLine('x.org##+js(nowoif.js)').name, 'noWindowOpen');
  assert.deepEqual(parseLine('x.org##+js(trusted-set-cookie, a, b)'), { unsupported: 'trusted-set-cookie' });
  assert.equal(parseLine('x.org##.ad'), null);
});

test('page fixes: exceptions, families, no fixes for every site', () => {
  const { hosts, families } = compileScriptlets([
    'a.com,b.com##+js(set, x, true)',
    'b.com#@#+js(set, x, true)',
    'c.com##+js(nostif, ads)',
    'c.com#@#+js()',
    'piracy.*##+js(nowoif)',
    '##+js(set, everywhere, 1)',
  ].join('\n'));
  assert.deepEqual(hosts, { 'a.com': [['setConstant', ['x', 'true']]] });
  assert.deepEqual(families, { piracy: [['noWindowOpen', []]] });
});

test('page fixes: "!#if" blocks for other browsers are left out', () => {
  const text = applyDirectives(['keep1', '!#if env_firefox', 'drop', '!#else', 'keep2', '!#endif', '!#if env_chromium && !env_mobile', 'keep3', '!#endif'].join('\n'));
  assert.deepEqual(text.split('\n'), ['keep1', 'keep2', 'keep3']);
});

test('page fixes: each site lands in exactly one file, with match patterns for it', () => {
  const { hosts } = compileScriptlets(['a.com##+js(set, x, 1)', 'b.net##+js(set, y, 1)', 'c.org##+js(set, z, 1)'].join('\n'));
  const { shards } = shardScriptlets({ hosts, families: {} }, 2);
  const all = shards.flatMap((s) => Object.keys(s.hosts)).sort();
  assert.deepEqual(all, ['a.com', 'b.net', 'c.org']);
  for (const s of shards) for (const h of Object.keys(s.hosts)) assert.ok(s.matches.includes(`*://*.${h}/*`));
  assert.match(shardFile({ hosts: {} }), /^self\.__tracewallFixes=/);
});

test('page fixes: every name the compiler emits is one the engine has', () => {
  const engine = readFileSync(new URL('../src/scriptlets/engine.js', import.meta.url), 'utf8');
  for (const name of Object.keys(ALIASES)) assert.match(engine, new RegExp(`\\n    ${name}\\(`), name);
});
