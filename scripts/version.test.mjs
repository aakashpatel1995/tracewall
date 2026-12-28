// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { isNewer } from '../src/version.js';

const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');

test('isNewer compares dotted versions as numbers', () => {
  assert.equal(isNewer('1.0.1', '1.0.0'), true);
  assert.equal(isNewer('1.10.0', '1.9.9'), true);
  assert.equal(isNewer('2.0', '1.99.99'), true);
  assert.equal(isNewer('1.0.0', '1.0.0'), false);
  assert.equal(isNewer('1.0.0', '1.0.1'), false);
  assert.equal(isNewer('1.0', '1.0.0'), false);
});

test('manifest.json, package.json and CHANGELOG.md agree on the version', () => {
  const version = JSON.parse(read('manifest.json')).version;
  assert.match(version, /^\d+(\.\d+){2,3}$/);
  assert.equal(JSON.parse(read('package.json')).version, version);
  // The newest entry in the changelog is the current version: run "npm run release" to bump.
  assert.equal(read('CHANGELOG.md').match(/^## (\S+)/m)?.[1], version);
});

test('every ruleset in manifest.json has its rules file, and cookie CSS is built', () => {
  const { rule_resources } = JSON.parse(read('manifest.json')).declarative_net_request;
  for (const { path } of rule_resources) assert.ok(Array.isArray(JSON.parse(read(path))), path);
  assert.ok(rule_resources.some((r) => r.id === 'cookies'));
  assert.ok(read('rules/cookies.css').length > 0);
  assert.equal(typeof JSON.parse(read('rules/cookies-specific.json')), 'object');
});

test('Global Privacy Control rule outranks the lists\' allow rules but not exemptions', async () => {
  const { PRIORITY } = await import('./lib/convert.mjs');
  const [rule] = JSON.parse(read('rules/gpc.json'));
  assert.deepEqual(rule.action.requestHeaders, [{ header: 'Sec-GPC', operation: 'set', value: '1' }]);
  assert.ok(rule.priority > PRIORITY.allow);
  assert.ok(rule.priority < 100); // OVERRIDE_PRIORITY in src/background.js
});
