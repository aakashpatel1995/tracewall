// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Background side of sponsor skipping (src/sponsor/): registers the YouTube
// script while the switch is on, fetches segments for it, and counts skips.
//
// Storage: sponsorSkip (bool, default false: the one feature that goes online),
// sponsorStats { count, seconds }, and in chrome.storage.session
// "sponsor:<videoId>" { at, segments, duration } as a one-hour cache.

import { fetchSegments } from './sponsor/segments.js';

export const SPONSOR_SCRIPT_ID = 'tracewall-sponsor';
export const SPONSOR_MATCHES = ['*://*.youtube.com/*', '*://*.youtube-nocookie.com/*'];
const CACHE_MS = 60 * 60 * 1000;

/** The content script to register, or null while the switch is off. */
export async function sponsorScript(common) {
  const { sponsorSkip = false } = await chrome.storage.local.get('sponsorSkip');
  if (!sponsorSkip) return null;
  return { ...common, id: SPONSOR_SCRIPT_ID, matches: SPONSOR_MATCHES, runAt: 'document_idle', js: ['src/sponsor/youtube.js'] };
}

const isYouTube = (url) => {
  try {
    return /(^|\.)(youtube\.com|youtube-nocookie\.com)$/.test(new URL(url).hostname);
  } catch {
    return false;
  }
};

async function segmentsFor(videoId) {
  const key = `sponsor:${videoId}`;
  const cached = (await chrome.storage.session.get(key))[key];
  if (cached && Date.now() - cached.at < CACHE_MS) return cached;
  const fresh = { at: Date.now(), ...(await fetchSegments(videoId)) };
  await chrome.storage.session.set({ [key]: fresh }).catch(() => {});
  return fresh;
}

/** Handle the sponsor messages; true if this one was ours (and the answer is async). */
export function handleSponsorMessage(message, sender, sendResponse, applyState) {
  if (message?.type === 'sponsorSkipChanged') {
    applyState()
      .then(() => sendResponse({ ok: true }))
      .catch((error) => sendResponse({ ok: false, error: String(error) }));
    return true;
  }
  if (message?.type === 'sponsorSegments' && sender.tab && isYouTube(sender.url)) {
    const id = String(message.videoId ?? '');
    chrome.storage.local
      .get('sponsorSkip')
      .then(({ sponsorSkip = false }) => {
        // Never go online unless the switch is on, whatever a page sends.
        if (!sponsorSkip || !/^[A-Za-z0-9_-]{11}$/.test(id)) return { ok: false };
        return segmentsFor(id).then(({ segments, duration }) => ({ ok: true, segments, duration }));
      })
      .then(sendResponse)
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
  if (message?.type === 'sponsorSkipped' && sender.tab && isYouTube(sender.url)) {
    const seconds = Number(message.seconds);
    if (!Number.isFinite(seconds) || Math.abs(seconds) > 6 * 3600) {
      sendResponse({ ok: false });
      return true;
    }
    chrome.storage.local
      .get('sponsorStats')
      .then(({ sponsorStats = { count: 0, seconds: 0 } }) =>
        chrome.storage.local.set({
          sponsorStats: {
            count: Math.max(0, sponsorStats.count + Math.sign(seconds)), // Undo takes one back
            seconds: Math.max(0, sponsorStats.seconds + seconds),
          },
        }),
      )
      .then(() => sendResponse({ ok: true }))
      .catch(() => sendResponse({ ok: false }));
    return true;
  }
  return false;
}
