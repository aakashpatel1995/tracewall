// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Pause for 10 minutes" in the popup: switch Tracewall off everywhere for a
// short while, for a sign-in or a robot check that will not go through, and
// switch it back on by itself.
//
//   chrome.storage.local "pausedUntil"  time (ms) Tracewall comes back on; absent when not paused
//
// While paused, "enabled" is false like the main switch, so every part of
// Tracewall stops the same way. A chrome.alarms alarm (kept across browser
// restarts) switches it back on; src/background.js also checks on start-up.
// Using the main switch by hand ends the pause.

export const PAUSE_MINUTES = 10;
export const RESUME_ALARM = 'tracewall-resume';

/** When a pause of `minutes` started at `now` ends. */
export function pauseEnd(now, minutes = PAUSE_MINUTES) {
  return now + minutes * 60_000;
}

/** Is a pause still running at `now`? */
export function isPaused(pausedUntil, now) {
  return Number.isFinite(pausedUntil) && pausedUntil > now;
}

/** Whole minutes left in the pause (at least 1 while it runs, 0 once over). */
export function minutesLeft(pausedUntil, now) {
  return isPaused(pausedUntil, now) ? Math.max(1, Math.ceil((pausedUntil - now) / 60_000)) : 0;
}
