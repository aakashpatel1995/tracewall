// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { releaseBlocker } from './cws.mjs';

const live = (v) => ({ state: 'PUBLISHED', distributionChannels: [{ deployPercentage: 100, crxVersion: v }] });

test('a filter release goes ahead only when main is live and nothing is in review', () => {
  assert.equal(releaseBlocker({ publishedItemRevisionStatus: live('1.2.0') }, '1.2.0'), null);
  assert.match(releaseBlocker({ publishedItemRevisionStatus: live('1.0.0'), submittedItemRevisionStatus: { state: 'PENDING_REVIEW', distributionChannels: [{ crxVersion: '1.1.0' }] } }, '1.0.0'), /1\.1\.0 is in review/);
  assert.match(releaseBlocker({ publishedItemRevisionStatus: live('1.2.0'), submittedItemRevisionStatus: { state: 'STAGED', distributionChannels: [{ crxVersion: '1.2.1' }] } }, '1.2.0'), /waiting to be published/);
  // main has unreleased work (1.2.0) while the store has 1.1.0
  assert.match(releaseBlocker({ publishedItemRevisionStatus: live('1.1.0') }, '1.2.0'), /store has 1\.1\.0 live, but main is at 1\.2\.0/);
  assert.match(releaseBlocker({ takenDown: true }, '1.2.0'), /taken down/);
  // a rejected or cancelled submission does not block
  assert.equal(releaseBlocker({ publishedItemRevisionStatus: live('1.2.0'), submittedItemRevisionStatus: { state: 'REJECTED' } }, '1.2.0'), null);
});
