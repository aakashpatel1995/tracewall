// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Pop-up filters ("$popup") from EasyList, for src/popups.js. Chrome's
// declarativeNetRequest cannot act on new tabs a page opens, so these are
// kept apart and matched by the background script instead.
//
// Output, rules/popups.json:
//   { domains: ["ads.example", ...],          // "||ads.example^$popup": the host or a subdomain
//     rules: [{ re, tp?, inc?, exc? }, ...],  // any other pattern, as a regular expression
//     exceptions: [{ re, tp?, inc?, exc? }] } // "@@...$popup": never close these
// tp: only when the pop-up goes to another site than the page that opened it.
// inc / exc: only (or never) when opened from these sites.

const escape = (s) => s.replace(/[.+?${}()[\]\\/]/g, '\\$&');

/** An Adblock Plus address pattern as a regular expression source. */
export function patternToRegex(pattern) {
  let p = pattern;
  let start = '';
  let end = '';
  if (p.startsWith('||')) {
    start = '^[a-z][a-z0-9+.-]*://(?:[^/?#]*\\.)?';
    p = p.slice(2);
  } else if (p.startsWith('|')) {
    start = '^';
    p = p.slice(1);
  }
  if (p.endsWith('|')) {
    end = '$';
    p = p.slice(0, -1);
  }
  const body = p
    .split('*')
    .map((part) => part.split('^').map(escape).join('(?:[^\\w.%-]|$)'))
    .join('.*');
  return start + body + end;
}

/** One "$popup" filter line, or null if it is not one we can use. */
export function parsePopupFilter(line) {
  let text = line.trim();
  if (!text || text.startsWith('!') || text.includes('##') || text.includes('#@#') || text.includes('#?#')) return null;
  const exception = text.startsWith('@@');
  if (exception) text = text.slice(2);
  const dollar = text.lastIndexOf('$');
  if (dollar < 0) return null;
  const pattern = text.slice(0, dollar);
  const options = text.slice(dollar + 1).split(',');
  if (!options.includes('popup')) return null;
  if (!pattern || pattern.startsWith('/') && pattern.endsWith('/') && pattern.length > 1) return null; // regex filters: skipped
  const rule = {};
  for (const option of options) {
    const [key, value] = option.split('=');
    if (key === 'popup') continue;
    if (key === 'third-party' || key === '3p') rule.tp = true;
    else if (key === '~third-party' || key === 'first-party' || key === '1p') return null; // same-site pop-ups: leave alone
    else if ((key === 'domain' || key === 'from') && value) {
      for (const d of value.split('|')) {
        if (d.startsWith('~')) (rule.exc ??= []).push(d.slice(1).toLowerCase());
        else (rule.inc ??= []).push(d.toLowerCase());
      }
    } else if (['match-case', 'important', 'all', 'document', 'subdocument', 'doc'].includes(key)) {
      // no effect here
    } else {
      return null; // an option we do not understand: safer to skip the filter
    }
  }
  // "||host^$popup" with nothing else: a plain host, matched quickly.
  const plain = /^\|\|([a-z0-9.-]+)\^?$/i.exec(pattern);
  if (plain && !exception && !rule.tp && !rule.inc && !rule.exc) return { domain: plain[1].toLowerCase() };
  rule.re = patternToRegex(pattern);
  return exception ? { exception: rule } : { rule };
}

/** All "$popup" filters in a list's text. */
export function compilePopups(text) {
  const domains = new Set();
  const rules = [];
  const exceptions = [];
  for (const line of text.split('\n')) {
    const parsed = parsePopupFilter(line);
    if (!parsed) continue;
    if (parsed.domain) domains.add(parsed.domain);
    else if (parsed.rule) rules.push(parsed.rule);
    else exceptions.push(parsed.exception);
  }
  return { domains: [...domains].sort(), rules, exceptions };
}
