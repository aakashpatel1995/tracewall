// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Copies DuckDuckGo's Autoconsent (MPL-2.0) into src/vendor/autoconsent/ and its
// cookie-banner rules into rules/autoconsent.json. Autoconsent clicks "Reject all"
// on cookie consent banners; see src/consent.js for how Tracewall drives it.
//
//   npm run update-autoconsent             latest version
//   npm run update-autoconsent -- 19.6.0   a given version
//
// The files are copied unchanged, so they stay under the MPL-2.0 (see the LICENSE
// copied next to them); the rest of Tracewall stays GPL-3.0-or-later.

import { execFileSync } from 'node:child_process';
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const version = process.argv[2] ?? 'latest';
const root = new URL('../', import.meta.url).pathname;
const work = mkdtempSync(join(tmpdir(), 'autoconsent-'));
try {
  const tarball = execFileSync('npm', ['pack', `@duckduckgo/autoconsent@${version}`, '--silent'], { cwd: work, encoding: 'utf8' }).trim();
  execFileSync('tar', ['xzf', tarball], { cwd: work });
  const pkg = join(work, 'package');
  const meta = JSON.parse(readFileSync(join(pkg, 'package.json'), 'utf8'));
  if (meta.license !== 'MPL-2.0') throw new Error(`Unexpected license ${meta.license}`);

  const vendor = join(root, 'src/vendor/autoconsent');
  rmSync(vendor, { recursive: true, force: true });
  mkdirSync(vendor, { recursive: true });
  // The in-page script, with one change: a message sent after Tracewall was
  // reloaded or updated, from a page opened before, fails with "Extension
  // context invalidated". That page's script is orphaned and has nothing left
  // to do, so the error is dropped instead of filling chrome://extensions.
  // sendMessage then throws at once rather than returning a rejected promise,
  // so it needs try/catch; .catch() alone missed it (1.2.0).
  const content = readFileSync(join(pkg, 'dist/addon-mv3/content.bundle.js'), 'utf8');
  const SEND = 'await chrome.runtime.sendMessage(msg);';
  if (content.split(SEND).length !== 2) throw new Error(`content.bundle.js changed: expected one "${SEND}"`);
  writeFileSync(join(vendor, 'content.js'), content.replace(SEND, 'try { await chrome.runtime.sendMessage(msg); } catch {} // Tracewall: see scripts/update-autoconsent.mjs'));
  copyFileSync(join(pkg, 'dist/autoconsent.esm.js'), join(vendor, 'autoconsent.esm.js')); // rule filtering and page snippets
  copyFileSync(join(pkg, 'LICENSE'), join(vendor, 'LICENSE'));
  writeFileSync(
    join(vendor, 'README.md'),
    `# Autoconsent ${meta.version}\n\nFiles from [@duckduckgo/autoconsent](https://github.com/duckduckgo/autoconsent) ${meta.version},\n© DuckDuckGo, Inc., under the Mozilla Public License 2.0 (\`LICENSE\` in this folder).\nUnmodified, except one line in \`content.js\`: a message to the extension that fails because\nTracewall was reloaded or updated is ignored (marked \`// Tracewall\`).\nUpdated with \`npm run update-autoconsent\`.\n`,
  );
  copyFileSync(join(pkg, 'rules/compact-rules.json'), join(root, 'rules/autoconsent.json'));
  console.log(`Autoconsent ${meta.version} copied.`);
} finally {
  rmSync(work, { recursive: true, force: true });
}
