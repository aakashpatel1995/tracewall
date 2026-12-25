// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Messages for unit tests, which run outside Chrome: _locales/<lang>/messages.json.

import { readFileSync } from 'node:fs';

export const loadMessages = (lang) =>
  JSON.parse(readFileSync(new URL(`../../_locales/${lang}/messages.json`, import.meta.url), 'utf8'));

export const loadEnglishMessages = () => loadMessages('en');
