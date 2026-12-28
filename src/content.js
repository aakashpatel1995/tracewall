// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Runs in every frame at document_start. The generic hiding rules arrive as a
// stylesheet (rules/generic.css) registered alongside this script. Here we only
// ask the service worker for the selectors specific to this site.
if (location.hostname) {
  chrome.runtime.sendMessage({ type: 'cosmetic', hostname: location.hostname }).catch(() => {});
}

// Some sites run "ad recovery" scripts that strip the hiding stylesheet a
// moment after the page loads, so every ad comes back. In the top frame, check
// a few times that the hiding still works (rules/generic.css hides
// [data-tracewall-check]); if it no longer does, ask the service worker to put
// it back, at most twice per page.
if (location.hostname && window === window.top) {
  let restored = 0;
  const hidingWorks = () => {
    const root = document.body || document.documentElement;
    if (!root) return true;
    const probe = document.createElement('div');
    probe.setAttribute('data-tracewall-check', '');
    root.appendChild(probe);
    const hidden = getComputedStyle(probe).display === 'none';
    probe.remove();
    return hidden;
  };
  const check = () => {
    if (restored >= 2 || hidingWorks()) return;
    restored++;
    chrome.runtime.sendMessage({ type: 'cosmetic-restore', hostname: location.hostname }).catch(() => {});
  };
  // Only check once the hiding has worked at least once: if it never did,
  // the page is exempt or blocking is off, and there is nothing to restore.
  const start = () => {
    if (!hidingWorks()) return;
    for (const ms of [1500, 3000, 6000, 12000]) setTimeout(check, ms);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}

// Fingerprinting spotted by src/fingerprint/detect.js (in the page's world):
// pass it on to the background, which checks it (src/fingerprint.js).
document.addEventListener('tracewall:fp', (event) => {
  try {
    const { host, techniques } = JSON.parse(event.detail);
    chrome.runtime.sendMessage({ type: 'fingerprint', host, techniques }).catch(() => {});
  } catch {
    // not ours, or not well formed
  }
});
