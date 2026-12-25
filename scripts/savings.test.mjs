// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { estimateBytes, formatBytes, TYPICAL_BYTES } from '../src/savings.js';

test('every request type webRequest reports for blocks has an estimate', () => {
  for (const type of ['main_frame', 'sub_frame', 'stylesheet', 'script', 'image', 'font', 'object', 'xmlhttprequest', 'ping', 'csp_report', 'media', 'websocket', 'other']) {
    assert.ok(estimateBytes(type) > 0, type);
  }
  assert.equal(estimateBytes('something-new'), TYPICAL_BYTES.other);
});

test('estimates stay conservative', () => {
  // A median page loads ~700 KB of script in ~23 requests (Web Almanac 2025):
  // about 30 KB each. The estimate must stay below that.
  assert.ok(estimateBytes('script') < 30 * 1024);
  assert.ok(estimateBytes('image') <= 8 * 1024);
});

test('formatBytes', () => {
  assert.equal(formatBytes(0), '0 KB');
  assert.equal(formatBytes(300), '1 KB');
  assert.equal(formatBytes(15 * 1024), '15 KB');
  assert.equal(formatBytes(12.4 * 1024 * 1024), '12.4 MB');
  assert.equal(formatBytes(1.3 * 1024 ** 3), '1.3 GB');
});
