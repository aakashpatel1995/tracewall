// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The welcome page, opened once when Tracewall is installed. It loads
// nothing from the internet.

import { localize, setMessages, t } from '../i18n.js';

// Opened outside the extension (a preview): use the English texts.
if (!globalThis.chrome?.i18n) setMessages(await (await fetch('../../_locales/en/messages.json')).json());

localize(document);
document.getElementById('broke').textContent = t('welcome_broke', t('popup_exemptSite'));

// Phones have no toolbar to pin to.
if (/Android/.test(navigator.userAgent)) document.getElementById('step1').textContent = t('welcome_step1Mobile');

// Put the last word of the headline in volt ("The wall is *up.*").
const h1 = document.getElementById('h1');
const words = h1.textContent.trim().split(' ');
const last = document.createElement('em');
last.textContent = words.pop(); // a headline without spaces (Japanese, Chinese) is highlighted whole
h1.textContent = words.length ? `${words.join(' ')} ` : '';
h1.append(last);
