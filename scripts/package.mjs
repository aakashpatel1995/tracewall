// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds the zips to upload to the stores. Only the files the extension needs
// at runtime go in. Run with: npm run package
//
//   dist/tracewall-<version>.zip          Chrome Web Store (also Edge and Opera)
//   dist/tracewall-firefox-<version>.zip  Firefox Add-ons (desktop and Android)
//
// The Firefox build is the same code with a Firefox manifest (see
// firefoxManifest below). Uses the system `zip` command.

import { execFileSync } from 'node:child_process';
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

export const FILES = ['manifest.json', 'LICENSE', '_locales', 'src', 'rules', 'data', 'icons'];
export const GECKO_ID = 'tracewall@aakashpatel1995.github.io';

/** The Chrome manifest, rewritten for Firefox. */
export function firefoxManifest(manifest) {
  const m = structuredClone(manifest);
  // Firefox runs MV3 background code as an event page, not a service worker.
  m.background = { scripts: [manifest.background.service_worker], type: manifest.background.type };
  delete m.minimum_chrome_version;
  m.browser_specific_settings = {
    gecko: {
      id: GECKO_ID,
      // 140 (Firefox ESR 140): the data_collection_permissions key below.
      strict_min_version: '140.0',
      // Nothing is collected. (Sponsor skipping sends a hash prefix to look up
      // segments, which is the feature itself, not data collection.)
      data_collection_permissions: { required: ['none'] },
    },
    // Firefox for Android: tested on Firefox 162 (Pixel 9 Pro emulator).
    gecko_android: { strict_min_version: '142.0' },
  };
  return m;
}

const zip = (cwd, out, files) =>
  execFileSync('zip', ['-r', '-q', out, ...files, '-x', '*.DS_Store', 'icons/logo.svg'], { cwd, stdio: 'inherit' });

if (import.meta.url === `file://${process.argv[1]}`) {
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
  const manifest = JSON.parse(readFileSync(path.join(root, 'manifest.json'), 'utf8'));
  const dist = path.join(root, 'dist');
  mkdirSync(dist, { recursive: true });

  const chromeZip = path.join(dist, `tracewall-${manifest.version}.zip`);
  rmSync(chromeZip, { force: true });
  zip(root, chromeZip, FILES);
  console.log(`wrote ${path.relative(root, chromeZip)}`);

  // Firefox: copy the files to dist/firefox/, swap the manifest, zip that.
  const ff = path.join(dist, 'firefox');
  rmSync(ff, { recursive: true, force: true });
  for (const f of FILES) cpSync(path.join(root, f), path.join(ff, f), { recursive: true });
  writeFileSync(path.join(ff, 'manifest.json'), JSON.stringify(firefoxManifest(manifest), null, 2) + '\n');
  const ffZip = path.join(dist, `tracewall-firefox-${manifest.version}.zip`);
  rmSync(ffZip, { force: true });
  zip(ff, ffZip, FILES);
  console.log(`wrote ${path.relative(root, ffZip)} (unpacked copy in dist/firefox/)`);
}
