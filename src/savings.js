// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Estimated data saved by blocking. A blocked request is never sent, so its
// real size is unknown; instead each one counts as a typical size for its
// type (webRequest's details.type). The figures are deliberately conservative
// so Tracewall under-claims rather than over-claims. They are based on the
// HTTP Archive Web Almanac 2025, Page Weight chapter
// (https://almanac.httparchive.org/en/2025/page-weight): a median page loads
// about 700 KB of JavaScript in 23 requests and 80 KB of CSS in 8, and the
// median image file is 8 KB. Ad and analytics scripts are usually larger than
// the median script; they are still counted at 15 KB.
//
// Blocking an ad frame also prevents everything that frame would have loaded;
// none of that is counted, which is another reason the total is an estimate
// on the low side.

import { num } from './i18n.js';

const KB = 1024;

export const TYPICAL_BYTES = {
  script: 15 * KB,
  sub_frame: 20 * KB,
  stylesheet: 10 * KB,
  font: 20 * KB,
  image: 8 * KB,
  media: 50 * KB,
  object: 20 * KB,
  xmlhttprequest: 1 * KB,
  ping: 0.5 * KB,
  csp_report: 0.5 * KB,
  websocket: 1 * KB,
  other: 2 * KB,
};

/** Typical size of one blocked request of this type, in bytes. */
export function estimateBytes(type) {
  return TYPICAL_BYTES[type] ?? TYPICAL_BYTES.other;
}

// Numbers follow the UI language ("1,5 MB" in German); no thousands
// separator, as before.
const whole = (n) => num(n, { useGrouping: false, maximumFractionDigits: 0 });
const oneDecimal = (n) => num(n, { useGrouping: false, minimumFractionDigits: 1, maximumFractionDigits: 1 });

/** "840 KB", "12.4 MB", "1.3 GB". */
export function formatBytes(bytes) {
  if (bytes < 1000 * KB) return `${whole(Math.round(bytes / KB) || (bytes > 0 ? 1 : 0))} KB`;
  if (bytes < 1000 * KB * KB) return `${oneDecimal(bytes / KB / KB)} MB`;
  return `${oneDecimal(bytes / KB / KB / KB)} GB`;
}

/**
 * A duration in the UI language: "45 sec", "38 min", "2.5 hr" (short) or
 * "38 minutes" (long). Used for time saved on cookie banners.
 */
export function formatDuration(seconds, unitDisplay = 'short') {
  const [value, unit] =
    seconds < 60 ? [Math.round(seconds), 'second'] : seconds < 3600 ? [Math.round(seconds / 60), 'minute'] : [seconds / 3600, 'hour'];
  return num(value, { style: 'unit', unit, unitDisplay, maximumFractionDigits: 1 });
}
