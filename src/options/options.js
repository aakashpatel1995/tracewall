// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Exempt sites and pages: view, add and remove what Tracewall leaves alone.
// Two lists live in chrome.storage.local:
//   "allowlist"    whole sites, as bare domains      ("example.com")
//   "exemptPages"  single pages, without query string ("https://example.com/article")
// The service worker turns them into rules (see applyState in src/background.js).

import { pageKey } from '../exempt.js';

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
      label.textContent = kind === 'site' ? 'Whole site' : 'This page only';
      name.append(label);

      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'btn';
      remove.textContent = 'Remove';
      remove.setAttribute('aria-label', `Remove ${value}`);
      remove.addEventListener('click', async () => {
        remove.disabled = true;
        const current = (await getLists())[kind];
        if (!(await save(kind, current.filter((v) => v !== value)))) showError('Could not remove that entry. Try again.');
      });

      li.append(name, remove);
      return li;
    }),
  );
  if (!entries.length) {
    const li = document.createElement('li');
    li.className = 'empty';
    li.textContent = 'Nothing is exempt yet.';
    listEl.append(li);
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  const entry = parseEntry(input.value);
  if (!entry) {
    showError('Enter a site such as example.com, or a page such as example.com/article.');
    return;
  }
  const current = (await getLists())[entry.kind];
  if (current.includes(entry.value)) {
    showError(`${entry.value} is already exempt.`);
    return;
  }
  if (await save(entry.kind, [...current, entry.value])) {
    input.value = '';
    showError('');
  } else {
    showError('Could not save that entry. Try again.');
  }
});

// Stay in step with changes made from the popup.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && ('allowlist' in changes || 'exemptPages' in changes)) render();
});

render();
