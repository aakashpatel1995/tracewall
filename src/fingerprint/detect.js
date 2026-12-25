// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Spots browser fingerprinting: scripts that read small details of the device
// (how it draws text, plays sound, which fonts it has…) to recognise the user
// without cookies. Runs in the page's own world at document_start (registered
// in src/background.js), watching the browser features fingerprinters use.
// It only watches: every call goes through unchanged, so nothing on the page
// breaks and the device looks the same as without Tracewall.
//
// A script counts as fingerprinting when it uses one strong technique
//   canvas  reads back a hidden canvas it drew text on
//   audio   renders sound offline (OfflineAudioContext) from an oscillator
//   fonts   tests 20 or more font families
// or both weak ones
//   webgl   reads the graphics card's name
//   device  reads 8 or more device details (cores, memory, screen, plugins…)
// The script's host and its techniques go to src/content.js as a
// "tracewall:fp" event, and from there to the background (src/fingerprint.js).

(() => {
  const STRONG = ['canvas', 'audio', 'fonts'];
  const FONT_LIMIT = 20;
  const DEVICE_LIMIT = 8;
  const ATTRIBUTIONS_PER_PROPERTY = 12; // finding the calling script is costly; stop after this many

  const scripts = new Map(); // script host -> { techniques: Set, fonts: Set, device: Set, sent: string }
  // Kept before any page script runs, so a page cannot swap them out.
  const OwnError = Error;
  const dispatch = EventTarget.prototype.dispatchEvent;
  const OwnCustomEvent = CustomEvent;

  /** The host of the script that called us: the first web address on the stack. */
  function callerHost() {
    const limit = OwnError.stackTraceLimit;
    OwnError.stackTraceLimit = 40; // a page may lower it to hide who is calling
    const stack = new OwnError().stack ?? '';
    OwnError.stackTraceLimit = limit;
    for (const line of stack.split('\n').slice(2)) {
      const match = line.match(/(https?:\/\/[^\s/)]+)[^\s)]*:\d+:\d+/);
      if (match) {
        try {
          return new URL(match[1]).hostname;
        } catch {
          return null;
        }
      }
    }
    return null;
  }

  function entry(host) {
    let e = scripts.get(host);
    if (!e) scripts.set(host, (e = { techniques: new Set(), fonts: new Set(), device: new Set(), sent: '' }));
    return e;
  }

  function note(technique, host = callerHost()) {
    if (!host) return;
    const e = entry(host);
    e.techniques.add(technique);
    const t = e.techniques;
    const fingerprinting = STRONG.some((s) => t.has(s)) || (t.has('webgl') && t.has('device'));
    const list = [...t].sort().join(',');
    if (!fingerprinting || list === e.sent) return;
    e.sent = list;
    Reflect.apply(dispatch, document, [new OwnCustomEvent('tracewall:fp', { detail: JSON.stringify({ host, techniques: [...t].sort() }) })]);
  }

  // Replace proto[name] with a function that calls before(this, args) first.
  function watchMethod(proto, name, before) {
    const original = proto?.[name];
    if (typeof original !== 'function') return;
    const watched = {
      [name](...args) {
        try {
          before(this, args);
        } catch {
          // never let the watching break the page
        }
        return Reflect.apply(original, this, args);
      },
    }[name];
    Object.defineProperty(proto, name, { ...Object.getOwnPropertyDescriptor(proto, name), value: watched });
  }

  // Replace a getter or setter on proto with one that calls before(this) first.
  function watchAccessor(proto, name, { onGet, onSet }) {
    const d = proto && Object.getOwnPropertyDescriptor(proto, name);
    if (!d || (!d.get && !d.set)) return;
    const replacement = { ...d };
    if (onGet && d.get) {
      replacement.get = {
        [name]() {
          try {
            onGet(this);
          } catch {}
          return Reflect.apply(d.get, this, []);
        },
      }[name];
    }
    if (onSet && d.set) {
      replacement.set = {
        [name](value) {
          try {
            onSet(this, value);
          } catch {}
          return Reflect.apply(d.set, this, [value]);
        },
      }[name];
    }
    Object.defineProperty(proto, name, replacement);
  }

  // --- Canvas: text drawn on a canvas that is then read back unseen -----------
  const textCanvases = new WeakSet();
  const C2D = globalThis.CanvasRenderingContext2D?.prototype;
  for (const name of ['fillText', 'strokeText']) watchMethod(C2D, name, (ctx) => textCanvases.add(ctx.canvas));
  const hiddenWithText = (canvas) =>
    canvas &&
    textCanvases.has(canvas) &&
    canvas.width >= 16 &&
    canvas.height >= 16 &&
    !(canvas.isConnected && canvas.offsetWidth > 0 && canvas.offsetHeight > 0);
  const CANVAS = globalThis.HTMLCanvasElement?.prototype;
  for (const name of ['toDataURL', 'toBlob']) watchMethod(CANVAS, name, (canvas) => hiddenWithText(canvas) && note('canvas'));
  watchMethod(C2D, 'getImageData', (ctx) => hiddenWithText(ctx.canvas) && note('canvas'));

  // --- Fonts: many font families tried, by canvas or by document.fonts.check --
  function fontTried(value) {
    const host = callerHost();
    if (!host) return;
    const e = entry(host);
    if (e.techniques.has('fonts')) return;
    const family = String(value).split(/\d+(?:\.\d+)?(?:px|pt|em|rem|%)\s+/).pop().trim().toLowerCase();
    if (family) e.fonts.add(family);
    if (e.fonts.size >= FONT_LIMIT) note('fonts', host);
  }
  let fontCalls = 0;
  const fontWatch = (value) => {
    if (++fontCalls <= 2000) fontTried(value); // a fingerprinter tries its fonts early and fast
  };
  watchAccessor(C2D, 'font', { onSet: (_, value) => fontWatch(value) });
  watchMethod(globalThis.FontFaceSet?.prototype, 'check', (_, [font]) => fontWatch(font));

  // --- Audio: an oscillator rendered offline ------------------------------------
  const oscillating = new WeakSet();
  const Offline = globalThis.OfflineAudioContext;
  watchMethod(globalThis.BaseAudioContext?.prototype, 'createOscillator', (ctx) => {
    if (Offline && ctx instanceof Offline) oscillating.add(ctx);
  });
  watchMethod(Offline?.prototype, 'startRendering', (ctx) => oscillating.has(ctx) && note('audio'));

  // --- WebGL: the graphics card's name --------------------------------------------
  const UNMASKED = new Set([0x9245, 0x9246]); // UNMASKED_VENDOR_WEBGL, UNMASKED_RENDERER_WEBGL
  for (const GL of [globalThis.WebGLRenderingContext, globalThis.WebGL2RenderingContext]) {
    watchMethod(GL?.prototype, 'getParameter', (_, [p]) => UNMASKED.has(p) && note('webgl'));
  }

  // --- Device details ---------------------------------------------------------------
  const counts = new Map();
  function deviceRead(name) {
    const n = (counts.get(name) ?? 0) + 1;
    counts.set(name, n);
    if (n > ATTRIBUTIONS_PER_PROPERTY) return;
    const host = callerHost();
    if (!host) return;
    const e = entry(host);
    e.device.add(name);
    if (e.device.size >= DEVICE_LIMIT && !e.techniques.has('device')) note('device', host);
  }
  const NAV = globalThis.Navigator?.prototype;
  for (const name of ['hardwareConcurrency', 'deviceMemory', 'platform', 'plugins', 'mimeTypes', 'languages', 'maxTouchPoints', 'vendor', 'webdriver', 'connection', 'pdfViewerEnabled', 'cookieEnabled', 'doNotTrack']) {
    watchAccessor(NAV, name, { onGet: () => deviceRead(name) });
  }
  watchMethod(NAV, 'getBattery', () => deviceRead('getBattery'));
  const SCREEN = globalThis.Screen?.prototype;
  for (const name of ['colorDepth', 'pixelDepth', 'availWidth', 'availHeight']) {
    watchAccessor(SCREEN, `${name}`, { onGet: () => deviceRead(`screen.${name}`) });
  }
  watchMethod(globalThis.MediaDevices?.prototype, 'enumerateDevices', () => deviceRead('enumerateDevices'));
  watchMethod(Date.prototype, 'getTimezoneOffset', () => deviceRead('timezone'));
})();
