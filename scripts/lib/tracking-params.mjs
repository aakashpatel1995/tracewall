// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Query parameters that exist only to track a click across sites. They are
// removed from page URLs; the page itself loads the same without them.
// Add new ones here, then run: npm run build
export const TRACKING_PARAMS = [
  // Google Analytics / Ads
  'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id',
  'gclid', 'gclsrc', 'dclid', 'gbraid', 'wbraid', 'srsltid',
  // Meta, Instagram
  'fbclid', 'igshid',
  // Microsoft, X, TikTok, Yandex, LinkedIn
  'msclkid', 'twclid', 'ttclid', 'yclid', 'li_fat_id',
  // Email and marketing platforms
  'mc_eid', 'mkt_tok', 'vero_id', 'oly_anon_id', 'oly_enc_id',
  '_hsenc', '_hsmi', '__hsfp', '__hssc', '__hstc', 'hsCtaTracking',
  '_openstat', 's_cid',
];
