// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Starts a new version. Every change that reaches users gets its own number,
// and the number is the release date (see scripts/lib/calver.mjs):
//
//   npm run release -- "Fixed the thing" ["another change" ...]
//
//   today 28 Dec 2026     -> 2026.12.28
//   again the same day    -> 2026.12.28.1
//
// It updates the version in manifest.json and package.json (and the lock
// file) and adds an entry to CHANGELOG.md. Nothing is committed or published.

import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { nextVersion } from './lib/calver.mjs';

let notes = process.argv.slice(2);
// The old "patch | minor | major" word is no longer needed: drop it.
if (['patch', 'minor', 'major'].includes(notes[0])) notes = notes.slice(1);

const root = new URL('../', import.meta.url);
const read = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'));
const write = (file, data) => writeFileSync(new URL(file, root), JSON.stringify(data, null, 2) + '\n');

const manifest = read('manifest.json');
const next = nextVersion(manifest.version);

manifest.version = next;
write('manifest.json', manifest);
const pkg = read('package.json');
pkg.version = next;
write('package.json', pkg);
if (existsSync(new URL('package-lock.json', root))) {
  const lock = read('package-lock.json');
  lock.version = next;
  if (lock.packages?.['']) lock.packages[''].version = next;
  write('package-lock.json', lock);
}

// Local date, matching the version number.
const now = new Date();
const date = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((n) => String(n).padStart(2, '0')).join('-');
const lines = (notes.length ? notes : ['(describe what changed)']).map((note) => `- ${note}`).join('\n');
const changelogUrl = new URL('CHANGELOG.md', root);
const old = readFileSync(changelogUrl, 'utf8');
const marker = old.indexOf('\n## ');
const head = marker < 0 ? old.trimEnd() + '\n' : old.slice(0, marker + 1);
const rest = marker < 0 ? '' : old.slice(marker + 1);
writeFileSync(changelogUrl, `${head}\n## ${next} (${date})\n\n${lines}\n\n${rest}`.replace(/\n{3,}/g, '\n\n'));

console.log(`Version is now ${next}. Next steps:
  1. Check CHANGELOG.md, then commit on a branch and open a pull request.
  2. After it is merged:  git checkout main && git pull && git tag v${next} && git push origin v${next}
     The tag makes GitHub build the zip and publish it as a release.
  3. Upload that zip in the Chrome Web Store dashboard.`);
