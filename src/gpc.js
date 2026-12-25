// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Global Privacy Control, the JavaScript half. Runs in the page's own world at
// document_start (registered in src/background.js) so scripts on the page see
// navigator.globalPrivacyControl === true. The "Sec-GPC: 1" request header,
// the other half, comes from rules/gpc.json.
// Spec: https://privacycg.github.io/gpc-spec/

if (!('globalPrivacyControl' in Navigator.prototype)) {
  Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', {
    get: () => true,
    configurable: true,
    enumerable: true,
  });
}
