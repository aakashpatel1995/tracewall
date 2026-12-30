// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Compiles page-fix rules from filter lists, in both spellings lists use:
//   example.com##+js(set, adsBlocked, false)                  (uBlock Origin)
//   example.com#%#//scriptlet('set-constant', 'adsBlocked', 'false')   (AdGuard)
// into data for src/scriptlets/engine.js, which has its own name for each fix.
// Fixes the engine does not have, and "trusted-" ones, are left out.

// List names (and their short forms) -> the engine's names.
export const ALIASES = {
  setConstant: ['set', 'set-constant', 'ubo-set-constant', 'abp-override-property-read', 'override-property-read'],
  abortOnRead: ['aopr', 'abort-on-property-read', 'abp-abort-on-property-read'],
  abortOnWrite: ['aopw', 'abort-on-property-write', 'abp-abort-on-property-write'],
  abortCurrentScript: ['acs', 'acis', 'abort-current-script', 'abort-current-inline-script', 'abp-abort-current-inline-script'],
  abortOnStackTrace: ['aost', 'abort-on-stack-trace'],
  noTimeout: ['nostif', 'no-setTimeout-if', 'setTimeout-defuser', 'prevent-setTimeout'],
  noInterval: ['nosiif', 'no-setInterval-if', 'setInterval-defuser', 'prevent-setInterval'],
  boostTimeout: ['nano-stb', 'nano-setTimeout-booster', 'adjust-setTimeout'],
  boostInterval: ['nano-sib', 'nano-setInterval-booster', 'adjust-setInterval'],
  noListener: ['aeld', 'addEventListener-defuser', 'prevent-addEventListener'],
  noWindowOpen: ['nowoif', 'no-window-open-if', 'window.open-defuser', 'prevent-window-open'],
  noFetch: ['no-fetch-if', 'prevent-fetch'],
  noXhr: ['no-xhr-if', 'prevent-xhr'],
  noEval: ['noeval-if', 'prevent-eval-if', 'noeval', 'silent-noeval'],
  jsonPrune: ['json-prune'],
  jsonPruneFetch: ['json-prune-fetch-response'],
  removeNodeText: ['rmnt', 'remove-node-text'],
  removeAttr: ['ra', 'remove-attr'],
  removeClass: ['rc', 'remove-class'],
  setLocalStorage: ['set-local-storage-item'],
  setSessionStorage: ['set-session-storage-item'],
  setCookie: ['set-cookie'],
  removeCookie: ['remove-cookie', 'cookie-remover'],
};
const NAME = new Map();
for (const [ours, theirs] of Object.entries(ALIASES)) {
  for (const n of theirs) {
    NAME.set(n, ours);
    NAME.set(n + '.js', ours);
  }
}

/** Split "a, b\, c, 'd, e'" into ['a', 'b, c', 'd, e']. */
export function splitArgs(text) {
  const out = [];
  let cur = '';
  let quote = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '\\' && i + 1 < text.length) { cur += text[i + 1] === ',' ? ',' : c + text[i + 1]; i++; continue; }
    if (quote) { if (c === quote) quote = ''; else cur += c; continue; }
    if ((c === '"' || c === "'" || c === '`') && cur.trim() === '') { quote = c; quoted = true; cur = ''; continue; }
    if (c === ',') { out.push(quoted ? cur : cur.trim()); cur = ''; quoted = false; continue; }
    cur += c;
  }
  out.push(quoted ? cur : cur.trim());
  return out;
}

