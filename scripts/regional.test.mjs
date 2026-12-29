// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import test from 'node:test';
import assert from 'node:assert/strict';
import { regionalOnly } from './lib/regional.mjs';

test('regional lists: only rules tied to named sites or ad servers', () => {
  const kept = regionalOnly([
    '! comment',
    '[Adblock Plus 2.0]',
    '||adserver.example.cn^',
    '||cdn.example.ru^$third-party',
    '@@||ok.example.jp^',
    '@@||cdn.example.jp^$domain=example.jp',
    '/banner/ad/*',
    '-ad-300x250.',
    '/ads/*$domain=news.example.kr',
    'baidu.com##.ad-box',
    'naver.com#@#.banner',
    '##.adsbox',
    '#@#.sponsor',
    'example.jp#?#div:has(> .pr)',
    '||news.example.ru^$third-party',
    '||mail.example.ru^$domain=news.example.ru',
    'news.example.ru##.promo',
  ].join('\n')).split('\n');
  assert.deepEqual(kept, [
    '||adserver.example.cn^',
    '||cdn.example.ru^$third-party',
    '@@||cdn.example.jp^$domain=example.jp',
    '/ads/*$domain=news.example.kr',
    'baidu.com##.ad-box',
    'example.jp#?#div:has(> .pr)',
    '||mail.example.ru^$domain=news.example.ru',
    'news.example.ru##.promo',
  ]);
  // news.example.ru has hiding rules, so it is a site people visit: the rule
  // blocking it as a whole on other sites is dropped.
});
