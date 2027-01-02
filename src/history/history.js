// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

import { siteOf } from '../popups.js';
import { loadTrackers, lookupTracker } from '../trackers.js';
import { categoryLabel, whoFollows } from './follow.js';
import { optOutLinks } from '../optouts.js';
import { formatBytes, formatDuration } from '../savings.js';
import { LEVEL_COUNT, SECONDS_PER_BANNER, badgeName, companyBlocks, evaluate, goalText, measure, newlyReached, valueText } from '../achievements.js';
import { byCountry, countryName, drawMap, loadWorld } from '../places.js';
import { BADGE_CARD_SIZE, drawBadgeCard } from './badge-card.js';
import { FP_PREFIX, fingerprintReport } from '../fingerprint.js';
import { pageList } from './pages.js';
import { keysToClear } from './clear.js';
import { bannersIn } from './period.js';
import { CARD_HEIGHT, CARD_WIDTH, STORE_URL, drawShareCard, shareText } from './share.js';
import { renderShareButtons } from '../share-links.js';
import { localize, num, t, tp, uiLocale } from '../i18n.js';
import { makeBackup, mergeBackup, readBackup } from './backup.js';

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

const summary = document.getElementById('summary');
const companiesBody = document.getElementById('companies');
const topBody = document.getElementById('top');
const recentBody = document.getElementById('recent');
const filterInput = document.getElementById('filter');
const companySelect = document.getElementById('f-company');
const categorySelect = document.getElementById('f-category');
const clearFilters = document.getElementById('f-clear');
const recentCount = document.getElementById('recent-count');
const pager = document.getElementById('pager');
const pageNumbers = document.getElementById('page-numbers');
const pageSizeSelect = document.getElementById('page-size');

const trackers = await loadTrackers();
const ownerOf = (host) => {
  const match = lookupTracker(trackers, host);
  return match ? t('history_owner', match.company, categoryLabel(match.category)) : '—';
};

let rows = []; // every stored row, newest first, with owner, company and category
let page = 0; // current page of recent activity, from 0
const NO_COMPANY = '-'; // the company filter's value for domains with no known owner

// The period chosen at the top of the page, in days; 0 = all time. Every
// section follows it. Per-block history is kept 90 days, so "all time" uses
// the running totals in stats for the counters.
let periodDays = 0;
const periodStart = () => (periodDays ? Date.now() - periodDays * 86_400_000 : 0);
let allData = {}; // everything in storage, from the last load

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

// --- Recent activity: filters and pages ---------------------------------------------

/** Rebuild a select's options, keeping the current choice if it still exists. */
function fillSelect(select, allLabel, values, label = (v) => v) {
  const current = select.value;
  select.replaceChildren(new Option(allLabel, ''), ...values.map((v) => new Option(label(v), v)));
  select.value = [...select.options].some((o) => o.value === current) ? current : '';
}

function fillFilters() {
  const companies = [...new Set(rows.map((r) => r.company).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  fillSelect(companySelect, t('history_filterAllCompanies'), [...companies, NO_COMPANY], (v) => (v === NO_COMPANY ? t('history_filterNoCompany') : v));
  const categories = [...new Set(rows.map((r) => r.category).filter(Boolean))].sort();
  fillSelect(categorySelect, t('history_filterAllCategories'), categories, categoryLabel);
}

function filtered() {
  const query = filterInput.value.trim().toLowerCase();
  const since = periodStart();
  const company = companySelect.value;
  const category = categorySelect.value;
  return rows.filter(
    (e) =>
      e.t >= since &&
      (!company || (company === NO_COMPANY ? !e.company : e.company === company)) &&
      (!category || e.category === category) &&
      (!query || e.site.includes(query) || e.host.includes(query) || e.owner.toLowerCase().includes(query)),
  );
}

const pageSize = () => Number(pageSizeSelect.value) || 50;

function renderRecent() {
  const matching = filtered();
  const size = pageSize();
  const pages = Math.max(Math.ceil(matching.length / size), 1);
  page = Math.min(page, pages - 1);
  const first = page * size;
  const visible = matching.slice(first, first + size);
  const filtering = Boolean(filterInput.value.trim() || companySelect.value || categorySelect.value);
  clearFilters.hidden = !filtering;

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
      : [emptyRow(5, filtering ? t('history_noMatches') : t('history_nothingBlocked'))]),
  );

  recentCount.textContent = matching.length ? t('history_recentCount', num(first + 1), num(first + visible.length), num(matching.length)) : '';
  pager.hidden = matching.length <= size;
  document.getElementById('page-prev').disabled = page === 0;
  document.getElementById('page-next').disabled = page >= pages - 1;
  pageNumbers.replaceChildren(
    ...pageList(page, pages).map((p) => {
      if (p === null) return el('span', 'gap', '…');
      const button = el('button', `btn page${p === page ? ' current' : ''}`, num(p + 1));
      button.type = 'button';
      button.setAttribute('aria-label', t('history_pageLabel', num(p + 1)));
      if (p === page) button.setAttribute('aria-current', 'page');
      button.addEventListener('click', () => goToPage(p));
      return button;
    }),
  );
}

