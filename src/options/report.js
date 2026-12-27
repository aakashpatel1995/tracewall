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

/** "Firefox 159" or "Chrome 143" from a user agent string. */
export function browserName(ua) {
  const firefox = /Firefox\/(\d+)/.exec(ua)?.[1];
  if (firefox) return `Firefox ${firefox}`;
  const chrome = /Chrome\/(\d+)/.exec(ua)?.[1];
  return chrome ? `Chrome ${chrome}` : '';
}

if (globalThis.document) {
  const link = document.getElementById('report');
  link.href = reportUrl({
    version: chrome.runtime.getManifest().version,
    browser: browserName(navigator.userAgent),
    platform: navigator.userAgentData?.platform ?? '',
    lang: chrome.i18n.getUILanguage(),
  });
}
