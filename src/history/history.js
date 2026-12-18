// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { loadTrackers, lookupTracker } from '../trackers.js';

const HISTORY_PREFIX = 'history:'; // one storage key per day, see src/blocklog.js
const TOP_LIMIT = 100;
const PAGE_SIZE = 500;

const summary = document.getElementById('summary');
const companiesBody = document.getElementById('companies');
const topBody = document.getElementById('top');
const recentBody = document.getElementById('recent');
const filterInput = document.getElementById('filter');
const moreButton = document.getElementById('more');

const trackers = await loadTrackers();
const ownerOf = (host) => {
  const match = lookupTracker(trackers, host);
  return match ? `${match.company} · ${match.category}` : '—';
};

let rows = []; // every stored row, newest first
let shown = PAGE_SIZE;

function row(cells) {
  const tr = document.createElement('tr');
  for (const [text, className] of cells) {
    const td = document.createElement('td');
    td.textContent = text; // textContent, never innerHTML: domains come from web pages
    if (className) td.className = className;
    tr.append(td);
  }
  return tr;
}

function emptyRow(columns, text) {
  const tr = row([[text, 'empty']]);
  tr.firstChild.colSpan = columns;
  return tr;
}

function renderRecent() {
  const query = filterInput.value.trim().toLowerCase();
  const matching = query
    ? rows.filter((e) => e.site.includes(query) || e.host.includes(query) || e.owner.toLowerCase().includes(query))
    : rows;
  const visible = matching.slice(0, shown);

  recentBody.replaceChildren(
    ...(visible.length
      ? visible.map((e) =>
          row([
            [new Date(e.t).toLocaleString(), 'num'],
            [e.site || '(unknown)'],
            [e.host],
            [e.owner],
            [e.n.toLocaleString(), 'num'],
          ]),
        )
      : [emptyRow(5, query ? 'No matches.' : 'Nothing blocked yet.')]),
  );

  const remaining = matching.length - visible.length;
  moreButton.hidden = remaining <= 0;
  moreButton.textContent = `Show more (${remaining.toLocaleString()} left)`;
}

async function load() {
  const all = await chrome.storage.local.get(null);
  const { stats } = all;

  rows = Object.keys(all)
    .filter((key) => key.startsWith(HISTORY_PREFIX))
    .sort()
    .reverse()
    .flatMap((key) => all[key])
    .map((e) => ({ ...e, owner: ownerOf(e.host) }));

  summary.textContent = stats?.total
    ? `Counting since ${new Date(stats.since).toLocaleDateString()}. Stored only on this device.`
    : 'No requests blocked yet. Browse a few pages and come back.';

  const byCount = (a, b) => b[1] - a[1];
  const domains = Object.entries(stats?.domains ?? {}).sort(byCount);

  // Add up the per-domain totals by owning company. Domains with no known
  // owner are left out of this table; they still appear in the tables below.
  const companyTotals = new Map();
  for (const [host, n] of domains) {
    const company = lookupTracker(trackers, host)?.company;
    if (company) companyTotals.set(company, (companyTotals.get(company) ?? 0) + n);
  }
  const companies = [...companyTotals].sort(byCount).slice(0, TOP_LIMIT);

  document.getElementById('stat-total').textContent = (stats?.total ?? 0).toLocaleString();
  document.getElementById('stat-domains').textContent = domains.length.toLocaleString();
  document.getElementById('stat-companies').textContent = companyTotals.size.toLocaleString();

  const most = companies[0]?.[1] ?? 1;
  companiesBody.replaceChildren(
    ...(companies.length
      ? companies.map(([company, n]) => {
          const tr = row([[company, 'bar'], [n.toLocaleString(), 'num']]);
          tr.firstChild.style.setProperty('--share', `${(n / most) * 100}%`); // bar length
          return tr;
        })
      : [emptyRow(2, 'No known companies yet.')]),
  );
  topBody.replaceChildren(
    ...(domains.length
      ? domains.slice(0, TOP_LIMIT).map(([host, n]) => row([[host], [ownerOf(host)], [n.toLocaleString(), 'num']]))
      : [emptyRow(3, 'Nothing blocked yet.')]),
  );

  renderRecent();
}

filterInput.addEventListener('input', () => {
  shown = PAGE_SIZE;
  renderRecent();
});

moreButton.addEventListener('click', () => {
  shown += PAGE_SIZE;
  renderRecent();
});

document.getElementById('clear').addEventListener('click', async () => {
  const keys = Object.keys(await chrome.storage.local.get(null));
  await chrome.storage.local.remove(keys.filter((k) => k === 'stats' || k.startsWith(HISTORY_PREFIX)));
});

// "Keep history" switch. When off, src/blocklog.js stops writing history and totals.
const keep = document.getElementById('keep');
keep.checked = (await chrome.storage.local.get('historyEnabled')).historyEnabled ?? true;
keep.addEventListener('change', () => chrome.storage.local.set({ historyEnabled: keep.checked }));

// Update live while the page is open.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && Object.keys(changes).some((k) => k === 'stats' || k.startsWith(HISTORY_PREFIX))) load();
});

load();