function goToPage(p) {
  page = p;
  renderRecent();
  document.getElementById('recent').closest('section').scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/** Any filter changed: back to the first page. */
function refilter() {
  page = 0;
  renderRecent();
}

async function load() {
  allData = await chrome.storage.local.get(null);
  rows = Object.keys(allData)
    .filter((key) => key.startsWith(HISTORY_PREFIX))
    .sort()
    .reverse()
    .flatMap((key) => allData[key])
    .map((e) => {
      const match = lookupTracker(trackers, e.host);
      return { ...e, owner: ownerOf(e.host), company: match?.company ?? null, category: match?.category ?? null };
    });
  fillFilters();
  renderAll();
  await renderAchievements(allData); // badges count everything, whatever the period
}

/** Blocks per domain, and the totals, for the chosen period. */
function periodTotals(stats) {
  if (!periodDays) {
    return { total: stats?.total ?? 0, domains: stats?.domains ?? {}, bytes: stats?.bytes ?? 0 };
  }
  const since = periodStart();
  const domains = {};
  let total = 0;
  for (const r of rows) {
    if (r.t < since) continue;
    domains[r.host] = (domains[r.host] ?? 0) + r.n;
    total += r.n;
  }
  // The data estimate is kept as a running total only: use its average per block.
  const bytes = stats?.total ? Math.round((stats.bytes ?? 0) * (total / stats.total)) : 0;
  return { total, domains, bytes };
}

function renderSummary(stats, total) {
  if (!stats?.total) {
    summary.textContent = t('history_summaryEmpty');
  } else if (periodDays) {
    summary.textContent = periodDays === 1 ? t('history_summaryPeriodDay') : tp('history_summaryPeriodDays', periodDays);
    if (!total) summary.textContent += ` ${t('history_summaryPeriodNone')}`;
  } else {
    const since = stats.since ?? rows.at(-1)?.t ?? Date.now();
    summary.textContent = t('history_summary', new Date(since).toLocaleDateString(uiLocale()));
  }
}

/** Draw every section for the chosen period. */
function renderAll() {
  const all = allData;
  const { stats } = all;
  const { total, domains: domainCounts, bytes } = periodTotals(stats);
  renderSummary(stats, total);

  const byCount = (a, b) => b[1] - a[1];
  const domains = Object.entries(domainCounts).sort(byCount);

  // Add up the per-domain totals by owning company. Domains with no known
  // owner are left out of this table; they still appear in the tables below.
  const companyTotals = new Map();
  for (const [host, n] of domains) {
    const company = lookupTracker(trackers, host)?.company;
    if (company) companyTotals.set(company, (companyTotals.get(company) ?? 0) + n);
  }
  const companies = [...companyTotals].sort(byCount).slice(0, TOP_LIMIT);

  document.getElementById('stat-total').textContent = num(total);
  document.getElementById('stat-domains').textContent = num(domains.length);
  document.getElementById('stat-companies').textContent = num(companyTotals.size);
  document.getElementById('stat-saved').textContent = t('history_savedValue', formatBytes(bytes));
  // Installs from before 1.2.0 have blocks from before the estimate existed.
  const since = !periodDays && stats?.bytesSince && stats.since && stats.bytesSince - stats.since > 86_400_000 ? stats.bytesSince : null;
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

  page = 0;
  renderRecent();
  renderFollow();
  renderTimeSaved(all.consents);
  const fpSince = periodStart();
  renderFingerprinting(
    Object.keys(all).filter((k) => k.startsWith(FP_PREFIX)).flatMap((k) => all[k]).filter((r) => r.t >= fpSince),
    all.fingerprintBlocked ?? [],
  );
  renderPlaces(companyBlocks(domainCounts, trackers));
  renderPopups(all.popups, all.strictPopups ?? {});
}

// --- Pop-up ads closed (src/popups.js, counted in src/blocklog.js) -------------------

function renderPopups(popups, strict) {
  const total = popups?.total ?? 0;
  document.getElementById('popups-headline').textContent = total ? tp('history_popupsHeadline', total) : t('history_popupsEmpty');
  const sites = Object.entries(popups?.sites ?? {}).sort((a, b) => b[1].n - a[1].n).slice(0, 20);
  document.getElementById('popups-sites').replaceChildren(
    ...sites.map(([site, { n, to }]) => {
      const li = document.createElement('li');
      const name = el('span', 'fp-host', site);
      const strictOn = ['on', 'auto'].includes(strict[siteOf(site)]);
      name.append(el('small', '', [to ? t('history_popupsTo', to) : null, strictOn ? t('history_popupsStrict') : null].filter(Boolean).join(' · ')));
      li.append(name, el('span', 'fp-count', tp('history_popupsCount', n)));
      return li;
    }),
  );
}

// --- Fingerprinting ------------------------------------------------------------------

function renderFingerprinting(rows, blocked) {
  const { siteCount, hosts } = fingerprintReport(rows);
  document.getElementById('fp-headline').textContent = siteCount ? tp('history_fpHeadline', siteCount) : t('history_fpEmpty');
  document.getElementById('fp-hosts').replaceChildren(
    ...hosts.slice(0, 20).map((h) => {
      const li = document.createElement('li');
      const details = document.createElement('details');
      const summary = document.createElement('summary');
      const owner = lookupTracker(trackers, h.host)?.company;
      const name = el('span', 'fp-host', h.host);
      const meta = el('small', '', [owner, h.tech.map((x) => t(`fp_${x}`)).join(', '), blocked.includes(h.host) ? t('history_fpBlocked') : null].filter(Boolean).join(' · '));
      name.append(meta);
      summary.append(name, el('span', 'fp-count', tp('history_fpSites', h.sites.length)));
      details.append(summary, el('p', 'fp-sites', h.sites.join(', ')));
      li.append(details);
      return li;
    }),
  );
}

// --- Time saved on cookie banners --------------------------------------------------

function renderTimeSaved(consents) {
  const banners = bannersIn(consents, periodDays);
  document.getElementById('stat-time').textContent = formatDuration(banners * SECONDS_PER_BANNER);
  document.getElementById('stat-time-label').textContent = tp('history_statTimeSaved', banners);
}

// --- Where they're based -------------------------------------------------------------

const world = await loadWorld();
const mapCanvas = document.getElementById('map');

function renderPlaces(companies) {
  const { countries, total } = byCountry(companies);
  const headline = document.getElementById('map-headline');
  const list = document.getElementById('map-list');
  document.querySelector('#places .places-body').hidden = !countries.length;
  if (!countries.length) {
    headline.textContent = t('history_mapEmpty');
    return;
  }
  const top = countries[0];
  const share = num(top.blocks / total, { style: 'percent', maximumFractionDigits: 0 });
  headline.replaceChildren();
  const first = tp('history_mapHeadline', countries.length);
  const gap = /[。！？]$/.test(first) ? '' : ' '; // no space after a Chinese or Japanese full stop
  fillRich(headline, `${first}${gap}${t('history_mapTopShare', mark(0), countryName(top.code))}`, [el('strong', '', share)]);

  const css = getComputedStyle(document.documentElement);
  const brand = css.getPropertyValue('--brand').trim();
  const ctx = mapCanvas.getContext('2d');
  ctx.clearRect(0, 0, mapCanvas.width, mapCanvas.height);
  drawMap(ctx, world, countries, {
    x: 0,
    y: 0,
    w: mapCanvas.width,
    land: 'rgba(255,255,255,0.22)',
    bubble: brand,
    ring: brand,
  });

  list.replaceChildren(
    ...countries.slice(0, 8).map((c) => {
      const li = document.createElement('li');
      const head = el('div', 'row');
      head.append(el('span', '', countryName(c.code)), el('span', '', num(c.blocks / total, { style: 'percent', maximumFractionDigits: 0 })));
      li.append(head, el('small', '', `${tp('history_mapCompanies', c.companies.length)} · ${c.companies.slice(0, 4).join(', ')}${c.companies.length > 4 ? '…' : ''}`));
      return li;
    }),
  );
}

// --- Achievements ------------------------------------------------------------------

async function renderAchievements(all) {
  const now = Date.now();
  const stored = all.achievements ?? { unlocked: {}, seen: 0 };
  const values = measure(all, trackers, now);
  // Store levels reached since the background last looked, and mark all as seen.
  for (const key of newlyReached(values, stored.unlocked)) stored.unlocked[key] = now;
  const lastSeen = stored.seen ?? 0;
  stored.seen = now;
  await chrome.storage.local.set({ achievements: stored });

  const badges = evaluate(values, stored.unlocked);
  document.getElementById('ach-count').textContent = t('history_achievementsCount', num(badges.reduce((s, b) => s + b.level, 0)), num(LEVEL_COUNT));
  document.getElementById('ach-list').replaceChildren(...badges.map((b) => badgeTile(b, lastSeen)));

  // Opened from the popup's "New badge … Share ›": show that badge's share card.
  const wanted = /^#share-badge=([a-zA-Z]+)$/.exec(location.hash)?.[1];
  if (wanted) {
    history.replaceState(null, '', '#achievements');
    const badge = badges.find((b) => b.id === wanted && b.level);
    document.getElementById('achievements').scrollIntoView();
    if (badge) shareBadge(badge);
  }
}

function badgeTile(b, lastSeen) {
  const li = el('li', `badge${b.level ? '' : ' locked'}${b.unlockedAt && b.unlockedAt > lastSeen ? ' fresh' : ''}`);
  const icon = el('span', 'badge-icon', b.icon);
  icon.setAttribute('aria-hidden', 'true');
  const level = el('span', 'badge-level');
  for (let i = 0; i < b.levels; i++) level.append(el('i', i < b.level ? 'on' : ''));
  level.append(el('span', '', b.level ? t('history_achLevel', num(b.level), num(b.levels)) : t('history_achLocked')));
  li.append(icon, el('span', 'badge-name', badgeName(b.id)), level);
  li.append(el('p', 'badge-detail', b.reached != null ? `✓ ${goalText(b.id, b.reached)}` : goalText(b.id, b.next)));
  if (b.next != null) {
    const bar = el('div', 'badge-progress');
    const fill = el('i');
    fill.style.width = `${b.progress * 100}%`;
    bar.append(fill);
    bar.setAttribute('role', 'progressbar');
    bar.setAttribute('aria-valuenow', String(Math.round(b.progress * 100)));
    li.append(bar);
  }
  const foot = el('div', 'badge-foot');
  foot.append(
    el('span', '', b.next == null ? t('history_achMax') : b.reached != null
      ? t('history_achNext', `${valueText(b.id, b.value)} / ${valueText(b.id, b.next)}`)
      : t('history_achProgress', valueText(b.id, b.value), valueText(b.id, b.next))),
  );
  if (b.level) {
    // A real button, filled in on levels reached since the last visit.
    const share = el('button', `btn small share${li.classList.contains('fresh') ? ' primary' : ''}`, t('history_achShare'));
    share.type = 'button';
    share.addEventListener('click', () => shareBadge(b));
    foot.append(share);
  }
  li.append(foot);
  return li;
}

async function shareBadge(b) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = BADGE_CARD_SIZE;
  const name = badgeName(b.id);
  drawBadgeCard(canvas.getContext('2d'), { icon: b.icon, name, level: b.level, levels: b.levels, goal: goalText(b.id, b.reached) }, await iconReady);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
  openShare(blob, `${t('history_achShareText', name, num(b.level))} ${STORE_URL}`, t('history_achShareTitle'), `tracewall-badge-${b.id}-${b.level}.png`);
}

