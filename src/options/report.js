// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Report a problem": opens a new GitHub issue with the Tracewall and Chrome
// versions filled in. Nothing is sent by Tracewall; the user sees the issue
// on GitHub and submits it, or not. No site or page is included.

export const ISSUES = 'https://github.com/aakashpatel1995/tracewall/issues/new';

export function reportUrl({ version, browser, chrome, platform, lang }) {
  const body = [
    '**What happened?**',
    '',
    '',
    '**Which site? (leave it out if you prefer)**',
    '',
    '',
    '**What did you expect?**',
    '',
    '',
    '---',
    [`Tracewall ${version}`, browser || (chrome && `Chrome ${chrome}`), platform, lang].filter(Boolean).join(' · '),
  ].join('\n');
  return `${ISSUES}?${new URLSearchParams({ body })}`;
}

/**
 * "Ads still showing on this site?" in the popup: opens the ad-leak issue form
 * (.github/ISSUE_TEMPLATE/ad-leak.yml) with the site's hostname and versions
 * filled in. Only the hostname, never the page's path or address. Nothing is
 * sent by Tracewall; the user sees the issue and submits it, or not.
 */
export function adLeakUrl({ hostname, version, browser, platform, lang }) {
  const host = String(hostname ?? '').toLowerCase();
  const params = new URLSearchParams({
    template: 'ad-leak.yml',
    title: `Ads on ${host}`,
    site: host,
    versions: [`Tracewall ${version}`, browser, platform, lang].filter(Boolean).join(' · '),
  });
  return `${ISSUES}?${params}`;
}

/**
 * "Report this pop-up" in the popup, shown on a tab another page opened: the
 * same ad-leak form, with the site that opened it and the site the pop-up
 * went to. Site names only. The user sees the issue and submits it, or not.
 */
export function popupLeakUrl({ from, to, version, browser, platform, lang }) {
  const site = String(from ?? '').toLowerCase();
  const params = new URLSearchParams({
    template: 'ad-leak.yml',
    title: `Pop-up ads on ${site}`,
    site,
    details: `A pop-up ad got through: ${site} opened a tab to ${String(to ?? '').toLowerCase()}.`,
    versions: [`Tracewall ${version}`, browser, platform, lang].filter(Boolean).join(' · '),
  });
  return `${ISSUES}?${params}`;
}

/** "Firefox 159" or "Chrome 143" from a user agent string. */
export function browserName(ua) {
  const firefox = /Firefox\/(\d+)/.exec(ua)?.[1];
  if (firefox) return `Firefox ${firefox}`;
  const chrome = /Chrome\/(\d+)/.exec(ua)?.[1];
  return chrome ? `Chrome ${chrome}` : '';
}

// The settings page's "Report a problem" link (the popup imports this file too).
const link = globalThis.document?.getElementById('report');
if (link) {
  link.href = reportUrl({
    version: chrome.runtime.getManifest().version,
    browser: browserName(navigator.userAgent),
    platform: navigator.userAgentData?.platform ?? '',
    lang: chrome.i18n.getUILanguage(),
  });
}
