import test from 'node:test';
import assert from 'node:assert/strict';
import { listingPayload, amoLocale, captionsPayload } from './amo-listing-sync.mjs';
import { LANGS } from './firefox-listing.mjs';

test('the Firefox listing update covers every language, within Firefox Add-ons limits', () => {
  const p = listingPayload();
  assert.equal(Object.keys(p.description).length, LANGS.length);
  for (const lang of LANGS) {
    const l = amoLocale(lang);
    assert.ok(p.name[l] && p.name[l].length <= 50, `${l} name`);
    assert.ok(p.summary[l] && p.summary[l].length <= 250, `${l} summary`);
    assert.ok(p.description[l].length > 1000, `${l} description`);
  }
  assert.ok(p.description['en-US'] && p.description['pt-BR'] && p.description['zh-CN']);
});

test('every Firefox screenshot has a caption in every language', () => {
  for (const caption of captionsPayload()) {
    assert.equal(Object.keys(caption).length, LANGS.length);
    for (const text of Object.values(caption)) assert.ok(text && text.length <= 280);
  }
});
