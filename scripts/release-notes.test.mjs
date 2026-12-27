import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { changelogEntry, releaseNotes } from './release-notes.mjs';

const log = '# Changelog\n\n## 1.3.0 (2026-12-26)\n\n- New thing\n- Fix\n\n## 1.2.0 (2026-12-25)\n\n- Old thing\n';

test('takes only the requested version', () => {
  assert.equal(changelogEntry(log, '1.3.0'), '- New thing\n- Fix');
  assert.equal(changelogEntry(log, '1.2.0'), '- Old thing');
  assert.equal(changelogEntry(log, '1.1.0'), '');
});

test('notes include the entry, the store link and the zip name', () => {
  const notes = releaseNotes(log, '1.3.0');
  assert.match(notes, /- New thing/);
  assert.doesNotMatch(notes, /Old thing/);
  assert.match(notes, /chromewebstore\.google\.com/);
  assert.match(notes, /tracewall-1\.3\.0\.zip/);
});

test('the current version has a changelog entry', () => {
  const version = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8')).version;
  assert.notEqual(changelogEntry(readFileSync(new URL('../CHANGELOG.md', import.meta.url), 'utf8'), version), '');
});