// --- Who follows you -------------------------------------------------------

const FOLLOW_SHOWN = 10;
const followHeadline = document.getElementById('follow-headline');
const followList = document.getElementById('follow-list');
const followAll = document.getElementById('follow-all');
const periodButtons = [...document.querySelectorAll('#period-bar button[data-days]')];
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
  !days ? t('history_periodPhraseAll') : days === 1 ? t('history_periodPhraseDay') : days === 7 ? t('history_periodPhraseWeek') : tp('history_periodPhraseDays', days);
const periodLabel = (days) =>
  !days ? t('history_periodLabelAll') : days === 1 ? t('history_periodLabelDay') : days === 7 ? t('history_periodLabelWeek') : tp('history_periodLabelDays', days);

const OPT_LABELS = { ads: 'history_optAds', data: 'history_optData', optout: 'history_optOptout', policy: 'history_optPolicy' };

/** "What you can do": links to the company's own settings and privacy pages. */
function optOutPanel(company, links) {
  const box = el('div', 'optouts');
  box.append(el('p', 'opt-title', t('history_optTitle')));
  const row = el('div', 'opt-links');
  for (const [kind, url] of links) {
    const a = el('a', kind === 'policy' ? 'opt-link quiet' : 'opt-link', t(OPT_LABELS[kind]));
    a.href = url;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    row.append(a);
  }
  box.append(row);
  if (links.some(([kind]) => kind === 'ads' || kind === 'data')) box.append(el('p', 'opt-note', t('history_optAccountNote', company)));
  return box;
}

