import test from 'node:test';
import assert from 'node:assert/strict';
import { keysToClear } from '../src/history/clear.js';

const KEYS = ['stats', 'consents', 'popups', 'history:2027-01-01', 'summary:2026-12', 'fingerprints:2027-01-01',
  'achievements', 'wins', 'installedAt', 'enabled', 'allowlist', 'customSelectors', 'historyEnabled'];

test('Clear history deletes the history and keeps badges and settings', () => {
  assert.deepEqual(keysToClear(KEYS), ['stats', 'consents', 'popups', 'history:2027-01-01', 'summary:2026-12', 'fingerprints:2027-01-01']);
});

test('"Also reset badges and counts" deletes badges and win counts too, never settings', () => {
  const gone = keysToClear(KEYS, { resetBadges: true });
  assert.ok(gone.includes('achievements') && gone.includes('wins'));
  for (const k of ['installedAt', 'enabled', 'allowlist', 'customSelectors', 'historyEnabled']) assert.ok(!gone.includes(k), k);
});
