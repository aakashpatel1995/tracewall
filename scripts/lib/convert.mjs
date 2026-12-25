// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Converts Adblock Plus filter syntax (the format EasyList uses) into the two
// things a Manifest V3 extension can act on:
//
//   1. declarativeNetRequest (DNR) rules  -> the browser blocks the request
//   2. CSS selectors                      -> we hide leftover ad containers
//
// Filter syntax reference: https://help.adblockplus.org/hc/en-us/articles/360062733293
// DNR reference: https://developer.chrome.com/docs/extensions/reference/api/declarativeNetRequest

// ABP option name -> DNR resource type
const TYPE_MAP = {
  script: 'script',
  image: 'image',
  stylesheet: 'stylesheet',
  css: 'stylesheet',
  object: 'object',
  xmlhttprequest: 'xmlhttprequest',
  xhr: 'xmlhttprequest',
  subdocument: 'sub_frame',
  frame: 'sub_frame',
  document: 'main_frame',
  doc: 'main_frame',
  ping: 'ping',
  beacon: 'ping',
  websocket: 'websocket',
  media: 'media',
  font: 'font',
  other: 'other',
};

export const PRIORITY = { block: 1, allow: 2, important: 3 };

const OPTIONS_RE = /\$(~?[\w-]+(=[^,]*)?)(,~?[\w-]+(=[^,]*)?)*$/;
const ASCII_RE = /^[\x21-\x7e]*$/;
const DOMAIN_RE = /^([a-z0-9-]+\.)+[a-z0-9-]+$/;
const PURE_HOST_RE = /^\|\|((?:[a-z0-9-]+\.)+[a-z0-9-]+)\^$/;

