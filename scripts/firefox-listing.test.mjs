import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { firefoxListing, LANGS, CHANGES } from './firefox-listing.mjs';

test('every store language has its Firefox changes', () => {
  const stores = ['en', ...readdirSync(new URL('../store/locales/', import.meta.url)).map((f) => f.replace('.md', ''))];
  assert.deepEqual([...LANGS].sort(), stores.sort());
  assert.deepEqual(Object.keys(CHANGES).sort(), stores.sort());
});

test('Firefox texts never mention Chrome, and fit AMO limits', () => {
  for (const lang of LANGS) {
    const { name, summary, description } = firefoxListing(lang);
    assert.ok(name.startsWith('Tracewall'), lang);
    assert.ok(summary.length > 20 && summary.length <= 250, `${lang} summary`);
    assert.ok(!/Chrome/.test(summary + description), `${lang} mentions Chrome`);
    assert.ok(description.includes('Firefox'), `${lang} warning`);
    assert.ok(description.includes('WebRTC'), `${lang} switches`);
  }
});