function renderFollow() {
  const { siteCount, companies } = whoFollows(rows, trackers, periodStart());
  const period = periodPhrase(periodDays);
  lastReport = { siteCount, companies };
  shareButton.disabled = !companies.length;

  followHeadline.replaceChildren();
  if (!companies.length) {
    followHeadline.textContent = siteCount
      ? t('history_followNoneKnown', period)
      : periodDays
        ? t('history_followNothing', period)
        : t('history_summaryEmpty');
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
      const links = optOutLinks(company);
      if (links.length) details.append(optOutPanel(company, links));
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
    periodDays = Number(button.dataset.days);
    for (const b of periodButtons) b.setAttribute('aria-pressed', String(b === button));
    renderAll();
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
    label: periodLabel(periodDays),
    period: periodPhrase(periodDays),
    icon: await iconReady,
  });
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
}

const say = (text) => {
  shareStatus.textContent = text;
};

let shareFile = 'tracewall-who-follows-me.png';

/** Show the share dialog with an image and the text to post. */
function openShare(blob, text, title = t('history_shareTitle'), file = 'tracewall-who-follows-me.png') {
  shareBlob = blob;
  shareFile = file;
  if (shareImage.src) URL.revokeObjectURL(shareImage.src);
  shareImage.src = URL.createObjectURL(shareBlob);
  shareImage.classList.toggle('square', file.startsWith('tracewall-badge'));
  document.getElementById('share-title').textContent = title;
  shareTextArea.value = text;
  say('');
  shareDialog.showModal();
}