// Procedural / scriptlet syntax that plain CSS cannot express.
const UNSUPPORTED_SELECTOR_RE =
  /:-abp-|:contains\(|:has-text\(|:matches-css|:xpath\(|:upward\(|:remove\(|:style\(|:matches-path\(|:min-text-length\(|:watch-attr\(|\+js\(|[{}]/;

/** Classify one line of a filter list. */
export function classify(line) {
  line = line.trim();
  if (!line || line.startsWith('!') || line.startsWith('[')) return 'comment';
  if (/#[@?$%]?#/.test(line)) return 'cosmetic';
  return 'network';
}

function parseDomainList(value) {
  const include = [];
  const exclude = [];
  for (let d of value.split('|')) {
    const negated = d.startsWith('~');
    if (negated) d = d.slice(1);
    d = d.toLowerCase();
    if (!DOMAIN_RE.test(d)) return null; // wildcards, regex, unicode: not expressible
    (negated ? exclude : include).push(d);
  }
  return { include, exclude };
}

/**
 * Convert one network filter to a DNR rule (without an id).
 * Returns null when the filter uses something DNR cannot express.
 */
export function toDnrRule(filter) {
  filter = filter.trim();
  const exception = filter.startsWith('@@');
  let pattern = exception ? filter.slice(2) : filter;

  let options = [];
  const m = pattern.match(OPTIONS_RE);
  if (m) {
    options = pattern.slice(m.index + 1).split(',');
    pattern = pattern.slice(0, m.index);
  }

  // /regex/ filters: DNR has regexFilter, but with strict limits. Skipped for now.
  if (pattern.length > 1 && pattern.startsWith('/') && pattern.endsWith('/')) return null;
  if (!ASCII_RE.test(pattern)) return null;

  pattern = pattern.replace(/\*+/g, '*').replace(/^\*/, '').replace(/\*$/, '');
  if (pattern.startsWith('||*')) return null;

  const condition = {};
  const types = new Set();
  const excludedTypes = new Set();
  let important = false;
  let csp = null; // value of a $csp option; '' when it has none

  for (const raw of options) {
    const negated = raw.startsWith('~');
    const [name, value] = (negated ? raw.slice(1) : raw).split(/=(.*)/s);
    const key = name.toLowerCase();

    if (key in TYPE_MAP) {
      (negated ? excludedTypes : types).add(TYPE_MAP[key]);
    } else if (key === 'third-party' || key === '3p') {
      condition.domainType = negated ? 'firstParty' : 'thirdParty';
    } else if (key === 'first-party' || key === '1p') {
      condition.domainType = negated ? 'thirdParty' : 'firstParty';
    } else if (key === 'domain' || key === 'from') {
      const domains = value && parseDomainList(value);
      if (!domains) return null;
      if (domains.include.length) condition.initiatorDomains = domains.include;
      if (domains.exclude.length) condition.excludedInitiatorDomains = domains.exclude;
    } else if (key === 'match-case') {
      condition.isUrlFilterCaseSensitive = true;
    } else if (key === 'important') {
      important = true;
    } else if (key === 'csp' && !negated) {
      csp = value ?? '';
    } else if (key === 'all') {
      // every resource type: the DNR default
    } else {
      // popup, redirect, removeparam, generichide, ... not handled yet
      return null;
    }
  }

  if (pattern) condition.urlFilter = pattern;

  // A rule with no pattern and no narrowing condition would match everything.
  if (!pattern && !condition.initiatorDomains) return null;

  if (csp !== null) return cspRule(exception, csp, condition, important);

  let action = exception ? 'allow' : 'block';
  if (exception && types.has('main_frame')) {
    // "@@||site.com^$document" means "turn blocking off on this page".
    action = 'allowAllRequests';
    condition.resourceTypes = ['main_frame', 'sub_frame'];
  } else if (types.size) {
    const list = [...types].filter((t) => !excludedTypes.has(t));
    if (!list.length) return null;
    condition.resourceTypes = list;
  } else if (excludedTypes.size) {
    condition.excludedResourceTypes = [...excludedTypes];
  }

  return {
    priority: exception ? PRIORITY.allow : important ? PRIORITY.important : PRIORITY.block,
    action: { type: action },
    condition,
  };
}

/**
 * "$csp=..." filters add a Content-Security-Policy header to a page, which
 * stops inline ad scripts that have no URL to block. DNR can do this with a
 * modifyHeaders rule. An exception ("@@...$csp") becomes an allow rule on the
 * document, which outranks the header rule.
 */
function cspRule(exception, value, condition, important) {
  if (!exception && !value) return null;
  // CSP applies to a document, and a top-level document has no initiator, so
  // "$domain=" has to be matched against the document's own URL instead.
  if (condition.initiatorDomains) condition.requestDomains = condition.initiatorDomains;
  if (condition.excludedInitiatorDomains) condition.excludedRequestDomains = condition.excludedInitiatorDomains;
  delete condition.initiatorDomains;
  delete condition.excludedInitiatorDomains;
  condition.resourceTypes = ['main_frame', 'sub_frame'];

  if (exception) return { priority: PRIORITY.allow, action: { type: 'allow' }, condition };
  return {
    priority: important ? PRIORITY.important : PRIORITY.block,
    action: {
      type: 'modifyHeaders',
      responseHeaders: [{ header: 'content-security-policy', operation: 'append', value }],
    },
    condition,
  };
}

/**
 * Parse a cosmetic filter such as "example.com##.ad" or "##.banner-ad".
 * Returns null when it cannot be expressed as plain CSS.
 */
export function parseCosmetic(line) {
  const m = line.trim().match(/^(.*?)(#@#|#\?#|#\$#|#%#|##)(.+)$/);
  if (!m) return null;
  const [, domainPart, separator, selector] = m;
  if (separator !== '##' && separator !== '#@#') return null;
  if (!isPlainSelector(selector)) return null;

  const domains = parseCosmeticDomains(domainPart);
  if (!domains) return null;
  return { domains, selector, exception: separator === '#@#' };
}

// "^" starts a uBlock Origin HTML filter, which is not CSS.
function isPlainSelector(selector) {
  return !UNSUPPORTED_SELECTOR_RE.test(selector) && !selector.startsWith('^');
}

function parseCosmeticDomains(domainPart) {
  const domains = [];
  if (!domainPart) return domains;
  for (const d of domainPart.split(',')) {
    const domain = d.trim().toLowerCase();
    if (!DOMAIN_RE.test(domain)) return null; // "~negated" and "site.*" entries
    domains.push(domain);
  }
  return domains;
}

/**
 * Parse a uBlock Origin style filter such as
 * "example.com##body:style(overflow: auto !important)". Cookie lists use these
 * to undo the scroll lock a consent banner puts on the page. Returns null for
 * anything else, or when the declarations could escape the CSS rule.
 */
export function parseStyleRule(line) {
  const m = line.trim().match(/^(.*?)##(.+?):style\((.+)\)$/);
  if (!m) return null;
  const [, domainPart, selector, style] = m;
  if (!isPlainSelector(selector)) return null;
  if (/[{}]|url\(|\\|@import|expression\(/i.test(style)) return null;

  const domains = parseCosmeticDomains(domainPart);
  if (!domains) return null;
  return { domains, selector, style: style.trim() };
}

/**
 * Build the CSS for a list that ships as its own switchable bundle: hiding
 * rules from `cosmetics` (exceptions applied as in buildCosmetics) plus the
 * `styleRules` from parseStyleRule. Returns
 *   css      - generic rules applied on every site
 *   specific - { "example.com": ["sel{...}", ...] }, already rendered
 */
export function buildCssBundle(cosmetics, styleRules = []) {
  const { generic, specific } = buildCosmetics(cosmetics);
  const hide = (selector) => `${selector}{display:none!important}`;
  const css = generic.map(hide);
  const table = new Map(Object.entries(specific).map(([domain, sels]) => [domain, new Set(sels.map(hide))]));

  for (const { domains, selector, style } of styleRules) {
    const rule = `${selector}{${style}}`;
    if (!domains.length) css.push(rule);
    for (const domain of domains) {
      if (!table.has(domain)) table.set(domain, new Set());
      table.get(domain).add(rule);
    }
  }

  const specificObject = {};
  for (const [domain, rules] of [...table].sort(([a], [b]) => a.localeCompare(b))) {
    specificObject[domain] = [...rules];
  }
  return { css: [...new Set(css)].join('\n') + '\n', specific: specificObject };
}

/**
 * Many filters are just "||ads.example.com^". Instead of one DNR rule each,
 * fold every such filter with identical options into a single rule that uses
 * `requestDomains`. This cuts the rule count dramatically.
 */
export function mergeHostRules(rules) {
  const merged = [];
  const groups = new Map();
  for (const rule of rules) {
    const host = rule.condition.urlFilter?.match(PURE_HOST_RE)?.[1];
    if (!host || rule.condition.isUrlFilterCaseSensitive || rule.condition.requestDomains) {
      merged.push(rule);
      continue;
    }
    const { urlFilter, ...rest } = rule.condition;
    const key = JSON.stringify([rule.priority, rule.action, rest]);
    let group = groups.get(key);
    if (!group) {
      group = { ...rule, condition: { ...rest, requestDomains: [] } };
      groups.set(key, group);
      merged.push(group);
    }
    group.condition.requestDomains.push(host);
  }
  for (const group of groups.values()) {
    group.condition.requestDomains = [...new Set(group.condition.requestDomains)];
  }
  return merged;
}

/** Compile the full text of a filter list. */
export function compile(text) {
  const rules = [];
  const cosmetics = [];
  const stats = { network: 0, networkSkipped: 0, cosmetic: 0, cosmeticSkipped: 0 };

  for (const line of text.split(/\r?\n/)) {
    const kind = classify(line);
    if (kind === 'network') {
      const rule = toDnrRule(line);
      if (rule) {
        rules.push(rule);
        stats.network++;
      } else {
        stats.networkSkipped++;
      }
    } else if (kind === 'cosmetic') {
      const cosmetic = parseCosmetic(line);
      if (cosmetic) {
        cosmetics.push(cosmetic);
        stats.cosmetic++;
      } else {
        stats.cosmeticSkipped++;
      }
    }
  }

  const merged = mergeHostRules(rules).map((rule, i) => ({ id: i + 1, ...rule }));
  return { rules: merged, cosmetics, stats };
}

/**
 * Split cosmetic filters into:
 *   generic  - selectors hidden on every site
 *   specific - { "example.com": [selectors] } hidden only there
 *
 * Exceptions ("#@#") are handled conservatively: a generic selector that any
 * site has an exception for is dropped everywhere, so we never break a page.
 */
export function buildCosmetics(cosmetics) {
  const generic = new Set();
  const specific = new Map();

  for (const { domains, selector, exception } of cosmetics) {
    if (exception) continue;
    if (!domains.length) generic.add(selector);
    for (const domain of domains) {
      if (!specific.has(domain)) specific.set(domain, new Set());
      specific.get(domain).add(selector);
    }
  }

  for (const { domains, selector, exception } of cosmetics) {
    if (!exception) continue;
    generic.delete(selector);
    for (const domain of domains) specific.get(domain)?.delete(selector);
  }

  const specificObject = {};
  for (const [domain, selectors] of [...specific].sort(([a], [b]) => a.localeCompare(b))) {
    if (selectors.size) specificObject[domain] = [...selectors];
  }
  return { generic: [...generic], specific: specificObject };
}

/** One rule per selector, so a single invalid selector cannot void the rest. */
export function selectorsToCss(selectors) {
  return selectors.map((s) => `${s}{display:none!important}`).join('\n') + '\n';
}
