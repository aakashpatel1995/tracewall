// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PAUSE_MINUTES, isPaused, minutesLeft, pauseEnd } from '../src/pause.js';

test('a pause lasts 10 minutes', () => {
  assert.equal(PAUSE_MINUTES, 10);
  assert.equal(pauseEnd(1000), 1000 + 600_000);
});

test('paused only until the end time', () => {
  assert.equal(isPaused(undefined, 0), false);
  assert.equal(isPaused(5000, 4999), true);
  assert.equal(isPaused(5000, 5000), false);
});

test('minutes left round up, and are 0 once over', () => {
  assert.equal(minutesLeft(600_000, 0), 10);
  assert.equal(minutesLeft(600_000, 599_999), 1);
  assert.equal(minutesLeft(600_000, 60_001), 9);
  assert.equal(minutesLeft(600_000, 600_000), 0);
});

test('page scripts stay out of robot-check frames', () => {
  const background = readFileSync(new URL('../src/background.js', import.meta.url), 'utf8');
  for (const pattern of ['*://challenges.cloudflare.com/*', '*://*.hcaptcha.com/*', '*://www.google.com/recaptcha/*']) {
    assert.ok(background.includes(`'${pattern}'`), pattern);
  }
  assert.match(background, /\.\.\.HUMAN_CHECK_FRAMES,/);
});

test('the alarms permission is declared for the resume', () => {
  const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
  assert.ok(manifest.permissions.includes('alarms'));
});
