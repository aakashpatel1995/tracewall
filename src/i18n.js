// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Translations. Every piece of text the user sees lives in
// _locales/<language>/messages.json and is looked up here; Chrome picks the
// language from the browser's settings and falls back to English.
//
//   t('popup_exemptSite')                      plain text
//   t('history_rowCount', name, n)             with $1, $2 … filled in (strings)
//   tp('popup_blockedCount', n)                plural: picks popup_blockedCount_one,
//                                              _few, _many … for the language, falling back
//                                              to _other; $1 is n, formatted for the language
//   localize(document)                         fills elements marked data-i18n="key",
//                                              and attributes with data-i18n-title,
//                                              data-i18n-aria-label, data-i18n-placeholder
//   num(1234)                                  "1,234" / "1.234" / "1 234" for the language
//
// Outside Chrome (unit tests) there is no chrome.i18n, so tests pass the English
// messages to setMessages() first.

let fallback = null;

/** For tests: use these messages ({ key: { message } }) when chrome.i18n is missing. */
export function setMessages(messages) {
  fallback = messages;
}

// Messages name Chrome; Firefox users read Firefox instead. The name is
// written the same way in every language.
const IN_FIREFOX = Boolean(globalThis.navigator?.userAgent?.includes('Firefox/'));
const forBrowser = (message) => (IN_FIREFOX ? message.replace(/Chrome/g, 'Firefox') : message);

const chromeI18n = () => globalThis.chrome?.i18n?.getMessage ? globalThis.chrome.i18n : null;

/** The language the UI is shown in, e.g. "en-US", "pt-BR", "ja". */
export const uiLocale = () => chromeI18n()?.getUILanguage?.() ?? 'en';

/** Format a number for the UI language. */
export const num = (value, options) => Number(value).toLocaleString(uiLocale(), options);

function lookup(key, subs) {
  const i18n = chromeI18n();
  if (i18n) {
    const message = i18n.getMessage(key, subs);
    return message === '' ? null : forBrowser(message);
  }
  const raw = fallback?.[key]?.message;
  if (raw == null) return null;
  return raw.replace(/\$(\d)/g, (_, i) => subs[i - 1] ?? '').replace(/\$\$/g, '$');
}

/** The message for key, with $1… replaced by subs. Missing keys show the key, so they are easy to spot. */
export function t(key, ...subs) {
  return lookup(key, subs.map(String)) ?? key;
}

/** A plural message: key_one / key_few / key_many / key_other …, with $1 = n formatted and $2… = subs. */
export function tp(key, n, ...subs) {
  const all = [num(n), ...subs.map(String)];
  const category = new Intl.PluralRules(uiLocale()).select(n);
  return lookup(`${key}_${category}`, all) ?? lookup(`${key}_other`, all) ?? key;
}

/** Translate the static text of a page. */
export function localize(root = document) {
  for (const el of root.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
  for (const attr of ['title', 'aria-label', 'placeholder', 'alt']) {
    const data = `data-i18n-${attr}`;
    for (const el of root.querySelectorAll(`[${data}]`)) el.setAttribute(attr, t(el.getAttribute(data)));
  }
  if (root.documentElement) {
    root.documentElement.lang = uiLocale();
    const title = root.querySelector('title[data-i18n]');
    if (title) root.title = t(title.dataset.i18n);
  }
}
