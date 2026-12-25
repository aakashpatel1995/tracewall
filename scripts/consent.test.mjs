// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// src/consent.js: answers DuckDuckGo Autoconsent's page script.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

const sent = [];
const executed = [];
const session = {};
const local = {};
const store = (data) => ({
  get: async (keys) => (keys == null ? { ...data } : Object.fromEntries([keys].flat().map((k) => [k, data[k]]))),
  getKeys: async () => Object.keys(data),
  set: async (obj) => Object.assign(data, obj),
  remove: async (key) => delete data[key],
});
globalThis.fetch = async (path) => ({ json: async () => JSON.parse(readFileSync(path, 'utf8')) });
globalThis.chrome = {
  runtime: { getURL: (p) => p },
  tabs: { sendMessage: async (tabId, msg, opts) => sent.push({ tabId, msg, opts }), onRemoved: { addListener() {} } },
  webNavigation: { onCommitted: { addListener() {} } },
  scripting: { executeScript: async (args) => (executed.push(args), [{ result: 'page says yes' }]) },
  storage: { session: store(session), local: store(local) },
};
const { handleConsentMessage } = await import('../src/consent.js');
const sender = { tab: { id: 7 }, frameId: 0, url: 'https://www.example.co.uk/news' };
const settle = () => new Promise((r) => setTimeout(r, 50));

test('ignores messages that are not from Autoconsent', () => {
  assert.equal(handleConsentMessage({ type: 'cosmetic' }, sender), false);
  assert.equal(handleConsentMessage({ type: 'init' }, { frameId: 0 }), false); // not from a tab
});

test('init: sends the rules for that page and always rejects', async () => {
  sent.length = 0;
  assert.equal(handleConsentMessage({ type: 'init', url: sender.url }, sender), true);
  await settle();
  const [{ tabId, msg, opts }] = sent;
  assert.equal(tabId, 7);
  assert.deepEqual(opts, { frameId: 0 });
  assert.equal(msg.type, 'initResp');
  assert.equal(msg.config.autoAction, 'optOut');
  assert.ok(msg.rules.compact.r.length > 0, 'generic rules for any site');
  const all = JSON.parse(readFileSync('rules/autoconsent.json', 'utf8'));
  assert.ok(msg.rules.compact.r.length < all.r.length, 'filtered to the page');
});

test('eval: runs only functions bundled with Autoconsent, in the page', async () => {
  sent.length = 0;
  executed.length = 0;
  handleConsentMessage({ type: 'eval', id: 'a', code: 'fetch("https://evil.example")', snippetId: 'NOT_A_SNIPPET' }, sender);
  await settle();
  assert.equal(executed.length, 0);
  assert.deepEqual(sent[0].msg, { type: 'evalResp', id: 'a', result: false });

  handleConsentMessage({ type: 'eval', id: 'b', code: 'ignored', snippetId: 'EVAL_DIDOMI_OPT_OUT' }, sender);
  await settle();
  assert.equal(executed.length, 1);
  assert.equal(executed[0].world, 'MAIN');
  assert.equal(typeof executed[0].func, 'function');
  assert.deepEqual(executed[0].target, { tabId: 7, frameIds: [0] });
  assert.deepEqual(sent[1].msg, { type: 'evalResp', id: 'b', result: 'page says yes' });
});

test('records a rejection once per banner for the popup and the count', async () => {
  handleConsentMessage({ type: 'optOutResult', cmp: 'Didomi', result: true }, sender);
  await settle();
  handleConsentMessage({ type: 'autoconsentDone', cmp: 'Didomi', isCosmetic: false }, sender);
  await settle();
  assert.equal(session['consent:7'].outcome, 'rejected');
  assert.equal(local.consents.total, 1);
  assert.equal(Object.values(local.consents.months)[0], 1);
  assert.deepEqual(local.achievements.unlocked['banners:1'] > 0, true, 'first badge level');
  handleConsentMessage({ type: 'autoconsentDone', cmp: 'Didomi', isCosmetic: true }, sender);
  await settle();
  assert.equal(session['consent:7'].outcome, 'rejected', 'a hidden result does not replace a rejection');
});

test('does not count banners rejected in incognito', async () => {
  const incognito = { tab: { id: 9, incognito: true }, frameId: 0, url: 'https://example.org/' };
  handleConsentMessage({ type: 'optOutResult', cmp: 'Didomi', result: true }, incognito);
  await settle();
  assert.equal(session['consent:9'].outcome, 'rejected', 'the popup still says so');
  assert.equal(local.consents.total, 1, 'not counted');
});

test('the copied library is MPL-2.0 code, changed in one marked line', () => {
  assert.match(readFileSync('src/vendor/autoconsent/LICENSE', 'utf8'), /^Mozilla Public License Version 2\.0/);
  assert.match(readFileSync('src/vendor/autoconsent/README.md', 'utf8'), /Unmodified, except one line in `content.js`/);
  const content = readFileSync('src/vendor/autoconsent/content.js', 'utf8');
  assert.equal(content.split('// Tracewall').length, 2, 'exactly one marked change');
  assert.match(content, /try \{ await chrome\.runtime\.sendMessage\(msg\); \} catch \{\} \/\/ Tracewall/); // also catches the synchronous throw
});
