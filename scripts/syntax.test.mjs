// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Every script the extension ships must parse. One syntax error in a module the
// service worker imports stops the whole background script, while the filter
// rules keep blocking, so it is easy to miss by hand.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const src = fileURLToPath(new URL('../src/', import.meta.url));
const files = readdirSync(src, { recursive: true }).filter((f) => f.endsWith('.js')).map((f) => path.join(src, f));

test('every extension script parses', () => {
  assert.ok(files.length > 20);
  for (const file of files) {
    try {
      execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
    } catch (e) {
      assert.fail(`${path.relative(src, file)}: ${e.stderr}`);
    }
  }
});
