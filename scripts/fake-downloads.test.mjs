// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

// Load the content script without a browser: it only defines its helpers.
const ctx = vm.createContext({ URL });
vm.runInContext(readFileSync(new URL('../src/fake-downloads.js', import.meta.url), 'utf8'), ctx);
const { LABEL, looksLikeButton, isCandidate } = ctx.tracewallFakeDownloads;

const link = (text, img) => ({
  innerText: text,
  textContent: text,
  title: '',
  getAttribute: () => null,
  querySelector: () => (img ? { getAttribute: (a) => img[a] ?? null } : null),
});

test('download and play labels, in several languages', () => {
  for (const t of ['Download', 'DOWNLOAD NOW', 'Free Download', 'Fast download (24.5 MB)', 'Start Download', '▶ Play', 'Watch now', 'Watch in HD', 'Stream now',
    'Télécharger', 'Jetzt herunterladen', 'Descargar ahora', 'Скачать', 'İndir', 'ダウンロード', '다운로드', '下载', 'डाउनलोड करें'.split(' ')[0]]) {
    assert.ok(LABEL.test(t), t);
  }
  for (const t of ['How to download videos from any site', 'Downloads folder settings', 'Play Store', 'Watch later', 'Display settings', 'Download speed test results for your area']) {
    assert.ok(!LABEL.test(t), t);
  }
});

test('image buttons by alt text or file name', () => {
  assert.ok(looksLikeButton(link('', { alt: 'Download' })));
  assert.ok(looksLikeButton(link('', { src: 'https://cdn.x/img/download-button.png' })));
  assert.ok(looksLikeButton(link('', { src: '/b/play_now.gif' })));
  assert.ok(!looksLikeButton(link('', { alt: 'Company logo', src: '/logo.png' })));
});

test('only links that leave the site, and not to file hosts or files', () => {
  assert.ok(isCandidate('https://track.adnet.example/c?id=1', 'freemovies.test'));
  assert.ok(!isCandidate('https://cdn.freemovies.test/get/123', 'freemovies.test'), 'same site');
  assert.ok(!isCandidate('https://mega.nz/file/abc', 'freemovies.test'), 'file host');
  assert.ok(!isCandidate('https://drive.google.com/file/d/1/view', 'freemovies.test'), 'file host');
  assert.ok(!isCandidate('https://mirror.example.org/pub/app-1.2.dmg', 'freemovies.test'), 'a file');
  assert.ok(!isCandidate('magnet:?xt=urn:btih:abc', 'freemovies.test'));
  assert.ok(!isCandidate('https://www.youtube.com/watch?v=x', 'news.test'));
});
