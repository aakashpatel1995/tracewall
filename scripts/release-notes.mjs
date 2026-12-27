// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Prints the GitHub release notes for a version: its CHANGELOG.md entry plus
// install links. Used by .github/workflows/release.yml.
//
//   node scripts/release-notes.mjs 1.3.0

import { readFileSync } from 'node:fs';

export const STORE = 'https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo';

export function changelogEntry(changelog, version) {
  const lines = changelog.split('\n');
  const start = lines.findIndex((line) => line.startsWith(`## ${version} `) || line === `## ${version}`);
  if (start === -1) return '';
  const rest = lines.slice(start + 1);
  const end = rest.findIndex((line) => line.startsWith('## '));
  return (end === -1 ? rest : rest.slice(0, end)).join('\n').trim();
}

export function releaseNotes(changelog, version) {
  const entry = changelogEntry(changelog, version) || 'See CHANGELOG.md.';
  return `## What's new\n\n${entry}\n\n## Install\n\n` +
    `- **Chrome and other Chromium browsers:** [Chrome Web Store](${STORE}). ` +
    'New versions appear there after Google\'s review, usually within a few days; this is normal.\n' +
    '- **Firefox:** from Firefox Add-ons once it is listed there. `tracewall-firefox-' + version + '.zip` below is the same build, for the store upload.\n' +
    `- **From source:** download \`tracewall-${version}.zip\` below, unzip it, and use **Load unpacked** in \`chrome://extensions\`.\n\n` +
    '[Full changelog](https://github.com/aakashpatel1995/tracewall/blob/main/CHANGELOG.md) · ' +
    '[FAQ](https://github.com/aakashpatel1995/tracewall/blob/main/FAQ.md) · ' +
    '[Privacy](https://github.com/aakashpatel1995/tracewall/blob/main/PRIVACY.md)\n';
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const version = process.argv[2];
  if (!version) { console.error('Usage: node scripts/release-notes.mjs <version>'); process.exit(1); }
  process.stdout.write(releaseNotes(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'), version));
}
