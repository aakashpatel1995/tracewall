// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Scam and phishing warning (src/warning/): known scam, phishing and malware
// sites from three lists, compiled into a few rules that stop the page before
// it loads and show Tracewall's warning page instead, and block anything other
// pages try to load from those sites (a card skimmer sending data out, for one). Only whole sites are
// taken: lists of single links (most of URLhaus) would not fit in Chrome's
// rule limit, and go stale within hours.

// Sites never flagged, whatever a list says: big platforms where a list entry
// would hide the whole platform. A scam on one of them is listed by its own
// subdomain or address, which still works.
const NEVER = new Set([
  'google.com', 'youtube.com', 'github.com', 'githubusercontent.com', 'github.io', 'gitlab.io', 'gitlab.com',
  'microsoft.com', 'live.com', 'office.com', 'sharepoint.com', 'onedrive.com', 'apple.com', 'icloud.com',
  'amazon.com', 'amazonaws.com', 'cloudfront.net', 'facebook.com', 'instagram.com', 'whatsapp.com', 'x.com',
  'twitter.com', 'linkedin.com', 'reddit.com', 'wikipedia.org', 'dropbox.com', 'box.com', 'paypal.com',
  'weebly.com', 'wixsite.com', 'wix.com', 'blogspot.com', 'blogger.com', 'wordpress.com', 'squarespace.com',
  'webflow.io', 'netlify.app', 'vercel.app', 'pages.dev', 'workers.dev', 'firebaseapp.com', 'web.app',
  'appspot.com', 'herokuapp.com', 'glitch.me', 'repl.co', 'replit.dev', 'translate.goog', 'sites.google.com',
  'docs.google.com', 'forms.gle', 'bit.ly', 'tinyurl.com', 't.co', 'discord.com', 'discord.gg', 'telegram.org',
  't.me', 'cloudflare.com', 'azurewebsites.net', 'windows.net', 'shopify.com', 'myshopify.com', 'canva.com',
  'notion.site', 'notion.so', 'medium.com', 'tumblr.com', 'yahoo.com', 'baidu.com', 'yandex.ru', 'mail.ru',
]);

const HOST = /^(?=.{4,253}$)(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z][a-z0-9-]{1,62}$/;
const IPV4 = /^(?:25[0-5]|2[0-4]\d|1?\d?\d)(?:\.(?:25[0-5]|2[0-4]\d|1?\d?\d)){3}$/;
const ok = (h) => (HOST.test(h) || IPV4.test(h)) && !NEVER.has(h) && !NEVER.has(h.replace(/^www\./, ''));

/**
 * Sites a filter list blocks outright: "||host^" with no options, or only
 * options that mean "the whole page" ($doc, $document, $all, $important).
 */
export function filterListSites(text) {
  const out = new Set();
  for (const raw of text.split(/\r?\n/)) {
    const m = raw.trim().match(/^\|\|([a-z0-9.-]+)\^(?:\$(.*))?$/i);
    if (!m) continue;
    const opts = (m[2] ?? '').split(',').filter(Boolean);
    if (!opts.every((o) => /^(doc|document|all|important|1p|first-party)$/i.test(o))) continue;
    const host = m[1].toLowerCase();
    if (ok(host)) out.add(host);
  }
  return out;
}

/** Sites in a plain list (one host or address per line); lines with a path are single links, left out. */
export function plainListSites(text) {
  const out = new Set();
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim().toLowerCase();
    if (!line || line.startsWith('!') || line.startsWith('#') || line.includes('/')) continue;
    if (ok(line)) out.add(line);
  }
  return out;
}

/** Drop a site whose parent is listed too: the parent's rule already covers it. */
export function collapse(hosts) {
  const all = new Set(hosts);
  return [...all].filter((h) => {
    if (IPV4.test(h)) return true;
    for (let p = h.indexOf('.'); p !== -1; p = h.indexOf('.', p + 1)) if (all.has(h.slice(p + 1))) return false;
    return true;
  }).sort();
}

export const WARNING_PAGE = '/src/warning/warning.html';
export const SCAM_PRIORITY = 50; // above the lists' own rules, below exempt sites (100)

/**
 * Everything else a page loads from these sites: frames, scripts, and the background requests a
 * card skimmer or other malware uses to send data out. Blocked on every site, quietly.
 */
export const SCAM_BLOCKED_TYPES = ['sub_frame', 'script', 'xmlhttprequest', 'websocket', 'ping', 'image', 'media', 'font', 'stylesheet', 'object', 'other'];

/** Rules: pages on these sites go to the warning page; anything else loaded from them is blocked. */
export function scamRules(hosts, perRule = 2000) {
  const rules = [];
  for (let i = 0; i < hosts.length; i += perRule) {
    const requestDomains = hosts.slice(i, i + perRule);
    rules.push({ action: { type: 'redirect', redirect: { extensionPath: WARNING_PAGE } }, condition: { requestDomains, resourceTypes: ['main_frame'] } });
    rules.push({ action: { type: 'block' }, condition: { requestDomains, resourceTypes: SCAM_BLOCKED_TYPES } });
  }
  return rules.map((r, i) => ({ id: i + 1, priority: SCAM_PRIORITY, ...r }));
}
