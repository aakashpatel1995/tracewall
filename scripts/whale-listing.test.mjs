import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { whaleListing, SHOTS } from './whale-listing.mjs';

test('the Whale listing names Whale, not Chrome, and its screenshots exist', () => {
  for (const lang of ['ko', 'en']) {
    const { name, summary, description } = whaleListing(lang);
    assert.ok(name && summary && description.length > 1000);
    assert.ok(!description.includes('Chrome'), `${lang} description still says Chrome`);
  }
  for (const s of SHOTS) assert.ok(existsSync(new URL(`../store/gallery/locales/ko/${s}.png`, import.meta.url)), s);
});
