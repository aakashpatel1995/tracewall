// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import assert from 'node:assert/strict';
import { test } from 'node:test';
import { goodbyeUrl, siteLang } from '../src/pages-links.js';

test('site language from the browser language', () => {
  assert.equal(siteLang('en-US'), '');
  assert.equal(siteLang('de'), 'de');
  assert.equal(siteLang('pt-BR'), 'pt-br');
  assert.equal(siteLang('pt-PT'), 'pt-br');
  assert.equal(siteLang('zh-CN'), 'zh-cn');
  assert.equal(siteLang('zh-TW'), '');
  assert.equal(siteLang('fr_CA'), 'fr');
  assert.equal(siteLang('nl'), '');
  assert.equal(siteLang(undefined), '');
});

test('the goodbye page carries only the language', () => {
  assert.equal(goodbyeUrl('en-GB'), 'https://tracewall.azee.ca/bye/');
  assert.equal(goodbyeUrl('ja'), 'https://tracewall.azee.ca/ja/bye/');
});