/** One page-fix line -> { hosts, not, exception, name, args } or null. */
export function parseLine(line) {
  const t = line.trim();
  let m = t.match(/^([^#\s]*)#(@?)#\+js\((.*)\)$/);
  let hostsText, exception, inner;
  if (m) [, hostsText, exception, inner] = m;
  else {
    m = t.match(/^([^#\s]*)#(@?)%#\/\/scriptlet\((.*)\)$/);
    if (!m) return null;
    [, hostsText, exception, inner] = m;
  }
  const parts = inner.trim() === '' ? [] : splitArgs(inner);
  const raw = parts.shift() ?? '';
  // "#@#+js()" with no name: every fix is off on those sites.
  const name = raw === '' ? '' : NAME.get(raw.trim());
  if (name === undefined) return { unsupported: raw.trim() };
  const hosts = [];
  const not = [];
  for (const h of hostsText.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean)) {
    if (h.startsWith('/')) return { unsupported: 'regex-host' };
    (h.startsWith('~') ? not : hosts).push(h.replace(/^~/, ''));
  }
  return { hosts, not, exception: exception === '@', name, args: parts };
}

// "!#if" blocks: what Tracewall counts as true. Anything unknown is false.
const TRUE = new Set(['env_chromium', 'env_mv3', 'ext_ublock', 'cap_user_stylesheet', 'true']);
function evalIf(expr) {
  const tokens = expr.replace(/\s+/g, '').match(/!|\(|\)|&&|\|\||[\w.]+/g) ?? [];
  let i = 0;
  const atom = () => {
    const t = tokens[i++];
    if (t === '!') return !atom();
    if (t === '(') { const v = or(); i++; return v; }
    return TRUE.has(t);
  };
  const and = () => { let v = atom(); while (tokens[i] === '&&') { i++; const r = atom(); v = v && r; } return v; };
  const or = () => { let v = and(); while (tokens[i] === '||') { i++; const r = and(); v = v || r; } return v; };
  try { return or(); } catch { return false; }
}

/** Drop lines inside "!#if" blocks that do not apply. */
export function applyDirectives(text) {
  const out = [];
  const stack = [];
  for (const line of text.split(/\r?\n/)) {
    const t = line.trim();
    if (t.startsWith('!#if ')) { stack.push(evalIf(t.slice(5))); continue; }
    if (t === '!#else') { if (stack.length) stack.push(!stack.pop()); continue; }
    if (t === '!#endif') { stack.pop(); continue; }
    if (stack.every(Boolean)) out.push(line);
  }
  return out.join('\n');
}

/**
 * Compile the page-fix rules in `text`. Returns
 *   { hosts: { "example.com": [[name, args, not?]] }, families: { "example": [...] }, stats }
 * where "families" are the "example.*" rules, for the same site under any ending.
 */
export function compileScriptlets(text) {
  const rules = [];
  const exceptions = [];
  const stats = { rules: 0, unsupported: {} };
  for (const line of applyDirectives(text).split('\n')) {
    if (!line.includes('+js(') && !line.includes('//scriptlet(')) continue;
    const r = parseLine(line);
    if (!r) continue;
    if (r.unsupported !== undefined) { stats.unsupported[r.unsupported] = (stats.unsupported[r.unsupported] ?? 0) + 1; continue; }
    if (r.exception) { exceptions.push(r); continue; }
    if (!r.hosts.length) continue; // a fix for every site is too blunt; lists rarely use them
    rules.push(r);
  }
  const key = (name, args) => name + '\u0000' + args.join('\u0000');
  const off = new Map(); // host -> Set of keys, or '*' for all
  for (const e of exceptions) {
    for (const h of e.hosts.length ? e.hosts : ['*']) {
      if (!off.has(h)) off.set(h, new Set());
      off.get(h).add(e.name === '' ? '*' : key(e.name, e.args));
    }
  }
  const isOff = (h, k) => {
    const s = off.get(h);
    const all = off.get('*');
    return !!(s && (s.has('*') || s.has(k))) || !!(all && all.has(k));
  };
  const hosts = {};
  const families = {};
  for (const r of rules) {
    const k = key(r.name, r.args);
    for (const h of r.hosts) {
      if (isOff(h, k)) continue;
      const family = h.endsWith('.*');
      const bucket = family ? families : hosts;
      const at = family ? h.slice(0, -2) : h;
      const entry = r.not.length ? [r.name, r.args, r.not] : [r.name, r.args];
      (bucket[at] ??= []).push(entry);
      stats.rules++;
    }
  }
  // Same fix listed twice for a site (lists overlap): keep one.
  for (const bucket of [hosts, families]) {
    for (const h of Object.keys(bucket)) {
      const seen = new Set();
      bucket[h] = bucket[h].filter(([n, a, not]) => { const kk = key(n, a) + (not ? '\u0001' + not.join() : ''); if (seen.has(kk)) return false; seen.add(kk); return true; });
    }
  }
  return { hosts, families, stats };
}

/**
 * Split the compiled data into `count` files by site, so each page loads only
 * one small file. Each shard lists the match patterns that load it. Sites
 * named only as "example.*" go in their own file, loaded on every page.
 */
export function shardScriptlets({ hosts, families }, count = 16) {
  const shards = Array.from({ length: count }, () => ({ hosts: {}, matches: [] }));
  const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  for (const [h, list] of Object.entries(hosts)) {
    // Match patterns cannot hold every host spelling; skip the odd ones.
    if (!/^[a-z0-9.-]+$/.test(h) || h.startsWith('.') || h.endsWith('.')) continue;
    const s = shards[hash(h) % count];
    s.hosts[h] = list;
    s.matches.push(`*://${h}/*`, `*://*.${h}/*`);
  }
  return { shards: shards.filter((s) => s.matches.length), families };
}

/** The file a shard ships as: it hands its data to the engine, which runs next. */
export function shardFile(data) {
  return `self.__tracewallFixes=${JSON.stringify(data)};\n`;
}
