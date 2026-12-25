// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Fingerprinting reports from src/fingerprint/detect.js (via src/content.js):
// checked, kept per tab for the popup, and recorded in the history.
//
//   chrome.storage.session "fp:<tabId>"              { site, scripts: { host: [techniques] } }
//   chrome.storage.local   "fingerprints:<YYYY-MM-DD>" [{ t, site, host, tech: [...] }], newest first
//                          "fingerprintWatch"          false when the user switched spotting off
//                          "fingerprintBlocked"        [hosts] blocked, by the user or automatically
//                          "fingerprintAuto"           { host: time } the ones blocked automatically
//                          "fingerprintAllowed"        [hosts] unblocked by the user: never blocked automatically again
//                          "fingerprintAutoBlock"      false when the user switched automatic blocking off
//
// Spotting is on by default. A blocked host is blocked on every site, by a
// dynamic rule built in src/background.js. With automatic blocking (on by
// default) a script of a known tracking company or fingerprinting vendor is
// blocked as soon as it is caught (autoBlockable). Never automatically: the
// site's own code, scripts that protect sign-in or payment (SAFE) and shared
// hosting (SHARED); those keep the popup's Block button.

import { dateKey } from './achievements.js';
import { baseDomain } from './history/follow.js';
import { loadTrackers, lookupTracker } from './trackers.js';

export const TECHNIQUES = ['audio', 'canvas', 'device', 'fonts', 'webgl'];
export const FP_PREFIX = 'fingerprints:';
const tabKey = (tabId) => `fp:${tabId}`;
const HOST_RE = /^(?=.{1,253}$)[a-z0-9-]+(\.[a-z0-9-]+)*$/;

/** A report as sent by the page, cleaned; null if it is not well formed. */
export function cleanReport(message) {
  const host = typeof message?.host === 'string' ? message.host.toLowerCase() : '';
  if (!HOST_RE.test(host) || !Array.isArray(message.techniques)) return null;
  const techniques = TECHNIQUES.filter((t) => message.techniques.includes(t));
  return techniques.length ? { host, techniques } : null;
}

const hostOf = (url) => {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
};

/** Is host part of the site itself (its own domain or a subdomain)? */
export const sameSite = (host, site) => baseDomain(host) === baseDomain(site);

// Fingerprinting that is part of something people need: maps, video, sign-in,
// payment, fraud and bot checks. Blocking these on every site would break
// logins and checkouts, so they are never blocked automatically.
export const SAFE = new Set([
  'google.com', 'gstatic.com', 'googleapis.com', 'recaptcha.net', 'youtube.com', 'ytimg.com', 'vimeo.com',
  'hcaptcha.com', 'cloudflare.com', 'awswaf.com', 'arkoselabs.com', 'funcaptcha.com', 'perimeterx.net', 'px-cdn.net',
  'px-cloud.net', 'datadome.co', 'captcha-delivery.com', 'forter.com', 'riskified.com', 'sift.com', 'siftscience.com',
  'signifyd.com', 'stripe.com', 'stripe.network', 'paypal.com', 'paypalobjects.com', 'braintreegateway.com',
  'braintree-api.com', 'adyen.com', 'checkout.com', 'klarna.com', 'klarnacdn.net', 'squareup.com', 'shopify.com',
  'cardinalcommerce.com', 'visa.com', 'mastercard.com', 'amazon.com', 'apple.com', 'cdn-apple.com',
  'microsoftonline.com', 'live.com', 'okta.com', 'auth0.com', 'onelogin.com',
]);
// Hosting shared by many sites, often serving a site's own scripts.
export const SHARED = new Set([
  'cloudfront.net', 'amazonaws.com', 'akamaized.net', 'akamaihd.net', 'azureedge.net', 'azurefd.net', 'fastly.net',
  'jsdelivr.net', 'unpkg.com', 'googleusercontent.com', 'b-cdn.net', 'r2.dev', 'pages.dev', 'vercel.app',
  'netlify.app', 'herokuapp.com', 'github.io', 'wp.com', 'wordpress.com', 'firebaseapp.com', 'web.app',
]);

// Companies that sell fingerprinting as a product.
export const VENDORS = new Set(['fpjs.io', 'fpcdn.io', 'openfpcdn.io', 'fpapi.io', 'fingerprint.com']);

