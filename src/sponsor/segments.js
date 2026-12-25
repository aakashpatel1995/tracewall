// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Sponsor skipping on YouTube, with segment data from the SponsorBlock
// community database (https://sponsor.ajay.app, CC BY-NC-SA 4.0).
//
// Privacy: the database is asked for "every video whose ID hashes to these
// first 5 characters" (SHA-256 of the video ID), so it never learns which
// video is being watched; the answer is filtered here. Off by default.

/** Segment kinds skipped: paid sponsors, self-promotion, "like and subscribe". */
export const CATEGORIES = ['sponsor', 'selfpromo', 'interaction'];
export const PREFIX_LENGTH = 5;
const MIN_LENGTH = 1; // seconds: shorter segments are not worth a jump

/** "dQw4w9WgXcQ" from a YouTube watch, Shorts, live or embed URL; null otherwise. */
export function videoIdFrom(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (!/(^|\.)(youtube\.com|youtube-nocookie\.com)$/.test(u.hostname)) return null;
  const id = u.pathname === '/watch' ? u.searchParams.get('v') : u.pathname.match(/^\/(?:shorts|live|embed)\/([^/?#]+)/)?.[1];
  return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
}

/** The first characters of the SHA-256 of the video ID, in hex. */
export async function hashPrefix(videoId, length = PREFIX_LENGTH) {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(videoId));
  return [...new Uint8Array(digest)]
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
    .slice(0, length);
}

/**
 * This video's skip segments from the database's answer for the prefix:
 * [{ start, end, category }], sorted, overlaps merged, too-short ones dropped.
 */
export function pickSegments(response, videoId, categories = CATEGORIES) {
  const video = Array.isArray(response) ? response.find((v) => v?.videoID === videoId) : null;
  const raw = (video?.segments ?? [])
    .filter((s) => (s.actionType ?? 'skip') === 'skip' && categories.includes(s.category) && Array.isArray(s.segment))
    .map((s) => ({ start: Number(s.segment[0]), end: Number(s.segment[1]), category: s.category }))
    .filter((s) => Number.isFinite(s.start) && Number.isFinite(s.end) && s.end - s.start >= MIN_LENGTH)
    .sort((a, b) => a.start - b.start);
  const merged = [];
  for (const s of raw) {
    const last = merged.at(-1);
    if (last && s.start <= last.end) last.end = Math.max(last.end, s.end);
    else merged.push({ ...s });
  }
  return merged;
}

/** The video's length as the database knows it (0 if unknown): used to skip only in the right video. */
export function videoDuration(response, videoId) {
  const video = Array.isArray(response) ? response.find((v) => v?.videoID === videoId) : null;
  return Math.max(0, ...(video?.segments ?? []).map((s) => Number(s.videoDuration) || 0));
}

export const API = 'https://sponsor.ajay.app/api/skipSegments/';

/**
 * Ask the database for the video's segments: { segments, duration }.
 * Only the hash prefix leaves the device; no cookies, no referrer.
 */
export async function fetchSegments(videoId, fetchImpl = fetch) {
  const prefix = await hashPrefix(videoId);
  const query = new URLSearchParams({ categories: JSON.stringify(CATEGORIES), actionTypes: JSON.stringify(['skip']) });
  const response = await fetchImpl(`${API}${prefix}?${query}`, { credentials: 'omit', referrerPolicy: 'no-referrer' });
  if (response.status === 404) return { segments: [], duration: 0 }; // nothing submitted for these videos
  if (!response.ok) throw new Error(`SponsorBlock answered ${response.status}`);
  const data = await response.json();
  return { segments: pickSegments(data, videoId), duration: videoDuration(data, videoId) };
}

/**
 * The segment to skip at playback time t, if any: t inside it, not near its
 * end, and not one the user chose to watch (ignored: Set of start times).
 */
export function segmentAt(segments, t, ignored = new Set()) {
  return segments.find((s) => t >= s.start && t < s.end - 0.5 && !ignored.has(s.start)) ?? null;
}
