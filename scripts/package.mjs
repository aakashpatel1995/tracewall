// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds the zip to upload to the Chrome Web Store: dist/tracewall-<version>.zip
// Only the files the extension needs at runtime go in. Run with: npm run package
// Uses the system `zip` command (macOS and Linux have it built in).

import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const { version } = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
const out = path.join('dist', `tracewall-${version}.zip`);

mkdirSync(path.join(root, 'dist'), { recursive: true });
rmSync(path.join(root, out), { force: true });
execFileSync(
  'zip',
  ['-r', '-q', out, 'manifest.json', 'LICENSE', '_locales', 'src', 'rules', 'data', 'icons', '-x', '*.DS_Store', 'icons/logo.svg'],
  { cwd: root, stdio: 'inherit' },
);
console.log(`wrote ${out}`);
