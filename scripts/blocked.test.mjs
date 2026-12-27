import { test } from 'node:test';
import assert from 'node:assert/strict';
import { wasBlocked } from '../src/blocked.js';

const req = (o) => ({ type: 'script', ...o });

test('Chrome: only ERR_BLOCKED_BY_CLIENT counts', () => {
  assert.equal(wasBlocked(req({ error: 'net::ERR_BLOCKED_BY_CLIENT' })), true);
  assert.equal(wasBlocked(req({ error: 'net::ERR_ABORTED' })), false);
  assert.equal(wasBlocked(req({ error: 'net::ERR_NAME_NOT_RESOLVED' })), false);
});

test('Firefox: a third-party abort counts', () => {
  assert.equal(wasBlocked(req({ error: 'NS_ERROR_ABORT', thirdParty: true })), true);
});

test("Firefox: the site's own cancelled requests don't count", () => {
  assert.equal(wasBlocked(req({ error: 'NS_ERROR_ABORT', thirdParty: false })), false);
  assert.equal(wasBlocked(req({ error: 'NS_ERROR_ABORT' })), false);
});

test("Firefox: aborts while leaving the page or for the page itself don't count", () => {
  assert.equal(wasBlocked(req({ error: 'NS_ERROR_ABORT', thirdParty: true }), true), false);
  assert.equal(wasBlocked({ type: 'main_frame', error: 'NS_ERROR_ABORT', thirdParty: true }), false);
});

test('Firefox: other errors never count', () => {
  assert.equal(wasBlocked(req({ error: 'NS_ERROR_UNKNOWN_HOST', thirdParty: true })), false);
});
