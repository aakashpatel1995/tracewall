// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Twitch stream ads. A content script on twitch.tv pages and embeds,
// registered by src/background.js while the ads list is on. Nothing is sent
// anywhere.
//
// Twitch puts its ads into the live video stream itself, so they cannot be
// blocked like other ads without freezing the stream. Instead, while Twitch
// shows its ad label, mute the player and cover the ad with a quiet panel
// that keeps Twitch's own countdown; when the stream is back, take the panel
// away and restore the sound (only if Tracewall was the one that muted it).
(() => {
  if (globalThis.__tracewallTwitch) return;
  globalThis.__tracewallTwitch = true;

  const AD_LABEL = '[data-a-target="video-ad-label"], [data-a-target="video-ad-countdown"]';
  const PLAYER = '.video-player, [data-a-target="video-player"]';
  const msg = (key, fallback, subs) => {
    try { return chrome.i18n.getMessage(key, subs) || fallback; } catch { return fallback; }
  };

  const covered = new Map(); // player element -> { panel, count, mutedByUs }

  const cover = (player) => {
    const video = player.querySelector('video');
    if (!video) return;
    let state = covered.get(player);
    if (!state) {
      const panel = document.createElement('div');
      panel.setAttribute('data-tracewall-twitch-ad', '');
      panel.style.cssText = 'position:absolute;inset:0;z-index:2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:6px;background:#0b0b0c;color:#f2f2f2;font:600 15px/1.4 system-ui,sans-serif;text-align:center;pointer-events:none';
      const title = document.createElement('div');
      title.textContent = msg('twitch_adCovered', 'Ad break muted and hidden by Tracewall');
      const count = document.createElement('div');
      count.style.cssText = 'font-weight:400;opacity:.7';
      panel.append(title, count);
      const box = video.parentElement ?? player;
      if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
      box.append(panel);
      state = { panel, count, mutedByUs: false };
      // An ad break covered counts as a win (src/wins.js); nothing about the stream is sent.
      chrome.runtime.sendMessage({ type: 'win', kind: 'twitch' }).catch(() => {});
      covered.set(player, state);
    }
    if (!video.muted) {
      video.muted = true;
      state.mutedByUs = true;
    }
    // Keep Twitch's own countdown ("Ad (0:15)") under the message.
    const countdown = player.querySelector('[data-a-target="video-ad-countdown"]')?.textContent ?? '';
    const left = countdown.match(/\d+:\d{2}/)?.[0];
    state.count.textContent = left ? msg('twitch_backIn', `Stream back in ${left}`, [left]) : '';
  };

  const uncover = (player, state) => {
    state.panel.remove();
    const video = player.querySelector('video');
    if (state.mutedByUs && video) video.muted = false;
    covered.delete(player);
  };

  const tick = () => {
    const withAd = new Set();
    for (const label of document.querySelectorAll(AD_LABEL)) {
      const player = label.closest(PLAYER);
      if (player) withAd.add(player);
    }
    for (const player of withAd) cover(player);
    for (const [player, state] of covered) if (!withAd.has(player) || !player.isConnected) uncover(player, state);
  };
  setInterval(tick, 400);
})();
