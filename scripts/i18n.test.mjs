// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Checks the translations: every message the code asks for exists in English,
// and every other language uses only known keys with the same placeholders.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { loadMessages } from './lib/messages.mjs';

const root = new URL('../', import.meta.url);
const en = loadMessages('en');
const languages = readdirSync(new URL('_locales/', root)).filter((l) => l !== 'en');

function sourceFiles(dir) {
  return readdirSync(new URL(dir, root), { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? sourceFiles(`${dir}${e.name}/`) : /\.(js|html)$/.test(e.name) ? [`${dir}${e.name}`] : [],
  );
}

// "$1 of $2" -> "$1,$2"
const placeholders = (text) => [...new Set(text.match(/\$[1-9]/g) ?? [])].sort().join(',');
// key_few -> key_other, the English form a plural is checked against
const englishFor = (key) => en[key] ?? en[key.replace(/_(zero|one|two|few|many|other)$/, '_other')];

test('every message the code uses exists in English', () => {
  const missing = [];
  for (const file of sourceFiles('src/').filter((f) => f !== 'src/i18n.js')) { // i18n.js: only examples
    const text = readFileSync(new URL(file, root), 'utf8');
    const keys = [
      ...[...text.matchAll(/\bt\(\s*'([A-Za-z0-9_]+)'/g)].map((m) => m[1]),
      ...[...text.matchAll(/getMessage\(\s*'([A-Za-z0-9_]+)'/g)].map((m) => m[1]),
      ...[...text.matchAll(/data-i18n(?:-[a-z-]+)?="([A-Za-z0-9_]+)"/g)].map((m) => m[1]),
    ];
    for (const key of keys) if (!en[key]) missing.push(`${file}: ${key}`);
    for (const [, key] of text.matchAll(/\btp\(\s*'([A-Za-z0-9_]+)'/g)) {
      if (!en[`${key}_other`]) missing.push(`${file}: ${key}_other`);
    }
  }
  assert.deepEqual(missing, []);
});

for (const lang of languages) {
  test(`${lang}: known keys, same placeholders, every English message translated`, () => {
    const messages = loadMessages(lang);
    const problems = [];
    for (const [key, { message }] of Object.entries(messages)) {
      const source = englishFor(key);
      if (!source) problems.push(`unknown key ${key}`);
      else if (typeof message !== 'string' || !message.trim()) problems.push(`empty ${key}`);
      else if (placeholders(message) !== placeholders(source.message) && !/_(zero|one|two|few|many)$/.test(key)) {
        problems.push(`${key}: placeholders ${placeholders(message)} vs ${placeholders(source.message)}`);
      }
    }
    for (const key of Object.keys(en)) {
      if (key.endsWith('_one')) continue; // plural forms differ by language; _other is required
      if (!messages[key]) problems.push(`missing ${key}`);
    }
    assert.deepEqual(problems, []);
  });
}
