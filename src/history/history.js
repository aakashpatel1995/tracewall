// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { loadTrackers, lookupTracker } from '../trackers.js';
import { whoFollows } from './follow.js';
import { formatBytes } from '../savings.js';
import { CARD_HEIGHT, CARD_WIDTH, STORE_URL, drawShareCard, shareText } from './share.js';
import { renderShareButtons } from '../share-links.js';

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
  document.getElementById('stat-saved').textContent = `≈ ${formatBytes(stats?.bytes ?? 0)}`;
  // Installs from before 1.2.0 have blocks from before the estimate existed.
  const since = stats?.bytesSince && stats.since && stats.bytesSince - stats.since > 86_400_000 ? stats.bytesSince : null;
  document.getElementById('saved-since').textContent = since
    ? ` Counting since ${new Date(since).toLocaleDateString()}, when this estimate was added.`
    : '';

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
  renderFollow();
}

// --- Who follows you -------------------------------------------------------

const FOLLOW_SHOWN = 10;
const followHeadline = document.getElementById('follow-headline');
const followList = document.getElementById('follow-list');
const followAll = document.getElementById('follow-all');
const periodButtons = [...document.querySelectorAll('#follow .period button[data-days]')];
let followDays = 7;
let followExpanded = false;
let lastReport = { siteCount: 0, companies: [] };
const shareButton = document.getElementById('share');

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text; // never innerHTML: hosts come from web pages
  return node;
}

const plural = (n, word) => `${n.toLocaleString()} ${word}${n === 1 ? '' : 's'}`;

const periodPhrase = (days) =>
  days === 1 ? 'in the last 24 hours' : days === 7 ? 'this week' : `in the last ${days} days`;
const periodLabel = (days) => (days === 1 ? 'LAST 24 HOURS' : days === 7 ? 'THIS WEEK' : `LAST ${days} DAYS`);

function renderFollow() {
  const since = Date.now() - followDays * 86_400_000;
  const { siteCount, companies } = whoFollows(rows, trackers, since);
  const period = periodPhrase(followDays);
  lastReport = { siteCount, companies };
  shareButton.disabled = !companies.length;

  followHeadline.replaceChildren();
  if (!companies.length) {
    followHeadline.textContent = siteCount
      ? `No known tracking company followed you ${period}.`
      : `Nothing blocked ${period} yet. Browse a few sites and come back.`;
  } else {
    const [top] = companies;
    followHeadline.append(
      el('strong', '', companies.length === 1 ? '1 company' : `${companies.length.toLocaleString()} companies`),
      ` tried to follow you across ${plural(siteCount, 'site')} ${period}. `,
      el('strong', '', top.company),
      ` was on ${top.sites.length.toLocaleString()} of them.`,
    );
  }

  const visible = followExpanded ? companies : companies.slice(0, FOLLOW_SHOWN);
  followList.replaceChildren(
    ...visible.map(({ company, categories, sites, blocks }) => {
      const share = siteCount ? sites.length / siteCount : 0;
      const who = el('span', 'who', company);
      who.append(el('small', '', categories.join(', ')));
      const meter = el('span', 'meter');
      const fill = el('span');
      fill.style.width = `${Math.max(share * 100, 2)}%`;
      meter.append(fill);
      const reach = el(
        'span',
        'reach',
        `${sites.length.toLocaleString()} of ${plural(siteCount, 'site')} · ${Math.round(share * 100)}%`,
      );
      reach.title = `${plural(blocks, 'request')} blocked`;

      const summaryEl = el('summary');
      summaryEl.append(who, meter, reach);
      const details = el('details');
      details.append(summaryEl, el('p', 'sites', sites.join(', ')));
      const li = el('li');
      li.append(details);
      return li;
    }),
  );

  followAll.hidden = companies.length <= FOLLOW_SHOWN;
  followAll.textContent = followExpanded ? 'Show top 10' : `Show all ${companies.length.toLocaleString()} companies`;
}

for (const button of periodButtons) {
  button.addEventListener('click', () => {
    followDays = Number(button.dataset.days);
    for (const b of periodButtons) b.setAttribute('aria-pressed', String(b === button));
    renderFollow();
  });
}

// --- Share card ----------------------------------------------------------------

const shareDialog = document.getElementById('share-dialog');
const shareImage = document.getElementById('share-image');
const shareTextArea = document.getElementById('share-text');
const shareStatus = document.getElementById('share-status');
let shareBlob = null;

const iconImage = new Image();
const iconReady = new Promise((resolve) => {
  iconImage.onload = () => resolve(iconImage);
  iconImage.onerror = () => resolve(null);
});
iconImage.src = chrome.runtime.getURL('icons/icon128.png');

async function makeCard() {
  const canvas = document.createElement('canvas');
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  drawShareCard(canvas.getContext('2d'), lastReport, {
    label: periodLabel(followDays),
    period: periodPhrase(followDays),
    icon: await iconReady,
  });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

const say = (text) => {
  shareStatus.textContent = text;
};

shareButton.addEventListener('click', async () => {
  shareBlob = await makeCard();
  if (shareImage.src) URL.revokeObjectURL(shareImage.src);
  shareImage.src = URL.createObjectURL(shareBlob);
  shareTextArea.value = shareText(lastReport, periodPhrase(followDays));
  say('');
  shareDialog.showModal();
});

document.getElementById('share-copy-image').addEventListener('click', async () => {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': shareBlob })]);
    say('Image copied. Paste it into your post.');
  } catch {
    say('Could not copy the image here. Use Download instead.');
  }
});

document.getElementById('share-download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = shareImage.src;
  link.download = 'tracewall-who-follows-me.png';
  link.click();
  say('Image saved to your downloads.');
});

document.getElementById('share-copy-text').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareTextArea.value);
    say('Text copied.');
  } catch {
    shareTextArea.select();
    say('Select the text and copy it.');
  }
});

document.getElementById('share-close').addEventListener('click', () => shareDialog.close());

renderShareButtons(document.getElementById('share-networks'), {
  getImage: async () => shareBlob,
  // The networks get the text without the link; renderShareButtons adds it.
  getText: () => shareTextArea.value.replace(STORE_URL, '').trim(),
  link: STORE_URL,
  say,
});

followAll.addEventListener('click', () => {
  followExpanded = !followExpanded;
  renderFollow();
});

filterInput.addEventListener('input', () => {
  shown = PAGE_SIZE;
  renderRecent();
});

document.getElementById('saved-how').addEventListener('click', () => {
  const explain = document.getElementById('saved-explain');
  explain.hidden = !explain.hidden;
});

moreButton.addEventListener('click', () => {
  shown += PAGE_SIZE;
  renderRecent();
});

document.getElementById('clear').addEventListener('click', async () => {
  const keys = Object.keys(await chrome.storage.local.get(null));
  await chrome.storage.local.remove(
    keys.filter((k) => k === 'stats' || k.startsWith(HISTORY_PREFIX) || k.startsWith('summary:')),
  );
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
