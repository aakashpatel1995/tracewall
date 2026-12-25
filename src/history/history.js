// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { loadTrackers, lookupTracker } from '../trackers.js';
import { categoryLabel, whoFollows } from './follow.js';
import { formatBytes } from '../savings.js';
import { CARD_HEIGHT, CARD_WIDTH, STORE_URL, drawShareCard, shareText } from './share.js';
import { renderShareButtons } from '../share-links.js';
import { localize, num, t, tp, uiLocale } from '../i18n.js';

localize(document);

// A message with element placeholders: mark(i) goes into t()/tp() as a
// substitution, and fillRich() swaps each mark for nodes[i]. This keeps one
// whole sentence per message even when part of it is bold.
const mark = (i) => `\u0001${i}\u0001`;
function fillRich(parent, text, nodes) {
  text.split(/\u0001(\d)\u0001/).forEach((part, i) => {
    if (i % 2) parent.append(nodes[Number(part)]);
    else if (part) parent.append(part);
  });
}

// "<Tracewall wordmark> history": the wordmark keeps its markup.
{
  const heading = document.getElementById('heading');
  const wordmark = heading.querySelector('.wordmark');
  heading.replaceChildren();
  fillRich(heading, t('history_heading', mark(0)), [wordmark]);
}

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
  return match ? t('history_owner', match.company, categoryLabel(match.category)) : '—';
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
            [new Date(e.t).toLocaleString(uiLocale()), 'num'],
            [e.site || t('history_unknownSite')],
            [e.host],
            [e.owner],
            [num(e.n), 'num'],
          ]),
        )
      : [emptyRow(5, query ? t('history_noMatches') : t('history_nothingBlocked'))]),
  );

  const remaining = matching.length - visible.length;
  moreButton.hidden = remaining <= 0;
  moreButton.textContent = tp('history_showMore', remaining);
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
    ? t('history_summary', new Date(stats.since).toLocaleDateString(uiLocale()))
    : t('history_summaryEmpty');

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

  document.getElementById('stat-total').textContent = num(stats?.total ?? 0);
  document.getElementById('stat-domains').textContent = num(domains.length);
  document.getElementById('stat-companies').textContent = num(companyTotals.size);
  document.getElementById('stat-saved').textContent = t('history_savedValue', formatBytes(stats?.bytes ?? 0));
  // Installs from before 1.2.0 have blocks from before the estimate existed.
  const since = stats?.bytesSince && stats.since && stats.bytesSince - stats.since > 86_400_000 ? stats.bytesSince : null;
  document.getElementById('saved-since').textContent = since
    ? ` ${t('history_savedSince', new Date(since).toLocaleDateString(uiLocale()))}`
    : '';

  const most = companies[0]?.[1] ?? 1;
  companiesBody.replaceChildren(
    ...(companies.length
      ? companies.map(([company, n]) => {
          const tr = row([[company, 'bar'], [num(n), 'num']]);
          tr.firstChild.style.setProperty('--share', `${(n / most) * 100}%`); // bar length
          return tr;
        })
      : [emptyRow(2, t('history_noCompanies'))]),
  );
  topBody.replaceChildren(
    ...(domains.length
      ? domains.slice(0, TOP_LIMIT).map(([host, n]) => row([[host], [ownerOf(host)], [num(n), 'num']]))
      : [emptyRow(3, t('history_nothingBlocked'))]),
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

const periodPhrase = (days) =>
  days === 1 ? t('history_periodPhraseDay') : days === 7 ? t('history_periodPhraseWeek') : tp('history_periodPhraseDays', days);
const periodLabel = (days) =>
  days === 1 ? t('history_periodLabelDay') : days === 7 ? t('history_periodLabelWeek') : tp('history_periodLabelDays', days);

function renderFollow() {
  const since = Date.now() - followDays * 86_400_000;
  const { siteCount, companies } = whoFollows(rows, trackers, since);
  const period = periodPhrase(followDays);
  lastReport = { siteCount, companies };
  shareButton.disabled = !companies.length;

  followHeadline.replaceChildren();
  if (!companies.length) {
    followHeadline.textContent = siteCount
      ? t('history_followNoneKnown', period)
      : t('history_followNothing', period);
  } else {
    const [top] = companies;
    const text = `${t('history_followHeadline', mark(0), tp('history_siteCount', siteCount), period)} ${tp(
      'history_followTop',
      top.sites.length,
      mark(1),
    )}`;
    fillRich(followHeadline, text, [
      el('strong', '', tp('history_companyCount', companies.length)),
      el('strong', '', top.company),
    ]);
  }

  const visible = followExpanded ? companies : companies.slice(0, FOLLOW_SHOWN);
  followList.replaceChildren(
    ...visible.map(({ company, categories, sites, blocks }) => {
      const share = siteCount ? sites.length / siteCount : 0;
      const who = el('span', 'who', company);
      who.append(el('small', '', categories.map(categoryLabel).join(', ')));
      const meter = el('span', 'meter');
      const fill = el('span');
      fill.style.width = `${Math.max(share * 100, 2)}%`;
      meter.append(fill);
      const reach = el(
        'span',
        'reach',
        tp('history_followReach', siteCount, num(sites.length), num(share, { style: 'percent', maximumFractionDigits: 0 })),
      );
      reach.title = tp('history_followBlocks', blocks);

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
  followAll.textContent = followExpanded
    ? t('history_followShowTop', num(FOLLOW_SHOWN))
    : tp('history_followShowAll', companies.length);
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
    say(t('history_shareImageCopied'));
  } catch {
    say(t('history_shareImageCopyFailed'));
  }
});

document.getElementById('share-download').addEventListener('click', () => {
  const link = document.createElement('a');
  link.href = shareImage.src;
  link.download = 'tracewall-who-follows-me.png';
  link.click();
  say(t('history_shareImageSaved'));
});

document.getElementById('share-copy-text').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(shareTextArea.value);
    say(t('history_shareTextCopied'));
  } catch {
    shareTextArea.select();
    say(t('history_shareTextCopyFailed'));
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
