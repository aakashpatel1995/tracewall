// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Runs in every frame at document_start. The generic hiding rules arrive as a
// stylesheet (rules/generic.css) registered alongside this script. Here we only
// ask the service worker for the selectors specific to this site.
if (location.hostname) {
  chrome.runtime.sendMessage({ type: 'cosmetic', hostname: location.hostname }).catch(() => {});
}
