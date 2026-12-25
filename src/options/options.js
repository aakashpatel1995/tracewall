// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Exempt sites and pages: view, add and remove what Tracewall leaves alone.
// Two lists live in chrome.storage.local:
//   "allowlist"    whole sites, as bare domains      ("example.com")
//   "exemptPages"  single pages, without query string ("https://example.com/article")
// The service worker turns them into rules (see applyState in src/background.js).

import { pageKey } from '../exempt.js';
import { t, localize } from '../i18n.js';

localize(document);

// The heading keeps the Trace<b>wall</b> wordmark; the words around it come from the message.
{
  const heading = document.getElementById('heading');
  const wordmark = heading.querySelector('.wordmark');
  const marker = '\u0001';
  const [before = '', after = ''] = t('options_heading', marker).split(marker);
  heading.replaceChildren(before, wordmark, after);
}

const form = document.getElementById('add-form');
const input = document.getElementById('site');
const errorEl = document.getElementById('error');
const listEl = document.getElementById('sites');

const DOMAIN_RE = /^([a-z0-9-]+\.)+[a-z0-9-]+$/;

/**
 * Work out what the user typed.
 *   "https://www.Example.com/"      -> { kind: 'site', value: 'example.com' }
 *   "example.com/some/article?x=1"  -> { kind: 'page', value: 'https://example.com/some/article' }
 */
function parseEntry(text) {
  const value = text.trim();
  if (!value) return null;
  let url;
  try {
    url = new URL(value.includes('://') ? value : `https://${value}`);
  } catch {
    return null;
  }
  if (!DOMAIN_RE.test(url.hostname)) return null;
  if (url.pathname === '/') return { kind: 'site', value: url.hostname.replace(/^www\./, '') };
  const page = pageKey(url.href);
  return page ? { kind: 'page', value: page } : null;
}

async function getLists() {
  const { allowlist = [], exemptPages = [] } = await chrome.storage.local.get(['allowlist', 'exemptPages']);
  return { site: allowlist, page: exemptPages };
}

/** Save one list through the service worker, so the rules change with it. */
async function save(kind, values) {
  const message =
    kind === 'site' ? { type: 'setAllowlist', allowlist: values } : { type: 'setExemptPages', pages: values };
  const response = await chrome.runtime.sendMessage(message).catch(() => null);
  return response?.ok === true;
}

function showError(message) {
  errorEl.textContent = message;
  errorEl.hidden = !message;
}

async function render() {
  const lists = await getLists();
  const entries = [
    ...lists.site.slice().sort().map((value) => ({ kind: 'site', value })),
    ...lists.page.slice().sort().map((value) => ({ kind: 'page', value })),
  ];

  listEl.replaceChildren(
    ...entries.map(({ kind, value }) => {
      const li = document.createElement('li');
      const name = document.createElement('span');
      name.className = 'name';
      name.textContent = value;
      const label = document.createElement('small');
      label.textContent = kind === 'site' ? t('options_wholeSite') : t('options_pageOnly');
      name.append(label);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn';
      remove.textContent = t('options_remove');
      remove.setAttribute('aria-label', t('options_removeLabel', value));
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        const current = (await getLists())[kind];
        if (!(await save(kind, current.filter((v) => v !== value)))) showError(t('options_removeFailed'));
      });

      li.append(name, remove);
      return li;
    }),
  );
  if (!entries.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = t('options_emptyList');
    listEl.append(li);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const entry = parseEntry(input.value);
  if (!entry) {
    showError(t('options_invalidEntry'));
    return;
  }
  const current = (await getLists())[entry.kind];
  if (current.includes(entry.value)) {
    showError(t('options_alreadyExempt', entry.value));
    return;
  }
  if (await save(entry.kind, [...current, entry.value])) {
    input.value = '';
    showError('');
  } else {
    showError(t('options_saveFailed'));
  }
});

// Stay in step with changes made from the popup.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && ('allowlist' in changes || 'exemptPages' in changes)) render();
});

render();
