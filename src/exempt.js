// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Shared helpers for page-level exemptions. A page is identified by its
// address without the query string or fragment: "https://example.com/article".

/** Normalise a URL to the form stored in "exemptPages". Returns null if it cannot be exempted. */
export function pageKey(url) {
  let u;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
  const key = `${u.protocol}//${u.hostname}${u.pathname}`;
  // These characters are operators in declarativeNetRequest's urlFilter syntax.
  return /[*^|]/.test(key) ? null : key;
}
