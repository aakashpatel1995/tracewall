// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Shown instead of a page on a known scam, phishing or malware site (the
// "scams" ruleset, src/scams.js). Asks the service worker where the tab was
// going, then offers "Go back" and, tucked under Details, "Continue anyway".

import { localize, t } from '../i18n.js';

localize(document);

const { url } = (await chrome.runtime.sendMessage({ type: 'scamWarning' }).catch(() => null)) ?? {};
let host = '';
try {
  host = new URL(url).hostname;
} catch {}
document.getElementById('site').textContent = host;
document.getElementById('body').textContent = t('warning_body');

document.getElementById('back').addEventListener('click', () => {
  // Back past the scam page if there is history; otherwise a fresh tab.
  if (history.length > 1) history.back();
  else location.replace('about:blank');
});

const go = document.getElementById('continue');
go.hidden = !host;
go.addEventListener('click', async () => {
  go.disabled = true;
  const reply = await chrome.runtime.sendMessage({ type: 'scamContinue', url }).catch(() => null);
  if (!reply?.ok) go.disabled = false;
});

// A pre-filled GitHub issue with the site's name only, which the user reads and sends themselves.
const wrong = document.getElementById('wrong');
if (host) {
  const q = new URLSearchParams({ title: `Not a scam site: ${host}`, body: `Tracewall's scam warning showed on ${host}, but I think the site is safe.\n\nWhy:\n` });
  wrong.href = `https://github.com/aakashpatel1995/tracewall/issues/new?${q}`;
} else wrong.hidden = true;
