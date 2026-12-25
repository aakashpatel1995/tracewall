// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The "Skip sponsors in YouTube videos" switch (src/sponsor.js), off by
// default, and the count of what it skipped.

import { tp } from '../i18n.js';
import { formatDuration } from '../savings.js';

const box = document.getElementById('sponsor-skip');
const stats = document.getElementById('sponsor-stats');

box.checked = (await chrome.storage.local.get('sponsorSkip')).sponsorSkip ?? false;
box.addEventListener('change', async () => {
  await chrome.storage.local.set({ sponsorSkip: box.checked });
  await chrome.runtime.sendMessage({ type: 'sponsorSkipChanged' }).catch(() => {});
});

async function showStats() {
  const { sponsorStats } = await chrome.storage.local.get('sponsorStats');
  stats.hidden = !sponsorStats?.count;
  if (sponsorStats?.count) stats.textContent = tp('options_sponsorStats', sponsorStats.count, formatDuration(sponsorStats.seconds));
}
showStats();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.sponsorStats) showStats();
});
