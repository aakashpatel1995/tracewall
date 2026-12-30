// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';

// A small stand-in for chrome.storage and chrome.action.
const store = {};
globalThis.chrome = {
  storage: { local: {
    get: async (key) => (key === null ? { ...store } : typeof key === 'string' ? { [key]: store[key] } : Object.fromEntries(key.map((k) => [k, store[k]]))),
    set: async (o) => Object.assign(store, o),
  } },
  action: { setBadgeBackgroundColor: async () => {}, setBadgeTextColor: async () => {} },
  runtime: { getURL: (p) => p },
};
globalThis.fetch = async () => ({ json: async () => ({}) });
const { countWin, handleWinMessage } = await import('../src/wins.js');

test('wins: counted per kind, repeats from one tab within the gap are ignored', async () => {
  assert.equal(await countWin('youtube', 1, 1_000), true);
  assert.equal(await countWin('youtube', 1, 5_000), false); // same tab, too soon
  assert.equal(await countWin('youtube', 2, 5_000), true); // another tab
  assert.equal(await countWin('youtube', 1, 30_000), true);
  assert.equal(await countWin('scams', 1, 30_000), true);
  assert.equal(await countWin('nonsense', 1, 30_000), false);
  assert.deepEqual(store.wins, { youtube: 3, scams: 1 });
});

test('wins: a page can only report the win of its own site', async () => {
  const before = store.wins.twitch ?? 0;
  assert.equal(handleWinMessage({ type: 'win', kind: 'twitch' }, { tab: { id: 9 }, url: 'https://evil.example/' }), true);
  assert.equal(handleWinMessage({ type: 'win', kind: 'twitch' }, { tab: { id: 9 }, url: 'https://www.twitch.tv/somebody' }), true);
  await new Promise((r) => setTimeout(r, 10));
  assert.equal(store.wins.twitch, before + 1);
  assert.equal(handleWinMessage({ type: 'other' }, { tab: { id: 9 }, url: 'https://www.twitch.tv/' }), false);
});
