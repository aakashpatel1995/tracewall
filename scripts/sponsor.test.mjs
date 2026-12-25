// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Sponsor skipping (src/sponsor/segments.js): video IDs, the hash prefix that
// is all the database is told, and picking this video's segments.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash, webcrypto } from 'node:crypto';
import { videoIdFrom, hashPrefix, pickSegments, segmentAt, fetchSegments, API } from '../src/sponsor/segments.js';

globalThis.crypto ??= webcrypto; // Node 18 has no global crypto; Chrome does

const ID = 'dQw4w9WgXcQ';

test('video IDs from YouTube addresses only', () => {
  assert.equal(videoIdFrom(`https://www.youtube.com/watch?v=${ID}&t=10`), ID);
  assert.equal(videoIdFrom(`https://m.youtube.com/watch?v=${ID}`), ID);
  assert.equal(videoIdFrom(`https://www.youtube.com/shorts/${ID}`), ID);
  assert.equal(videoIdFrom(`https://www.youtube-nocookie.com/embed/${ID}?rel=0`), ID);
  assert.equal(videoIdFrom('https://www.youtube.com/'), null);
  assert.equal(videoIdFrom(`https://www.youtube.com/watch?v=short`), null);
  assert.equal(videoIdFrom(`https://evil-youtube.com/watch?v=${ID}`), null);
  assert.equal(videoIdFrom('not a url'), null);
});

test('only the first 5 hex characters of the SHA-256 leave the device', async () => {
  const prefix = await hashPrefix(ID);
  assert.equal(prefix, createHash('sha256').update(ID).digest('hex').slice(0, 5));
  assert.match(prefix, /^[0-9a-f]{5}$/);
});

const answer = [
  { videoID: 'other000000', segments: [{ segment: [0, 30], category: 'sponsor', actionType: 'skip', videoDuration: 100 }] },
  {
    videoID: ID,
    segments: [
      { segment: [60, 90], category: 'sponsor', actionType: 'skip', videoDuration: 212.1 },
      { segment: [85, 100], category: 'selfpromo', actionType: 'skip', videoDuration: 212 },
      { segment: [10, 10.4], category: 'sponsor', actionType: 'skip' }, // too short
      { segment: [120, 130], category: 'sponsor', actionType: 'mute' }, // not a skip
      { segment: [140, 150], category: 'intro', actionType: 'skip' }, // not asked for
      { segment: [150, 160], category: 'interaction', actionType: 'skip' },
    ],
  },
];

test("picks this video's skip segments, merging overlaps", () => {
  assert.deepEqual(pickSegments(answer, ID), [
    { start: 60, end: 100, category: 'sponsor' },
    { start: 150, end: 160, category: 'interaction' },
  ]);
  assert.deepEqual(pickSegments(answer, 'missing0000'), []);
  assert.deepEqual(pickSegments({ error: 1 }, ID), []);
});

test('segmentAt skips inside a segment, not at its very end, not when undone', () => {
  const segments = pickSegments(answer, ID);
  assert.equal(segmentAt(segments, 59.9), null);
  assert.equal(segmentAt(segments, 60)?.end, 100);
  assert.equal(segmentAt(segments, 99.7), null);
  assert.equal(segmentAt(segments, 70, new Set([60])), null);
});

test('fetchSegments sends only the prefix, without cookies or referrer', async () => {
  const calls = [];
  const fake = async (url, init) => {
    calls.push({ url, init });
    return { ok: true, status: 200, json: async () => answer };
  };
  const result = await fetchSegments(ID, fake);
  const url = new URL(calls[0].url);
  assert.equal(url.origin + url.pathname, API + (await hashPrefix(ID)));
  assert.ok(!calls[0].url.includes(ID));
  assert.deepEqual(JSON.parse(url.searchParams.get('categories')), ['sponsor', 'selfpromo', 'interaction']);
  assert.equal(calls[0].init.credentials, 'omit');
  assert.equal(calls[0].init.referrerPolicy, 'no-referrer');
  assert.equal(result.duration, 212.1);
  assert.equal(result.segments.length, 2);
});

test('fetchSegments: 404 means no segments, other errors throw', async () => {
  assert.deepEqual(await fetchSegments(ID, async () => ({ ok: false, status: 404 })), { segments: [], duration: 0 });
  await assert.rejects(fetchSegments(ID, async () => ({ ok: false, status: 500 })));
});
