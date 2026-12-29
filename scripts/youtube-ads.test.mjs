// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// src/youtube/ads.js runs in the page: load it into a small fake window and
// check it removes the ad schedule from video data, and only from video data.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const code = readFileSync(new URL('../src/youtube/ads.js', import.meta.url), 'utf8');

function load() {
  class FakeResponse {
    constructor(body, init = {}) { this.body = body; this.status = init.status ?? 200; this.statusText = ''; this.headers = init.headers; }
    async text() { return this.body; }
    async json() { return JSON.parse(this.body); }
    clone() { return new FakeResponse(this.body, this); }
  }
  const calls = [];
  const window = { setInterval: () => 0, setTimeout: function setTimeout(fn, delay) { calls.push(delay); return 1; }, calls, document: { querySelector: () => null } };
  window.fetch = async function fetch(url) { return new FakeResponse(JSON.stringify(window.serve[url])); };
  window.serve = {};
  const ctx = vm.createContext({ window, JSON: { parse: JSON.parse, stringify: JSON.stringify }, Response: FakeResponse, setInterval: () => 0, document: window.document });
  ctx.globalThis = ctx;
  Object.assign(window, { JSON: ctx.JSON, Response: FakeResponse });
  vm.runInContext(code.replace(/\bwindow\b/g, 'globalThis.window'), ctx);
  return { ctx, window };
}

const video = () => ({ playabilityStatus: { status: 'OK' }, videoDetails: { videoId: 'x' }, adPlacements: [1], playerAds: [2], adSlots: [3], streamingData: {} });

test('JSON.parse drops the ad schedule from video data', () => {
  const { ctx } = load();
  const out = ctx.JSON.parse(JSON.stringify(video()));
  assert.equal(out.adPlacements, undefined);
  assert.equal(out.playerAds, undefined);
  assert.equal(out.adSlots, undefined);
  assert.deepEqual(out.videoDetails, { videoId: 'x' });
  assert.deepEqual(out.streamingData, {});
});

test('video data nested in a response is cleaned too', () => {
  const { ctx } = load();
  const out = ctx.JSON.parse(JSON.stringify([{ playerResponse: video() }, { response: { playerResponse: video() } }]));
  assert.equal(out[0].playerResponse.adPlacements, undefined);
  assert.equal(out[1].response.playerResponse.adSlots, undefined);
});

test('other JSON with the same field names is left alone', () => {
  const { ctx } = load();
  const out = ctx.JSON.parse('{"adPlacements":[1],"comments":[]}');
  assert.deepEqual(out.adPlacements, [1]);
});

test('the first video, set by the page, is cleaned', () => {
  const { window } = load();
  window.ytInitialPlayerResponse = video();
  assert.equal(window.ytInitialPlayerResponse.adPlacements, undefined);
  assert.deepEqual(window.ytInitialPlayerResponse.videoDetails, { videoId: 'x' });
});

test('the next video, fetched by the player, is cleaned', async () => {
  const { window } = load();
  window.serve['/youtubei/v1/player?key=1'] = video();
  const res = await window.fetch('/youtubei/v1/player?key=1');
  const data = JSON.parse(await res.text());
  assert.equal(data.playerAds, undefined);
  assert.equal(data.playabilityStatus.status, 'OK');
});

test('the replaced functions look like the originals', () => {
  const { ctx, window } = load();
  const src = vm.runInContext('Function.prototype.toString.call(JSON.parse)', ctx);
  assert.match(src, /\[native code\]|^parse\(/);
  assert.doesNotMatch(vm.runInContext('String(JSON.parse)', ctx), /prune/);
  assert.equal(vm.runInContext('Function.prototype.toString.toString()', ctx).includes('disguised'), false);
  assert.equal(window.fetch.name, 'fetch');
});

test("YouTube's 17-second wait timer fires at once; other timers are untouched", () => {
  const { window } = load();
  window.setTimeout(Math.max.bind(null), 17000); // a built-in callback, as the player uses
  window.setTimeout(() => {}, 17000); // the page's own code: left alone
  window.setTimeout(Math.max.bind(null), 5000);
  assert.deepEqual(window.calls, [17, 17000, 5000]);
  assert.equal(window.setTimeout.name, 'setTimeout');
});
