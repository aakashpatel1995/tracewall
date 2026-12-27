import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { firefoxManifest, GECKO_ID } from './package.mjs';

const chrome = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
const ff = firefoxManifest(chrome);

test('Firefox runs the same background module as an event page', () => {
  assert.deepEqual(ff.background, { scripts: [chrome.background.service_worker], type: 'module' });
  assert.equal(ff.background.service_worker, undefined);
});

test('Firefox manifest has an add-on ID and declares no data collection', () => {
  assert.equal(ff.browser_specific_settings.gecko.id, GECKO_ID);
  assert.deepEqual(ff.browser_specific_settings.gecko.data_collection_permissions, { required: ['none'] });
  assert.equal(ff.minimum_chrome_version, undefined);
});

test('everything else is unchanged, and the Chrome manifest is not modified', () => {
  for (const key of ['name', 'version', 'permissions', 'optional_permissions', 'host_permissions', 'declarative_net_request', 'action']) {
    assert.deepEqual(ff[key], chrome[key], key);
  }
  assert.ok(chrome.background.service_worker);
  assert.equal(chrome.browser_specific_settings, undefined);
});