shareButton.addEventListener('click', async () => {
  openShare(await makeCard(), shareText(lastReport, periodPhrase(periodDays)));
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
  link.download = shareFile;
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

filterInput.addEventListener('input', refilter);
for (const select of [companySelect, categorySelect, pageSizeSelect]) select.addEventListener('change', refilter);
clearFilters.addEventListener('click', () => {
  filterInput.value = companySelect.value = categorySelect.value = '';
  refilter();
});
document.getElementById('page-prev').addEventListener('click', () => goToPage(page - 1));
document.getElementById('page-next').addEventListener('click', () => goToPage(page + 1));

document.getElementById('saved-how').addEventListener('click', () => {
  const explain = document.getElementById('saved-explain');
  explain.hidden = !explain.hidden;
});


// Clear history: asks first, says what stays, and can reset badges too (./clear.js).
const clearDialog = document.getElementById('clear-dialog');
const clearBadges = document.getElementById('clear-badges');
document.getElementById('clear').addEventListener('click', () => {
  clearBadges.checked = false;
  clearDialog.showModal();
});
document.getElementById('clear-cancel').addEventListener('click', () => clearDialog.close());
document.getElementById('clear-confirm').addEventListener('click', async () => {
  const keys = Object.keys(await chrome.storage.local.get(null));
  await chrome.storage.local.remove(keysToClear(keys, { resetBadges: clearBadges.checked }));
  clearDialog.close();
  load();
});

// "Keep history" switch. When off, src/blocklog.js stops writing history and totals.
const keep = document.getElementById('keep');
keep.checked = (await chrome.storage.local.get('historyEnabled')).historyEnabled ?? true;
keep.addEventListener('change', () => chrome.storage.local.set({ historyEnabled: keep.checked }));

// Update live while the page is open.
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'local' && Object.keys(changes).some((k) => k === 'stats' || k === 'consents' || k === 'popups' || k.startsWith(HISTORY_PREFIX) || k.startsWith(FP_PREFIX))) load();
});

load();

// Backup: save the history to a file, or merge one back in (./backup.js).
const backupStatus = document.getElementById('backup-status');
const backupFile = document.getElementById('backup-file');
document.getElementById('backup-save').addEventListener('click', async () => {
  const backup = makeBackup(await chrome.storage.local.get(null), chrome.runtime.getManifest().version);
  const url = URL.createObjectURL(new Blob([JSON.stringify(backup)], { type: 'application/json' }));
  const link = Object.assign(document.createElement('a'), { href: url, download: `tracewall-backup-${new Date().toISOString().slice(0, 10)}.json` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
});
document.getElementById('backup-restore').addEventListener('click', () => backupFile.click());
backupFile.addEventListener('change', async () => {
  const [file] = backupFile.files;
  backupFile.value = '';
  if (!file) return;
  try {
    const data = readBackup(JSON.parse(await file.text()));
    const { changes } = mergeBackup(await chrome.storage.local.get(null), data);
    await chrome.storage.local.set(changes);
    backupStatus.textContent = t('history_backupRestored');
    setTimeout(() => location.reload(), 1200);
  } catch {
    backupStatus.textContent = t('history_backupInvalid');
  }
});
