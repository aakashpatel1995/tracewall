// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Where the companies behind blocked trackers are based: the tracker map on
// the history page and in the recap. A company counts in the country of its
// head office. Country names come from the browser (Intl.DisplayNames), so they
// are in the user's language.

import { uiLocale } from './i18n.js';

// The dot grid of data/world-dots.json (built by scripts/build-world-dots.mjs):
// columns run east from `west`, rows south from `north`, `step` degrees apart.
// Antarctica is left out.
export const GRID = { west: -180, north: 80, step: 2.5, cols: 144, rows: 54 };

// Head office of each company in data/trackers.json (ISO 3166 country code).
export const COMPANY_COUNTRY = {
  Google: 'US', Meta: 'US', Amazon: 'US', Microsoft: 'US', 'LinkedIn (Microsoft)': 'US', Adobe: 'US', Oracle: 'US',
  'X (Twitter)': 'US', 'TikTok (ByteDance)': 'CN', Snap: 'US', Pinterest: 'US', Reddit: 'US', Yahoo: 'US', Yandex: 'RU',
  Baidu: 'CN', Criteo: 'FR', Taboola: 'US', Outbrain: 'US', 'The Trade Desk': 'US', Magnite: 'US', PubMatic: 'US',
  OpenX: 'US', 'Index Exchange': 'CA', Quantcast: 'US', LiveRamp: 'US', LiveIntent: 'US', Lotame: 'US', 'Media.net': 'AE',
  Sovrn: 'US', Sharethrough: 'US', TripleLift: 'US', GumGum: 'US', Teads: 'US', 'Equativ (Smart AdServer)': 'FR',
  'Improve Digital': 'NL', MediaMath: 'US', ID5: 'GB', '33Across': 'US', 'Integral Ad Science': 'US', DoubleVerify: 'US',
  Yieldmo: 'US', BidSwitch: 'GB', Adform: 'DK', Ezoic: 'US', Mediavine: 'US', 'Raptive (AdThrive)': 'US', AppLovin: 'US',
  Unity: 'US', InMobi: 'IN', Awin: 'DE', 'CJ (Publicis)': 'US', Rakuten: 'JP', Comscore: 'US', Nielsen: 'US',
  Mixpanel: 'US', Amplitude: 'US', 'Segment (Twilio)': 'US', Heap: 'US', Chartbeat: 'US', 'Parse.ly': 'US',
  'New Relic': 'US', Optimizely: 'US', 'VWO (Wingify)': 'IN', Matomo: 'NZ', Plausible: 'EE', StatCounter: 'IE',
  Cloudflare: 'US', Branch: 'US', AppsFlyer: 'US', Adjust: 'DE', Hotjar: 'MT', FullStory: 'US', LogRocket: 'US',
  Mouseflow: 'DK', 'Crazy Egg': 'US', Smartlook: 'CZ', 'Lucky Orange': 'US', Contentsquare: 'FR', Inspectlet: 'US',
  HubSpot: 'US', Salesforce: 'US', 'Mailchimp (Intuit)': 'US', Klaviyo: 'US', Braze: 'US', ActiveCampaign: 'US',
  Disqus: 'US', ShareThis: 'US', AddToAny: 'US', OneTrust: 'US', 'Usercentrics (Cookiebot)': 'DE', Sourcepoint: 'US',
  TrustArc: 'US', Didomi: 'FR', Blockthrough: 'CA', Admiral: 'US', Sentry: 'US',
};

// Where to put each country's bubble: [longitude, latitude], near where the
// companies are (the US bubble sits in the middle of the country).
export const COUNTRY_POINT = {
  US: [-98, 39], CA: [-79.4, 43.7], GB: [-0.1, 51.5], IE: [-6.3, 53.3], FR: [2.3, 48.9], DE: [13.4, 52.5],
  NL: [4.9, 52.4], DK: [12.6, 55.7], CZ: [14.4, 50.1], EE: [24.7, 59.4], MT: [14.5, 35.9], RU: [37.6, 55.8],
  AE: [55.3, 25.2], IN: [77.6, 13], CN: [116.4, 39.9], JP: [139.7, 35.7], NZ: [174.8, -41.3],
};

let displayNames;
/** "United States", "Vereinigte Staaten", "米国"… */
export function countryName(code) {
  try {
    displayNames ??= new Intl.DisplayNames([uiLocale()], { type: 'region' });
    return displayNames.of(code) ?? code;
  } catch {
    return code;
  }
}

/**
 * Add up blocks by country. companies: [{ company, blocks }].
 * Returns { countries: [{ code, blocks, companies: [names] }] most first, total }
 * where total counts only blocks from companies with a known country.
 */
export function byCountry(companies) {
  const map = new Map();
  let total = 0;
  for (const { company, blocks } of companies) {
    const code = COMPANY_COUNTRY[company];
    if (!code || !blocks) continue;
    const entry = map.get(code) ?? { code, blocks: 0, companies: [] };
    entry.blocks += blocks;
    entry.companies.push(company);
    map.set(code, entry);
    total += blocks;
  }
  const countries = [...map.values()].sort((a, b) => b.blocks - a.blocks || a.code.localeCompare(b.code));
  return { countries, total };
}

let worldPromise;
/** data/world-dots.json, loaded once. */
export const loadWorld = () =>
  (worldPromise ??= fetch(chrome.runtime.getURL('data/world-dots.json')).then((r) => r.json()));

/**
 * Draw the map into the box x, y, w (height follows from the grid). Land is
 * dots; each country gets a bubble sized by its blocks, growing in as
 * progress goes 0 -> 1. Returns the height used.
 */
export function drawMap(ctx, world, countries, { x, y, w, progress = 1, size = 0.04, land = 'rgba(255,255,255,0.28)', bubble = '#ffffff', ring = 'rgba(255,255,255,0.35)' }) {
  const cell = w / world.cols;
  const h = cell * world.rows;
  const dot = Math.max(cell * 0.32, 0.8);
  ctx.save();
  ctx.fillStyle = land;
  ctx.beginPath();
  for (let i = 0; i < world.dots.length; i += 2) {
    const cx = x + (world.dots[i] + 0.5) * cell;
    const cy = y + (world.dots[i + 1] + 0.5) * cell;
    ctx.moveTo(cx + dot, cy);
    ctx.arc(cx, cy, dot, 0, Math.PI * 2);
  }
  ctx.fill();

  const most = Math.max(...countries.map((c) => c.blocks), 1);
  const biggest = w * size; // radius of the biggest bubble, as a share of the width
  // Biggest first, so small bubbles stay visible on top.
  for (const [i, c] of countries.entries()) {
    const point = COUNTRY_POINT[c.code];
    if (!point) continue;
    const grow = Math.min(Math.max(progress * 1.6 - i * 0.08, 0), 1);
    const r = Math.max(Math.sqrt(c.blocks / most) * biggest, cell * 0.9) * (1 - (1 - grow) ** 3);
    if (r <= 0) continue;
    const px = x + ((point[0] - world.west) / world.step) * cell;
    const py = y + ((world.north - point[1]) / world.step) * cell;
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = ring;
    ctx.beginPath();
    ctx.arc(px, py, r * 1.35, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = bubble;
    ctx.beginPath();
    ctx.arc(px, py, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  return h;
}
