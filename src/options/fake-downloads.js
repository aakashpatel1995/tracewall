// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// "Hide fake download buttons" (src/fake-downloads.js). On unless switched off;
// applies to pages loaded after the change.

const box = document.getElementById('fake-downloads');
const { fakeDownloads = true } = await chrome.storage.local.get('fakeDownloads');
box.checked = fakeDownloads;
box.addEventListener('change', () => chrome.storage.local.set({ fakeDownloads: box.checked }));