/**
 * Would automatic blocking block this script on this site? Only scripts of a
 * known tracking company (data/trackers.json; not the site's own owner) or of
 * a fingerprinting vendor. Any other host may be the site's own code on a
 * second domain (LinkedIn on licdn.com, Amazon on media-amazon.com), so it
 * keeps the popup's Block button instead.
 */
export function autoBlockable(host, site, trackers) {
  const base = baseDomain(host);
  if (!site || sameSite(host, site) || SAFE.has(base) || SHARED.has(base)) return false;
  if (VENDORS.has(base)) return true;
  const owner = trackers && lookupTracker(trackers, host)?.company;
  return Boolean(owner) && owner !== lookupTracker(trackers, site)?.company;
}

let queue = Promise.resolve();

/**
 * Handle a "fingerprint" message from a page. onBlocked: called after a host
 * was blocked automatically, to rebuild the blocking rules.
 */
export function handleFingerprint(message, sender, onBlocked = async () => {}) {
  const report = cleanReport(message);
  if (!report || !sender.tab) return;
  queue = queue
    .then(() => record(report, sender.tab))
    .then(() => maybeBlock(report.host, hostOf(sender.tab.url), onBlocked))
    .catch(() => {});
}

async function maybeBlock(host, site, onBlocked) {
  if (!autoBlockable(host, site, await loadTrackers())) return;
  const {
    fingerprintAutoBlock = true,
    fingerprintBlocked = [],
    fingerprintAllowed = [],
    fingerprintAuto = {},
  } = await chrome.storage.local.get(['fingerprintAutoBlock', 'fingerprintBlocked', 'fingerprintAllowed', 'fingerprintAuto']);
  if (!fingerprintAutoBlock || fingerprintBlocked.includes(host) || fingerprintAllowed.includes(host)) return;
  await chrome.storage.local.set({
    fingerprintBlocked: [...fingerprintBlocked, host],
    fingerprintAuto: { ...fingerprintAuto, [host]: Date.now() },
  });
  await onBlocked();
}

async function record({ host, techniques }, tab) {
  const key = tabKey(tab.id);
  const site = hostOf(tab.url);
  const stored = (await chrome.storage.session.get(key))[key];
  const entry = stored?.site === site ? stored : { site, scripts: {} };
  const before = entry.scripts[host] ?? [];
  const merged = [...new Set([...before, ...techniques])].sort();
  entry.scripts[host] = merged;
  await chrome.storage.session.set({ [key]: entry });

  const { historyEnabled = true } = await chrome.storage.local.get('historyEnabled');
  if (tab.incognito || !historyEnabled || !site || merged.length === before.length) return;
  const day = FP_PREFIX + dateKey(Date.now());
  const rows = (await chrome.storage.local.get(day))[day] ?? [];
  const row = rows.find((r) => r.site === site && r.host === host);
  if (row) {
    row.tech = [...new Set([...row.tech, ...merged])].sort();
    row.t = Date.now();
  } else {
    rows.unshift({ t: Date.now(), site, host, tech: merged });
  }
  rows.length = Math.min(rows.length, 2000);
  await chrome.storage.local.set({ [day]: rows });
}

/**
 * Who fingerprinted, from history rows: [{ host, sites: [site], tech: [...] }],
 * most sites first, and the number of sites with any fingerprinting.
 */
export function fingerprintReport(rows) {
  const byHost = new Map();
  const sites = new Set();
  for (const { site, host, tech } of rows) {
    sites.add(site);
    const e = byHost.get(host) ?? { host, sites: new Set(), tech: new Set() };
    e.sites.add(site);
    tech.forEach((t) => e.tech.add(t));
    byHost.set(host, e);
  }
  const hosts = [...byHost.values()]
    .map((e) => ({ host: e.host, sites: [...e.sites].sort(), tech: [...e.tech].sort() }))
    .sort((a, b) => b.sites.length - a.sites.length || a.host.localeCompare(b.host));
  return { siteCount: sites.size, hosts };
}

// A new page starts a new list; a closed tab forgets its list.
chrome.webNavigation.onCommitted.addListener(({ tabId, frameId }) => {
  if (frameId === 0) chrome.storage.session.remove(tabKey(tabId));
});
chrome.tabs.onRemoved.addListener((tabId) => chrome.storage.session.remove(tabKey(tabId)));
