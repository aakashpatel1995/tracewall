// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Sponsor skipping in the YouTube player. Registered only while "Skip sponsors
// in YouTube videos" is on (src/background.js). Asks the background for the
// video's segments (src/sponsor/segments.js), jumps over them as playback
// reaches them, and shows "Skipped sponsor · Undo" for a few seconds.
(() => {
  if (globalThis.__tracewallSponsor) return;
  globalThis.__tracewallSponsor = true;

  const msg = (key) => chrome.i18n.getMessage(key) || key;
  const LABELS = {
    sponsor: msg('sponsor_skippedSponsor'),
    selfpromo: msg('sponsor_skippedSelfpromo'),
    interaction: msg('sponsor_skippedInteraction'),
  };

  let videoId = null;
  let segments = [];
  let duration = 0;
  let ignored = new Set(); // start times of segments the user chose to watch (Undo)

  // Same rules as videoIdFrom() in segments.js; content scripts cannot import modules.
  function currentId() {
    const u = new URL(location.href);
    const id = u.pathname === '/watch' ? u.searchParams.get('v') : u.pathname.match(/^\/(?:shorts|live|embed)\/([^/?#]+)/)?.[1];
    return id && /^[A-Za-z0-9_-]{11}$/.test(id) ? id : null;
  }

  async function load() {
    const id = currentId();
    if (id === videoId) return;
    videoId = id;
    segments = [];
    duration = 0;
    ignored = new Set();
    if (!id) return;
    try {
      const answer = await chrome.runtime.sendMessage({ type: 'sponsorSegments', videoId: id });
      if (videoId === id && answer?.ok) ({ segments, duration } = answer);
    } catch {
      // Extension reloaded or switched off: this page simply stops skipping.
    }
  }

  // Once Tracewall is reloaded or updated, a page opened before is orphaned:
  // chrome.runtime.id goes away and sendMessage throws at once.
  const alive = () => Boolean(chrome.runtime?.id);
  function send(message) {
    try {
      chrome.runtime.sendMessage(message).catch(() => {});
    } catch {
      // orphaned page
    }
  }

  function onTime(event) {
    if (!alive()) return; // stop skipping rather than skip without stats or Undo
    const video = event.target;
    if (!(video instanceof HTMLVideoElement) || !segments.length) return;
    if (video.closest('.ad-showing')) return; // a YouTube ad is playing in this player
    // Only the video the segments belong to, not a preview or the next video.
    if (duration && Math.abs(video.duration - duration) > 3) return;
    const t = video.currentTime;
    const segment = segments.find((s) => t >= s.start && t < s.end - 0.5 && !ignored.has(s.start));
    if (!segment) return;
    video.currentTime = segment.end;
    const seconds = segment.end - t;
    send({ type: 'sponsorSkipped', seconds });
    toast(video, segment, seconds);
  }

  let toastEl = null;
  let toastTimer = 0;
  function toast(video, segment, seconds) {
    toastEl?.remove();
    clearTimeout(toastTimer);
    const host = document.createElement('div');
    host.dataset.tracewall = 'sponsor-toast';
    const root = host.attachShadow({ mode: 'closed' });
    root.innerHTML = `<style>
      :host { all: initial; position: absolute; z-index: 2147483647; right: 12px; bottom: 64px; }
      div { display: flex; gap: 10px; align-items: center; padding: 8px 12px; border-radius: 8px;
        background: rgba(20, 20, 20, .9); color: #fff; font: 500 14px/1.3 system-ui, sans-serif; }
      button { all: unset; cursor: pointer; color: #7cc4ff; font-weight: 600; }
      button:focus-visible { outline: 2px solid #7cc4ff; outline-offset: 2px; }
    </style><div role="status"><span></span><button type="button"></button></div>`;
    root.querySelector('span').textContent = LABELS[segment.category] ?? LABELS.sponsor;
    const undo = root.querySelector('button');
    undo.textContent = msg('sponsor_undo');
    undo.addEventListener('click', () => {
      ignored.add(segment.start);
      video.currentTime = segment.start;
      send({ type: 'sponsorSkipped', seconds: -seconds });
      host.remove();
    });
    // Inside the player, so it shows in full screen too.
    (video.closest('.html5-video-player') ?? document.body).append(host);
    toastEl = host;
    toastTimer = setTimeout(() => host.remove(), 6000);
  }

  // Media events do not bubble, but they can be caught on the way down.
  document.addEventListener('timeupdate', onTime, true);
  // YouTube changes video without loading a new page.
  document.addEventListener('yt-navigate-finish', load);
  setInterval(load, 1000);
  load();
})();
