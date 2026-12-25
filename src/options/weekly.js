// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The "Weekly summary" and "Spot fingerprinting" switches. Weekly: src/weekly.js shows the notification. Switching
// it on asks Chrome for the optional "notifications" permission; switching it
// off gives the permission back.

import { weekStart } from '../weekly.js';
import { dateKey } from '../achievements.js';
import { t } from '../i18n.js';

const PERMISSION = { permissions: ['notifications'] };
const box = document.getElementById('weekly');
const note = document.getElementById('weekly-note');

const { weeklySummary = false } = await chrome.storage.local.get('weeklySummary');
box.checked = weeklySummary && (await chrome.permissions.contains(PERMISSION));

box.addEventListener('change', async () => {
  note.hidden = true;
  if (box.checked) {
    // Must be called straight from the click, before any other await.
    if (!(await chrome.permissions.request(PERMISSION).catch(() => false))) {
      box.checked = false;
      note.hidden = false;
      return;
    }
    // Count this week as done, so the first summary comes next Monday.
    await chrome.storage.local.set({ weeklySummary: true, weeklyShown: dateKey(weekStart(Date.now())) });
  } else {
    await chrome.storage.local.set({ weeklySummary: false });
    await chrome.permissions.remove(PERMISSION).catch(() => {});
  }
});

// "Spot fingerprinting" (src/fingerprint/detect.js): on unless switched off.
const fpBox = document.getElementById('fp-watch');
fpBox.checked = (await chrome.storage.local.get('fingerprintWatch')).fingerprintWatch ?? true;
fpBox.addEventListener('change', async () => {
  await chrome.storage.local.set({ fingerprintWatch: fpBox.checked });
  await chrome.runtime.sendMessage({ type: 'fingerprintWatchChanged' }).catch(() => {});
});

// Fingerprinting scripts blocked from the popup, each with Unblock: the way
// back when blocking one breaks a site.
async function showFingerprintBlocked() {
  const { fingerprintBlocked = [] } = await chrome.storage.local.get('fingerprintBlocked');
  document.getElementById('fp-blocked').hidden = !fingerprintBlocked.length;
  document.getElementById('fp-blocked-list').replaceChildren(
    ...fingerprintBlocked.map((host) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.textContent = host;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn';
      button.textContent = t('options_fpUnblock');
      button.addEventListener('click', async () => {
        const hosts = fingerprintBlocked.filter((h) => h !== host);
        await chrome.runtime.sendMessage({ type: 'setFingerprintBlocked', hosts }).catch(() => {});
        showFingerprintBlocked();
      });
      li.append(name, button);
      return li;
    }),
  );
}
showFingerprintBlocked();
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && changes.fingerprintBlocked) showFingerprintBlocked();
});

// "Block fingerprinting scripts automatically" (src/fingerprint.js): on unless switched off.
const fpAuto = document.getElementById('fp-auto');
fpAuto.checked = (await chrome.storage.local.get('fingerprintAutoBlock')).fingerprintAutoBlock ?? true;
fpAuto.addEventListener('change', () => chrome.storage.local.set({ fingerprintAutoBlock: fpAuto.checked }));
