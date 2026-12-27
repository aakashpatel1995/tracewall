// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Addresses of Tracewall's own pages.

export const SITE = 'https://tracewall.azee.ca/';
export const WELCOME_PAGE = 'src/welcome/welcome.html';

// The site's language folders ('' = English). Chinese is Simplified only.
const SITE_LANGS = ['de', 'es', 'fr', 'hi', 'id', 'it', 'ja', 'ko', 'pt-br', 'ru', 'tr', 'zh-cn'];

/** The site folder for a browser UI language such as "pt-BR", "de" or "zh-TW". */
export function siteLang(uiLanguage = 'en') {
  const lang = String(uiLanguage).toLowerCase().replace('_', '-');
  if (lang === 'pt' || lang.startsWith('pt-')) return 'pt-br';
  if (lang === 'zh' || lang === 'zh-cn' || lang === 'zh-hans' || lang === 'zh-sg') return 'zh-cn';
  const base = lang.split('-')[0];
  return SITE_LANGS.includes(base) ? base : '';
}

/** The goodbye page opened when Tracewall is removed. It carries only the language. */
export const goodbyeUrl = (uiLanguage) => `${SITE}${siteLang(uiLanguage) ? `${siteLang(uiLanguage)}/` : ''}bye/`;
