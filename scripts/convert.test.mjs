// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  classify,
  toDnrRule,
  parseCosmetic,
  mergeHostRules,
  buildCosmetics,
  buildCssBundle,
  parseStyleRule,
  compile,
} from './lib/convert.mjs';

test('classify', () => {
  assert.equal(classify('! comment'), 'comment');
  assert.equal(classify('[Adblock Plus 2.0]'), 'comment');
  assert.equal(classify('||ads.example.com^'), 'network');
  assert.equal(classify('example.com##.ad'), 'cosmetic');
  assert.equal(classify('example.com#@#.ad'), 'cosmetic');
});

test('plain block rule', () => {
  assert.deepEqual(toDnrRule('||ads.example.com^'), {
    priority: 1,
    action: { type: 'block' },
    condition: { urlFilter: '||ads.example.com^' },
  });
});

test('options: third-party, types, domains', () => {
  const rule = toDnrRule('/banner/*$script,third-party,domain=a.com|~b.a.com');
  assert.deepEqual(rule.condition, {
    urlFilter: '/banner/',
    domainType: 'thirdParty',
    initiatorDomains: ['a.com'],
    excludedInitiatorDomains: ['b.a.com'],
    resourceTypes: ['script'],
  });
});

test('negated types become excludedResourceTypes', () => {
  const rule = toDnrRule('||x.com^$~image,~script');
  assert.deepEqual(rule.condition.excludedResourceTypes, ['image', 'script']);
  assert.equal(rule.condition.resourceTypes, undefined);
});

test('exceptions', () => {
  assert.equal(toDnrRule('@@||good.com/ads.js$script').action.type, 'allow');
  const page = toDnrRule('@@||good.com^$document');
  assert.equal(page.action.type, 'allowAllRequests');
  assert.deepEqual(page.condition.resourceTypes, ['main_frame', 'sub_frame']);
});

test('unsupported filters are skipped', () => {
  assert.equal(toDnrRule('/ads[0-9]+\\.js/'), null);
  assert.equal(toDnrRule('||x.com^$popup'), null);
  assert.equal(toDnrRule('||x.com^$domain=example.*'), null);
  assert.equal(toDnrRule('$script'), null);
  assert.equal(toDnrRule('||*ads^'), null);
});

test('a "$" inside the URL is not mistaken for options', () => {
  assert.equal(toDnrRule('/ad$banner/x.').condition.urlFilter, '/ad$banner/x.');
});

test('cosmetic parsing', () => {
  assert.deepEqual(parseCosmetic('##.ad-box'), { domains: [], selector: '.ad-box', exception: false });
  assert.deepEqual(parseCosmetic('a.com,b.com##div#x'), {
    domains: ['a.com', 'b.com'],
    selector: 'div#x',
    exception: false,
  });
  assert.equal(parseCosmetic('a.com#@#.ad').exception, true);
  assert.equal(parseCosmetic('a.com#?#div:-abp-has(.x)'), null);
  assert.equal(parseCosmetic('~a.com##.ad'), null);
});

test('host rules with identical options are merged', () => {
  const rules = ['||a.com^', '||b.com^', '||c.com^$third-party', '||d.com/path'].map(toDnrRule);
  const merged = mergeHostRules(rules);
  assert.equal(merged.length, 3);
  assert.deepEqual(merged[0].condition, { requestDomains: ['a.com', 'b.com'] });
  assert.deepEqual(merged[1].condition, { domainType: 'thirdParty', requestDomains: ['c.com'] });
});

test('cosmetic exceptions remove selectors', () => {
  const { cosmetics } = compile(['##.ad', '##.banner', 'x.com#@#.ad', 'y.com##.promo', 'y.com#@#.promo'].join('\n'));
  assert.deepEqual(buildCosmetics(cosmetics), { generic: ['.banner'], specific: {} });
});

test('compile assigns unique sequential ids', () => {
  const { rules } = compile('||a.com^\n||b.com^\n/ads.js\n! comment\n');
  assert.deepEqual(rules.map((r) => r.id), [1, 2]);
});

test('$csp becomes a modifyHeaders rule on documents', () => {
  const rule = toDnrRule("||x.com^$csp=script-src 'self' *.cdn.com");
  assert.deepEqual(rule.action, {
    type: 'modifyHeaders',
    responseHeaders: [
      { header: 'content-security-policy', operation: 'append', value: "script-src 'self' *.cdn.com" },
    ],
  });
  assert.deepEqual(rule.condition, { urlFilter: '||x.com^', resourceTypes: ['main_frame', 'sub_frame'] });
});

test('$csp with $domain matches the document URL, and exceptions allow', () => {
  const rule = toDnrRule('$csp=worker-src none,domain=a.com|~b.a.com');
  assert.deepEqual(rule.condition, {
    requestDomains: ['a.com'],
    excludedRequestDomains: ['b.a.com'],
    resourceTypes: ['main_frame', 'sub_frame'],
  });
  assert.equal(toDnrRule('@@||x.com^$csp').action.type, 'allow');
  assert.equal(toDnrRule('||x.com^$csp'), null);
});

test('rules that already have requestDomains are not merged', () => {
  const rules = ['||a.com^$csp=x,domain=b.com', '||c.com^$csp=x,domain=b.com'].map(toDnrRule);
  assert.equal(mergeHostRules(rules).length, 2);
});

test('uBlock Origin HTML filters are not treated as CSS', () => {
  assert.equal(parseCosmetic('a.com##^script:has-text(ad)'), null);
  assert.equal(parseCosmetic('a.com##^.banner'), null);
});

test(':style() rules are parsed for scroll-lock fixes', () => {
  assert.deepEqual(parseStyleRule('a.com,b.com##body,html:style(overflow: auto !important)'), {
    domains: ['a.com', 'b.com'],
    selector: 'body,html',
    style: 'overflow: auto !important',
  });
  assert.equal(parseStyleRule('a.com##.x'), null); // a plain hiding rule
  assert.equal(parseStyleRule('a.com#@#body:style(overflow:auto)'), null);
  assert.equal(parseStyleRule('~a.com##body:style(overflow:auto)'), null);
});

test(':style() rules that could escape the CSS rule are rejected', () => {
  assert.equal(parseStyleRule('a.com##body:style(color:red} * {display:none)'), null);
  assert.equal(parseStyleRule('a.com##body:style(background:url(https://x.com/t.gif))'), null);
  assert.equal(parseStyleRule('a.com##body:style(color:\\7d)'), null);
  assert.equal(parseStyleRule('a.com##^body:style(overflow:auto)'), null);
  assert.equal(parseStyleRule('a.com##div:has-text(x):style(overflow:auto)'), null);
});

test('a separate CSS bundle renders hiding and style rules, with exceptions', () => {
  const { cosmetics } = compile(['##.cookie-bar', '##.gdpr', 'x.com#@#.gdpr', 'y.com##.consent'].join('\n'));
  const styles = [parseStyleRule('y.com##body:style(overflow: auto !important)')];
  assert.deepEqual(buildCssBundle(cosmetics, styles), {
    css: '.cookie-bar{display:none!important}\n',
    specific: { 'y.com': ['.consent{display:none!important}', 'body{overflow: auto !important}'] },
  });
});
