// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Chrome Web Store API v2, for the automatic filter-list releases
// (.github/workflows/filter-release.yml). See docs/auto-releases.md for setup.
//
//   node scripts/cws.mjs status                 prints the item's status as JSON
//   node scripts/cws.mjs can-release <version>  exit 0 if <version> is live and nothing is in review
//   node scripts/cws.mjs upload <file.zip>      uploads a new package
//   node scripts/cws.mjs publish                submits it for review (CWS_PUBLISH_TYPE=STAGED_PUBLISH
//                                               to wait for a manual click on Publish after approval)
//
// Needs CWS_CLIENT_ID, CWS_CLIENT_SECRET, CWS_REFRESH_TOKEN, CWS_PUBLISHER_ID, CWS_EXTENSION_ID.

import { readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const API = 'https://chromewebstore.googleapis.com';

/**
 * Why a release of `version`'s successor should wait, or null if it can go.
 * status is the fetchStatus response.
 */
export function releaseBlocker(status, version) {
  if (status.takenDown) return 'the item is taken down';
  const submitted = status.submittedItemRevisionStatus;
  if (submitted && ['PENDING_REVIEW', 'STAGED'].includes(submitted.state)) {
    const v = submitted.distributionChannels?.[0]?.crxVersion ?? '?';
    return `version ${v} is ${submitted.state === 'STAGED' ? 'approved and waiting to be published' : 'in review'}`;
  }
  const live = status.publishedItemRevisionStatus?.distributionChannels?.[0]?.crxVersion;
  if (live !== version) return `the store has ${live ?? 'nothing'} live, but main is at ${version}`;
  return null;
}

function env(name) {
  const value = process.env[name];
  if (!value) throw new Error(`${name} is not set`);
  return value;
}

async function accessToken() {
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: env('CWS_CLIENT_ID'),
      client_secret: env('CWS_CLIENT_SECRET'),
      refresh_token: env('CWS_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
  });
  const json = await response.json();
  if (!json.access_token) throw new Error(`Could not get an access token: ${JSON.stringify(json)}`);
  return json.access_token;
}

async function call(token, method, path, body, contentType) {
  const headers = { Authorization: `Bearer ${token}`, ...(contentType && { 'Content-Type': contentType }) };
  const response = await fetch(`${API}${path}`, { method, headers, body });
  const text = await response.text();
  const json = text ? JSON.parse(text) : {};
  if (!response.ok) throw new Error(`${method} ${path}: ${response.status} ${text}`);
  return json;
}

const item = () => `publishers/${env('CWS_PUBLISHER_ID')}/items/${env('CWS_EXTENSION_ID')}`;
const status = (token) => call(token, 'GET', `/v2/${item()}:fetchStatus`);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function main([command, arg]) {
  const token = await accessToken();
  if (command === 'status') {
    console.log(JSON.stringify(await status(token), null, 2));
  } else if (command === 'can-release') {
    const blocker = releaseBlocker(await status(token), arg);
    if (blocker) {
      console.log(`Not releasing: ${blocker}.`);
      process.exit(3);
    }
    console.log(`Version ${arg} is live and nothing is in review.`);
  } else if (command === 'upload') {
    let result = await call(token, 'POST', `/upload/v2/${item()}:upload`, await readFile(arg), 'application/zip');
    // A large upload finishes in the background.
    for (let i = 0; /IN_PROGRESS/.test(result.uploadState ?? '') && i < 30; i++) {
      await sleep(10_000);
      result = { uploadState: (await status(token)).lastAsyncUploadState };
    }
    if (result.uploadState !== 'SUCCEEDED') throw new Error(`Upload failed: ${JSON.stringify(result)}`);
    console.log(`Uploaded ${result.crxVersion ?? arg}.`);
  } else if (command === 'publish') {
    const publishType = process.env.CWS_PUBLISH_TYPE || 'DEFAULT_PUBLISH';
    const result = await call(token, 'POST', `/v2/${item()}:publish`, JSON.stringify({ publishType }), 'application/json');
    console.log(`Submitted (${publishType}): ${result.state}`);
    for (const w of result.warningInfo?.warnings ?? []) console.log(`Warning: ${w.reason}: ${w.description}`);
  } else {
    throw new Error('Usage: node scripts/cws.mjs status | can-release <version> | upload <zip> | publish');
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message);
    process.exit(1);
  });
}
