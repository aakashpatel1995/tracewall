// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The Privacy section of the settings page.
//
//   - Global Privacy Control is a ruleset (rules/gpc.json), switched like the
//     filter lists in the popup.
//   - The other switches change Chrome privacy settings. They need the optional
//     "privacy" permission, requested here the first time one is turned on.
//     The wishes are saved by the service worker ("setPrivacy"), which applies
//     them (applyPrivacySettings in src/background.js).

import { t } from '../i18n.js';

const note = document.getElementById('privacy-note');
const privacyBoxes = [...document.querySelectorAll('input[data-privacy]')];

// Firefox offers no third-party cookie switch to extensions, and already
// isolates third-party cookies by default (Total Cookie Protection).
if (navigator.userAgent.includes('Firefox/')) {
  const box = document.querySelector('[data-privacy="thirdPartyCookies"]');
  if (box) {
    box.closest('label').remove();
    privacyBoxes.splice(privacyBoxes.indexOf(box), 1);
  }
}


function showNote(text) {
  note.textContent = text;
  note.hidden = !text;
}

// --- Global Privacy Control, and the scam warning ----------------------------

const enabledRulesets = new Set(await chrome.declarativeNetRequest.getEnabledRulesets());
for (const checkbox of document.querySelectorAll('#privacy input[data-ruleset], #safety input[data-ruleset]')) {
  const id = checkbox.dataset.ruleset;
  checkbox.checked = enabledRulesets.has(id);
  checkbox.addEventListener('change', async () => {
    try {
      await chrome.declarativeNetRequest.updateEnabledRulesets(
        checkbox.checked ? { enableRulesetIds: [id] } : { disableRulesetIds: [id] },
      );
      // The service worker adds or removes the page script to match.
      await chrome.runtime.sendMessage({ type: 'rulesetsChanged' }).catch(() => {});
    } catch {
      checkbox.checked = !checkbox.checked;
    }
  });
}

// --- Chrome privacy settings -------------------------------------------------

const PERMISSION = { permissions: ['privacy'] };

async function render() {
  const { privacy = {} } = await chrome.storage.local.get('privacy');
  const granted = await chrome.permissions.contains(PERMISSION);
  const blocked = [];
  for (const box of privacyBoxes) {
    const key = box.dataset.privacy;
    box.checked = granted && Boolean(privacy[key]);
    if (!granted || !box.checked) continue;
    // Tell the user when another extension or a policy has the final say.
    const setting = settingFor(key);
    const { levelOfControl } = (await setting?.get({}).catch(() => null)) ?? {};
    if (levelOfControl === 'controlled_by_other_extensions' || levelOfControl === 'not_controllable') {
      blocked.push(box.closest('label').querySelector('span').firstChild.textContent.trim());
    }
  }
  showNote(
    blocked.length ? t('options_controlledElsewhere', blocked.join(t('options_listSeparator'))) : '',
  );
}

function settingFor(key) {
  const p = chrome.privacy;
  if (!p) return null;
  return {
    webrtc: p.network.webRTCIPHandlingPolicy,
    thirdPartyCookies: p.websites.thirdPartyCookiesAllowed,
    linkAuditing: p.websites.hyperlinkAuditingEnabled,
    prediction: p.network.networkPredictionEnabled,
  }[key];
}

async function save() {
  const privacy = Object.fromEntries(privacyBoxes.map((box) => [box.dataset.privacy, box.checked]));
  const response = await chrome.runtime.sendMessage({ type: 'setPrivacy', privacy }).catch(() => null);
  if (response?.ok !== true) showNote(t('options_privacySaveFailed'));
}

for (const box of privacyBoxes) {
  box.addEventListener('change', async () => {
    // Must be called straight from the click, before any other await.
    if (box.checked && !(await chrome.permissions.request(PERMISSION).catch(() => false))) {
      box.checked = false;
      showNote(t('options_permissionDenied'));
      return;
    }
    await save();
    await render();
  });
}

render();
