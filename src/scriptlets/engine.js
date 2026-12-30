// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Page fixes: small changes made inside a page (world MAIN, document_start)
// that switch off one thing an ad, pop-under or "turn off your ad blocker"
// script needs. Which fix runs on which site comes from the filter lists, as
// rules like  example.com##+js(set, adsBlocked, false)  compiled by
// scripts/lib/scriptlets.mjs into rules/scriptlets/*.js, each of which sets
// self.__tracewallFixes just before this file runs. Written for Tracewall;
// the behaviour of each fix follows the publicly documented filter syntax.
(() => {
  const data = self.__tracewallFixes;
  try { delete self.__tracewallFixes; } catch { self.__tracewallFixes = undefined; }
  if (!data) return;

  // --- Which fixes apply here ------------------------------------------------
  const host = location.hostname.replace(/\.$/, '');
  const suffixes = [];
  for (let h = host; h; h = h.includes('.') ? h.slice(h.indexOf('.') + 1) : '') suffixes.push(h);
  const matchesHost = (list) => list.some((h) => host === h || host.endsWith('.' + h));
  const todo = [];
  const seen = new Set();
  const take = (rules) => {
    for (const [name, args, not] of rules ?? []) {
      if (not && matchesHost(not)) continue;
      const key = name + '\u0000' + args.join('\u0000');
      if (seen.has(key)) continue;
      seen.add(key);
      todo.push([name, args]);
    }
  };
  for (const s of suffixes) take(data.hosts?.[s]);
  // "example.*": the same site under any ending (example.com, example.co.uk).
  if (data.families) {
    for (const s of suffixes) {
      const labels = s.split('.');
      for (const cut of [1, 2]) if (labels.length > cut) take(data.families[labels.slice(0, -cut).join('.')]);
    }
  }
  if (!todo.length) return;

  // --- Helpers ---------------------------------------------------------------
  const win = window;
  const MARK = 'tw' + Math.random().toString(36).slice(2, 9);
  const stop = () => { throw new ReferenceError(MARK); };
  // Swallow the errors the fixes throw on purpose, so they don't show as page errors.
  win.addEventListener('error', (e) => { if (String(e.message ?? '').includes(MARK)) e.preventDefault(); }, true);

  // A needle: '' matches everything, /re/flags is a pattern, anything else is
  // text to find. A leading "!" (where allowed) turns it around.
  const needle = (arg = '', allowNot = true) => {
    let not = false;
    let s = String(arg);
    if (allowNot && s.startsWith('!')) { not = true; s = s.slice(1); }
    let test;
    if (s === '' || s === '*') test = () => true;
    else {
      const re = s.match(/^\/(.+)\/([gimsuy]*)$/);
      if (re) { let r; try { r = new RegExp(re[1], re[2].replace('g', '')); } catch { r = null; } test = (t) => (r ? r.test(t) : false); }
      else test = (t) => t.includes(s);
    }
    return (t) => test(String(t)) !== not;
  };
  const fnText = (fn) => { try { return typeof fn === 'function' ? Function.prototype.toString.call(fn) : String(fn); } catch { return ''; } };
  const urlOf = (input) => { try { return typeof input === 'string' ? input : input instanceof Request ? input.url : String(input?.url ?? input); } catch { return ''; } };

  // Wrap a built-in function with a Proxy: to the page it still looks native.
  const wrap = (owner, key, apply) => {
    const real = owner?.[key];
    if (typeof real !== 'function') return;
    try { owner[key] = new Proxy(real, { apply: (target, self, args) => apply(target, self, args) }); } catch {}
  };

  const VALUES = {
    undefined: () => undefined, false: () => false, true: () => true, null: () => null,
    '': () => '', emptyStr: () => '', noopFunc: () => function () {}, trueFunc: () => () => true,
    falseFunc: () => () => false, throwFunc: () => () => { throw new Error(); }, emptyArr: () => [], '[]': () => [],
    emptyObj: () => ({}), '{}': () => ({}), noopCallbackFunc: () => () => function () {},
    noopPromiseResolve: () => () => Promise.resolve(), noopPromiseReject: () => () => Promise.reject(),
    yes: () => 'yes', no: () => 'no', on: () => 'on', off: () => 'off', accept: () => 'accept', reject: () => 'reject',
  };
  const valueOf = (raw) => {
    if (Object.hasOwn(VALUES, raw)) return { ok: true, v: VALUES[raw]() };
    if (/^-?\d{1,6}$/.test(raw)) return { ok: true, v: Number(raw) };
    if (/^-?\d+\.\d+$/.test(raw)) return { ok: true, v: Number(raw) };
    if (/^'.*'$/.test(raw)) return { ok: true, v: raw.slice(1, -1) };
    return { ok: false };
  };

  // Follow a dotted property path ("a.b.c"), waiting for each step to exist:
  // when a step is missing, trap its assignment and continue from there.
  const onPath = (root, path, atEnd) => {
    const parts = path.split('.');
    const step = (owner, i) => {
      if (owner === null || (typeof owner !== 'object' && typeof owner !== 'function')) return;
      const key = parts[i];
      if (i === parts.length - 1) return atEnd(owner, key);
      const current = owner[key];
      if (current !== undefined && current !== null) return step(current, i + 1);
      let held;
      try {
        Object.defineProperty(owner, key, {
          configurable: true,
          get: () => held,
          set: (v) => { held = v; step(v, i + 1); },
        });
      } catch {}
    };
    step(root, 0);
  };
  // A property's descriptor, from the object or the first prototype that has it
  // (document.createElement lives on Document.prototype, not on document).
  const findDescriptor = (owner, key) => {
    for (let o = owner; o; o = Object.getPrototypeOf(o)) {
      const d = Object.getOwnPropertyDescriptor(o, key);
      if (d) return d;
    }
    return undefined;
  };
  // Trap reads and writes of owner[key], keeping its real behaviour for
  // everyone else: check() runs first and may stop the caller.
  const trap = (owner, key, check) => {
    const d = findDescriptor(owner, key);
    let value = d && 'value' in d ? d.value : undefined;
    try {
      Object.defineProperty(owner, key, {
        configurable: true,
        get() { check(); return d?.get ? d.get.call(this) : value; },
        set(v) { check(); if (d?.set) d.set.call(this, v); else value = v; },
      });
    } catch {}
  };
  const pathFrom = (chain) => (chain.startsWith('window.') ? chain.slice(7) : chain);

  const onReady = (fn) => (document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', fn, { once: true }) : fn());
  const watch = (fn) => {
    fn();
    // The document itself, which exists before <html> does at document_start.
    new MutationObserver(() => fn()).observe(document, { childList: true, subtree: true, attributes: true });
  };

  // --- The fixes ---------------------------------------------------------------
  const FIX = {
    // Give a property a fixed value: set(chain, value)
    setConstant(chain, raw = 'undefined') {
      const { ok, v } = valueOf(String(raw));
      if (!ok) return;
      onPath(win, pathFrom(chain), (owner, key) => {
        try {
          const d = Object.getOwnPropertyDescriptor(owner, key);
          if (d && d.configurable === false) { if ('value' in d && d.writable) owner[key] = v; return; }
          Object.defineProperty(owner, key, { configurable: true, enumerable: true, get: () => v, set: () => {} });
        } catch {}
      });
    },
    // Stop any script that reads (or writes) a property.
    abortOnRead(chain) {
      onPath(win, pathFrom(chain), (owner, key) => {
        try { Object.defineProperty(owner, key, { configurable: true, get: stop, set: () => {} }); } catch {}
      });
    },
    abortOnWrite(chain) {
      onPath(win, pathFrom(chain), (owner, key) => {
        try { Object.defineProperty(owner, key, { configurable: true, get: () => undefined, set: stop }); } catch {}
      });
    },
    // Stop the script that is running right now when it touches a property,
    // if its text (or address) matches.
    abortCurrentScript(chain, text = '', context = '') {
      const match = needle(text, false);
      const ctx = needle(context, false);
      const hit = () => {
        const s = document.currentScript;
        if (!s) return false;
        // The script's own text; a script loaded from an address has none.
        const body = s.textContent ?? '';
        return body.trim() !== '' && match(body) && ctx(body);
      };
      onPath(win, pathFrom(chain), (owner, key) => trap(owner, key, () => { if (hit()) stop(); }));
    },
    // Stop a script, judged by the chain of calls that led to it.
    abortOnStackTrace(chain, text = '') {
      const match = needle(text, false);
      const hit = () => match(new Error().stack ?? '');
      onPath(win, pathFrom(chain), (owner, key) => trap(owner, key, () => { if (hit()) stop(); }));
    },
    // Timers: drop the ones whose code (and delay) match.
    noTimeout(text = '', delay = '') { FIX._noTimer('setTimeout', text, delay); },
    noInterval(text = '', delay = '') { FIX._noTimer('setInterval', text, delay); },
    _noTimer(name, text, delay) {
      const match = needle(text);
      let d = String(delay ?? '');
      const notDelay = d.startsWith('!');
      if (notDelay) d = d.slice(1);
      const want = d === '' ? null : Number(d);
      wrap(win, name, (real, self, args) => {
        const [fn, ms] = args;
        const delayHit = want === null || ((Number(ms) || 0) === want) !== notDelay;
        if (delayHit && match(fnText(fn))) return name === 'setTimeout' ? real.call(self, () => {}, 0) : 0;
        return Reflect.apply(real, self, args);
      });
    },
    // Timers: make matching ones run faster (or slower).
    boostTimeout(text = '', delay = '1000', boost = '0.05') { FIX._boost('setTimeout', text, delay, boost); },
    boostInterval(text = '', delay = '1000', boost = '0.05') { FIX._boost('setInterval', text, delay, boost); },
    _boost(name, text, delay, boost) {
      const match = needle(text, false);
      const want = delay === '*' || delay === '' ? null : Number(delay);
      let factor = Number(boost);
      if (!Number.isFinite(factor)) factor = 0.05;
      factor = Math.min(50, Math.max(0.001, factor));
      wrap(win, name, (real, self, args) => {
        if ((want === null || Number(args[1]) === want) && match(fnText(args[0]))) args = [args[0], (Number(args[1]) || 0) * factor, ...args.slice(2)];
        return Reflect.apply(real, self, args);
      });
    },
    // Event listeners: skip matching ones.
    noListener(type = '', text = '') {
      const typeHit = needle(type);
      const match = needle(text);
      wrap(win.EventTarget?.prototype, 'addEventListener', (real, self, args) => {
        const [t, fn] = args;
        if (typeHit(String(t)) && match(fnText(fn?.handleEvent ?? fn))) return undefined;
        return Reflect.apply(real, self, args);
      });
    },
    // window.open: no new windows to matching addresses. The page gets a
    // harmless stand-in window, so scripts that check the result keep going.
    noWindowOpen(text = '', a2 = '', a3 = '') {
      // Old AdGuard form: (0|1, text)
      if ((text === '0' || text === '1') && a2) text = (text === '0' ? '!' : '') + a2;
      const match = needle(text);
      const standIn = () => {
        const fake = { closed: false, opener: win, location: { href: '' }, document: { write() {}, writeln() {}, close() {} }, close() { this.closed = true; }, focus() {}, blur() {}, postMessage() {} };
        return new Proxy(fake, { get: (t, k) => (k in t ? t[k] : undefined), set: () => true });
      };
      wrap(win, 'open', (real, self, args) => {
        const url = String(args[0] ?? '');
        if (match(url)) return standIn();
        return Reflect.apply(real, self, args);
      });
    },
    // fetch: answer matching requests with an empty response.
    noFetch(props = '', body = '') {
      const tests = FIX._requestTests(props);
      if (!tests) return;
      wrap(win, 'fetch', (real, self, args) => {
        const [input, init] = args;
        const info = { url: urlOf(input), method: String(init?.method ?? input?.method ?? 'GET'), body: String(init?.body ?? '') };
        if (tests(info)) {
          const text = body === 'emptyObj' ? '{}' : body === 'emptyArr' ? '[]' : '';
          return Promise.resolve(new Response(text, { status: 200, statusText: 'OK', headers: { 'content-type': 'text/plain' } }));
        }
        return Reflect.apply(real, self, args);
      });
    },
    // XMLHttpRequest: same, for the older way of asking.
    noXhr(props = '') {
      const tests = FIX._requestTests(props);
      if (!tests) return;
      const P = win.XMLHttpRequest?.prototype;
      if (!P) return;
      const marks = new WeakMap();
      wrap(P, 'open', (real, self, args) => {
        marks.set(self, tests({ url: String(args[1] ?? ''), method: String(args[0] ?? 'GET'), body: '' }));
        return Reflect.apply(real, self, args);
      });
      wrap(P, 'send', (real, self, args) => {
        if (!marks.get(self)) return Reflect.apply(real, self, args);
        const set = (k, v) => { try { Object.defineProperty(self, k, { configurable: true, value: v }); } catch {} };
        set('readyState', 4); set('status', 200); set('statusText', 'OK'); set('responseText', ''); set('response', self.responseType === 'json' ? null : '');
        setTimeout(() => { for (const t of ['readystatechange', 'load', 'loadend']) self.dispatchEvent(new Event(t)); }, 1);
        return undefined;
      });
    },
    // "url:/ads/ method:POST" or just text to find in the address.
    _requestTests(props) {
      const s = String(props).trim();
      if (s === '' || s === '*') return () => true;
      const parts = s.split(/\s+/);
      const checks = [];
      for (const part of parts) {
        const m = part.match(/^(url|method|body|mode|headers|credentials|cache|redirect|referrer|integrity):(.*)$/);
        if (m) { if (['url', 'method', 'body'].includes(m[1])) checks.push([m[1], needle(m[2], false)]); }
        else checks.push(['url', needle(part, false)]);
      }
      return (info) => checks.every(([k, t]) => t(info[k] ?? ''));
    },
    noEval(text = '') {
      const match = needle(text);
      wrap(win, 'eval', (real, self, args) => (match(String(args[0])) ? undefined : Reflect.apply(real, self, args)));
    },
    // Remove fields from data the page decodes: json-prune(remove, needs)
    jsonPrune(remove = '', needs = '') {
      const prune = FIX._pruner(remove, needs);
      if (!prune) return;
      wrap(win.JSON, 'parse', (real, self, args) => prune(Reflect.apply(real, self, args)));
      wrap(win.Response?.prototype, 'json', (real, self, args) => Reflect.apply(real, self, args).then(prune));
    },
    jsonPruneFetch(remove = '', needs = '', props = '') {
      const prune = FIX._pruner(remove, needs);
      const tests = FIX._requestTests(props);
      if (!prune || !tests) return;
      wrap(win, 'fetch', (real, self, args) => {
        const p = Reflect.apply(real, self, args);
        if (!tests({ url: urlOf(args[0]), method: String(args[1]?.method ?? 'GET'), body: '' })) return p;
        return p.then(async (res) => {
          try {
            const data = prune(JSON.parse(await res.clone().text()));
            return new Response(JSON.stringify(data), { status: res.status, statusText: res.statusText, headers: res.headers });
          } catch { return res; }
        });
      });
    },
    _pruner(remove, needs) {
      const paths = String(remove).split(/\s+/).filter(Boolean);
      const required = String(needs).split(/\s+/).filter(Boolean);
      if (!paths.length) return null;
      // Walk a path with "[]" (every item) and "*" (every key) steps.
      const walk = (obj, parts, visit) => {
        if (obj === null || typeof obj !== 'object') return;
        const [head, ...rest] = parts;
        if (!rest.length) return visit(obj, head);
        if (head === '[]' || head === '*') { for (const k of Object.keys(obj)) walk(obj[k], rest, visit); return; }
        if (head.endsWith('[]')) { const arr = obj[head.slice(0, -2)]; if (Array.isArray(arr)) for (const item of arr) walk(item, rest, visit); return; }
        walk(obj[head], rest, visit);
      };
      const has = (obj, path) => { let found = false; walk(obj, path.split('.'), (o, k) => { if (k === '*' ? Object.keys(o).length : k in o) found = true; }); return found; };
      return (data) => {
        try {
          if (data && typeof data === 'object' && required.every((p) => has(data, p))) {
            for (const p of paths) walk(data, p.split('.'), (o, k) => { if (k === '*') for (const x of Object.keys(o)) delete o[x]; else delete o[k]; });
          }
        } catch {}
        return data;
      };
    },
    // Empty out the text of matching nodes (usually inline <script>s) as they arrive.
    removeNodeText(nodeName = '', text = '') {
      const nameHit = needle(nodeName.toLowerCase(), false);
      const match = needle(text, false);
      const clean = (node) => {
        if (nameHit(node.nodeName.toLowerCase()) && match(node.textContent ?? '')) node.textContent = '';
      };
      const mo = new MutationObserver((list) => { for (const m of list) for (const n of m.addedNodes) { clean(n); if (n.nodeType === 1 && n.firstChild?.nodeType === 3) clean(n.firstChild); } });
      mo.observe(document, { childList: true, subtree: true });
      onReady(() => setTimeout(() => mo.disconnect(), 20000));
    },
    removeAttr(attrs = '', selector = '') {
      const names = String(attrs).split('|').map((s) => s.trim()).filter(Boolean);
      if (!names.length) return;
      const sel = selector || names.map((n) => `[${CSS.escape(n)}]`).join(',');
      watch(() => { try { for (const el of document.querySelectorAll(sel)) for (const n of names) el.removeAttribute(n); } catch {} });
    },
    removeClass(classes = '', selector = '') {
      const names = String(classes).split('|').map((s) => s.trim()).filter(Boolean);
      if (!names.length) return;
      const sel = selector || names.map((n) => `.${CSS.escape(n)}`).join(',');
      watch(() => { try { for (const el of document.querySelectorAll(sel)) el.classList.remove(...names); } catch {} });
    },
    setLocalStorage(key, raw) { FIX._storage(win.localStorage, key, raw); },
    setSessionStorage(key, raw) { FIX._storage(win.sessionStorage, key, raw); },
    _storage(store, key, raw = '') {
      if (!store || !key) return;
      try {
        if (raw === '$remove$') { store.removeItem(key); return; }
        const { ok, v } = valueOf(String(raw));
        if (!ok) return;
        store.setItem(key, typeof v === 'object' ? JSON.stringify(v) : String(v ?? ''));
      } catch {}
    },
    setCookie(name, raw = '', path = '/') {
      if (!name || /[;=\s]/.test(name)) return;
      const allowed = /^(true|false|yes|no|y|n|ok|accept|reject|allow|deny|on|off|-?\d{1,6}|)$/i;
      if (!allowed.test(String(raw))) return;
      if (document.cookie.split(/;\s*/).some((c) => c.startsWith(name + '='))) return;
      const p = path === 'none' ? '' : `; path=${path === '' ? '/' : path}`;
      try { document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(raw)}${p}; max-age=31536000`; } catch {}
    },
    removeCookie(text = '') {
      const match = needle(text, false);
      const clear = () => {
        for (const c of document.cookie.split(/;\s*/)) {
          const name = c.split('=')[0];
          if (!name || !match(name)) continue;
          const parts = location.hostname.split('.');
          for (let i = 0; i < parts.length - 1; i++) {
            const domain = parts.slice(i).join('.');
            document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/; domain=${domain}`;
          }
          document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
        }
      };
      clear();
      win.addEventListener('beforeunload', clear);
      onReady(clear);
    },
  };

  for (const [name, args] of todo) {
    try { if (Object.hasOwn(FIX, name) && !name.startsWith('_')) FIX[name](...args); } catch {}
  }
})();
