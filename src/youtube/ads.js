// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// YouTube video ads. Runs in the page (world MAIN) at document_start on
// youtube.com pages and embeds, registered by src/background.js while the
// ads list is on. Nothing is sent anywhere.
//
// 1. Prune: the player learns when to play ads from fields in the video's
//    data (adPlacements, playerAds, adSlots). Remove them before the player
//    reads them, wherever that data arrives: the page's first load
//    (ytInitialPlayerResponse), JSON.parse, and fetch responses.
// 2. Skip: if an ad plays anyway (YouTube sometimes builds it into the video
//    stream), mute it, jump to its end, and press Skip, then restore sound.
(() => {
  if (window.__tracewallYouTube) return;
  window.__tracewallYouTube = true;

  // Look native: YouTube can check whether fetch or JSON.parse were replaced
  // (their source text, name, length) and hold the video back if so. Each
  // replacement reports the original's source, name and length.
  const disguised = new WeakMap();
  const toString = Function.prototype.toString;
  const fakeToString = {
    toString() {
      return toString.call(disguised.get(this) ?? this);
    },
  }.toString;
  disguised.set(fakeToString, toString);
  Function.prototype.toString = fakeToString;
  // A fresh iframe has its own clean toString: give each one ours too, as the
  // page first reaches into it.
  const patched = new WeakSet();
  const patchFrame = (w) => {
    try {
      if (!w || patched.has(w)) return;
      patched.add(w);
      const own = w.Function.prototype.toString;
      const fake = { toString() { return own.call(disguised.get(this) ?? this); } }.toString;
      disguised.set(fake, own);
      w.Function.prototype.toString = fake;
    } catch {
      // Another site's frame: not reachable, and not ours to change.
    }
  };
  const disguise = (fake, real) => {
    disguised.set(fake, real);
    for (const k of ['name', 'length']) {
      try { Object.defineProperty(fake, k, { value: real[k], configurable: true }); } catch {}
    }
    return fake;
  };
  const replace = (obj, key, make) => {
    const real = obj[key];
    const fake = disguise(make(real), real);
    const d = Object.getOwnPropertyDescriptor(obj, key);
    Object.defineProperty(obj, key, { ...d, value: fake });
  };

  for (const [proto, key, toWin] of [
    [globalThis.HTMLIFrameElement?.prototype, 'contentWindow', (w) => w],
    [globalThis.HTMLIFrameElement?.prototype, 'contentDocument', (d) => d?.defaultView],
    [globalThis.HTMLObjectElement?.prototype, 'contentWindow', (w) => w],
  ]) {
    const d = proto && Object.getOwnPropertyDescriptor(proto, key);
    if (!d?.get) continue;
    const real = d.get;
    const get = disguise({ get [key]() { const v = real.call(this); patchFrame(toWin(v)); return v; } }.__lookupGetter__(key), real);
    Object.defineProperty(proto, key, { ...d, get });
  }

  const AD_KEYS = ['adPlacements', 'adSlots', 'playerAds', 'adBreakHeartbeatParams'];
  // Only touch objects that are a player's video data, never anything else.
  const isPlayerData = (o) => o && typeof o === 'object' && ('playabilityStatus' in o || 'streamingData' in o || 'videoDetails' in o);
  // A video whose ads were removed counts once as a win (src/wins.js), through
  // src/content.js; only the fact goes, never which video.
  const counted = new Set();
  const OwnEvent = globalThis.CustomEvent;
  const dispatch = globalThis.EventTarget?.prototype.dispatchEvent;
  const win = (target) => {
    const id = target.videoDetails?.videoId;
    if (!id || counted.has(id) || !OwnEvent || !dispatch || typeof document === 'undefined') return;
    counted.add(id);
    try { Reflect.apply(dispatch, document, [new OwnEvent('tracewall:win', { detail: 'youtube' })]); } catch {}
  };
  const prune = (o) => {
    if (!o || typeof o !== 'object') return o;
    for (const target of [o, o.playerResponse, o.response?.playerResponse]) {
      if (!isPlayerData(target)) continue;
      let had = false;
      for (const k of AD_KEYS) if (k in target) { if (k !== 'adBreakHeartbeatParams') had = true; delete target[k]; }
      if (had) win(target);
    }
    // The watch page sends a list of parts; one of them is the player data.
    if (Array.isArray(o)) for (const part of o) prune(part);
    return o;
  };

  // JSON.parse: data the player decodes itself.
  const parse = JSON.parse;
  replace(JSON, 'parse', (real) => ({ parse(...args) { return prune(real.apply(this, args)); } }).parse);

  // fetch: the player data for each new video (/youtubei/v1/player).
  replace(Response.prototype, 'json', (real) => ({ json(...args) { return real.apply(this, args).then(prune); } }).json);
  replace(window, 'fetch', (origFetch) => ({ fetch(input, init) {
    const url = typeof input === 'string' ? input : input?.url ?? String(input);
    const p = origFetch.call(this, input, init);
    if (!/\/youtubei\/v1\/(player|next)\b|\/get_watch\b|\/playlist\?/.test(url)) return p;
    return p.then(async (res) => {
      try {
        const text = await res.clone().text();
        const data = prune(parse(text));
        return new Response(JSON.stringify(data), { status: res.status, statusText: res.statusText, headers: res.headers });
      } catch {
        return res;
      }
    });
  } }).fetch);

  // The first video's data, set by an inline script on the watch page.
  for (const name of ['ytInitialPlayerResponse', 'playerResponse']) {
    let value = window[name];
    try {
      Object.defineProperty(window, name, {
        configurable: true,
        get: () => value,
        set: (v) => { value = prune(v); },
      });
      if (value) prune(value);
    } catch {
      // Already locked by the page: the other paths still apply.
    }
  }

  // 3. The wait: when the ad schedule is gone, YouTube's player starts a
  // 17-second timer (with a built-in function as its callback) before the
  // video may play. Let that timer, and only that one, fire at once.
  replace(window, 'setTimeout', (real) => ({ setTimeout(fn, delay, ...rest) {
    if (+delay === 17000 && typeof fn === 'function' && toString.call(fn).includes('[native code]')) delay = 17;
    return real.call(this, fn, delay, ...rest);
  } }).setTimeout);

  // 2. Skip any ad that plays anyway.
  let mutedByUs = false;
  let rateBefore = 1;
  let inAd = false;
  const tick = () => {
    const player = document.querySelector('#movie_player, .html5-video-player');
    const video = player?.querySelector('video');
    if (!player || !video) return;
    const ad = player.classList.contains('ad-showing') || player.classList.contains('ad-interrupting');
    if (ad) {
      if (!inAd) {
        inAd = true;
        rateBefore = video.playbackRate || 1;
        mutedByUs = !video.muted;
      }
      video.muted = true;
      if (Number.isFinite(video.duration) && video.duration > 0 && video.currentTime < video.duration - 0.2) {
        video.currentTime = video.duration - 0.1;
      }
      try { video.playbackRate = 16; } catch {}
      if (video.paused) video.play().catch(() => {});
      for (const b of player.querySelectorAll('.ytp-skip-ad-button, .ytp-ad-skip-button, .ytp-ad-skip-button-modern, .ytp-ad-skip-button-container button')) b.click();
    } else if (inAd) {
      inAd = false;
      try { video.playbackRate = rateBefore; } catch {}
      if (mutedByUs) video.muted = false;
      mutedByUs = false;
    }
  };
  setInterval(tick, 300);
})();
