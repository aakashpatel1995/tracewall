// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The recap player: story slides for a month or a year, built from the data on
// this device (daily history and the month summaries kept by src/blocklog.js).
// Slides can be downloaded or shared; see src/recap/slides.js for what they say.

import { t, tp, num, localize } from '../i18n.js';
import { loadTrackers } from '../trackers.js';
import { STORE_URL } from '../history/share.js';
import { renderShareButtons } from '../share-links.js';
import { SUMMARY_PREFIX, averageBlockBytes, combineMonths, monthOf, summarize } from './summary.js';
import { SLIDE_HEIGHT, SLIDE_WIDTH, buildSlides, drawSlide, monthName, recapText } from './slides.js';
import { loadWorld } from '../places.js';

localize(document);

const HISTORY_PREFIX = 'history:';
const SLIDE_MS = 5000; // time on each slide while playing
// Count-ups and bars grow over this long; at once for people who turned motion off.
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const INTRO_MS = calm ? 1 : 1200;

const canvas = document.getElementById('slide');
const ctx = canvas.getContext('2d');
const barsEl = document.getElementById('bars');
const counter = document.getElementById('counter');
const playButton = document.getElementById('play');
const select = document.getElementById('period');
const textArea = document.getElementById('text');
const status = document.getElementById('status');

const icon = new Image();
icon.src = chrome.runtime.getURL('icons/icon128.png');
await icon.decode().catch(() => {});

// --- Data ------------------------------------------------------------------------

const trackers = await loadTrackers();
const world = await loadWorld().catch(() => null);
const all = await chrome.storage.local.get(null);
const thisMonth = monthOf(Date.now());

// Daily rows grouped by month, and the stored summaries.
const rowsByMonth = {};
for (const key of Object.keys(all)) {
  if (key.startsWith(HISTORY_PREFIX)) {
    (rowsByMonth[key.slice(HISTORY_PREFIX.length, HISTORY_PREFIX.length + 7)] ??= []).push(...all[key]);
  }
}
const allRows = Object.values(rowsByMonth).flat();
const blockBytes = averageBlockBytes(allRows, all.stats);
const summaries = {};
for (const key of Object.keys(all)) if (key.startsWith(SUMMARY_PREFIX)) summaries[key.slice(SUMMARY_PREFIX.length)] = all[key];

/** A month's summary: from its daily rows while they exist, else the stored one. */
function monthSummary(month) {
  if (rowsByMonth[month]?.length) return summarize(rowsByMonth[month], trackers, blockBytes);
  return summaries[month] ?? null;
}

const months = [...new Set([...Object.keys(rowsByMonth), ...Object.keys(summaries)])].sort().reverse();
const periods = [];
for (const month of months) {
  const summary = monthSummary(month);
  if (summary?.total) {
    const partial = month === thisMonth;
    periods.push({ id: month, kind: 'month', name: monthName(month), partial, data: { ...summary, consents: all.consents?.months?.[month] ?? 0 } });
  }
}
for (const year of [...new Set(months.map((m) => m.slice(0, 4)))]) {
  const entries = months
    .filter((m) => m.startsWith(year))
    .map((month) => ({ month, summary: monthSummary(month) }))
    .filter((e) => e.summary?.total)
    .sort((a, b) => a.month.localeCompare(b.month));
  if (entries.length) {
    const partial = year === thisMonth.slice(0, 4);
    const consents = Object.entries(all.consents?.months ?? {}).reduce((sum, [m, n]) => (m.startsWith(year) ? sum + n : sum), 0);
    periods.push({ id: year, kind: 'year', name: year, partial, data: { ...combineMonths(entries), consents } });
  }
}

// --- Player ----------------------------------------------------------------------

let slides = [];
let current = 0;
let shownAt = 0;
let playing = !calm; // no auto-advance when motion is reduced
let freezeAt = 0; // while paused, the slide's clock stops here (ms into the slide)
let period = null;

function choose(id) {
  period = periods.find((p) => p.id === id) ?? periods[0];
  select.value = period.id;
  slides = buildSlides(period.kind, period.data, period.name, period.partial, world);
  textArea.value = recapText(period.kind, period.data, period.name);
  barsEl.replaceChildren(...slides.map(() => document.createElement('span')));
  for (const bar of barsEl.children) bar.append(document.createElement('i'));
  history.replaceState(null, '', `?period=${period.id}`);
  go(0);
}

function go(index) {
  current = Math.max(0, Math.min(index, slides.length - 1));
  shownAt = performance.now();
  freezeAt = INTRO_MS; // a slide opened while paused still finishes its animation
  counter.textContent = t('recap_counter', num(current + 1), num(slides.length));
  // The slide is a picture: give screen readers its words.
  const s = slides[current];
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', [s.kicker, s.title, s.value != null ? num(Math.round(s.value)) : '', s.caption, s.note, s.quip, ...(s.rows ?? []).map((r) => `${r.label} ${r.value}`)].filter(Boolean).join('. '));
}

function frame(now) {
  if (slides.length) {
    if (!playing && now - shownAt > freezeAt) shownAt = now - freezeAt;
    const elapsed = now - shownAt;
    if (playing && elapsed >= SLIDE_MS && current < slides.length - 1) go(current + 1);
    drawSlide(ctx, slides[current], Math.min((now - shownAt) / INTRO_MS, 1), icon);
    [...barsEl.children].forEach((bar, i) => {
      const fill = i < current ? 1 : i > current ? 0 : Math.min((now - shownAt) / SLIDE_MS, 1);
      bar.firstChild.style.width = `${fill * 100}%`;
    });
  }
  requestAnimationFrame(frame);
}

function setPlaying(value) {
  if (!value) freezeAt = Math.max(performance.now() - shownAt, INTRO_MS);
  playing = value;
  playButton.textContent = t(playing ? 'recap_pause' : 'recap_play');
}

// --- Export and share --------------------------------------------------------------

/** The finished slide as a PNG blob. */
function slideImage(index = current) {
  const off = document.createElement('canvas');
  off.width = SLIDE_WIDTH;
  off.height = SLIDE_HEIGHT;
  drawSlide(off.getContext('2d'), slides[index], 1, icon);
  return new Promise((resolve) => off.toBlob(resolve, 'image/png'));
}

async function download(index) {
  const url = URL.createObjectURL(await slideImage(index));
  const link = document.createElement('a');
  link.href = url;
  link.download = `tracewall-recap-${period.id}-${String(index + 1).padStart(2, '0')}.png`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

// --- Wiring ----------------------------------------------------------------------

if (!periods.length) {
  document.getElementById('empty').hidden = false;
  document.getElementById('main').hidden = true;
} else {
  select.replaceChildren(
    ...periods.map((p) => {
      const option = document.createElement('option');
      option.value = p.id;
      option.textContent = p.partial ? t('recap_periodSoFar', p.name) : p.name;
      return option;
    }),
  );
  select.addEventListener('change', () => choose(select.value));

  document.getElementById('prev').addEventListener('click', () => go(current - 1));
  document.getElementById('next').addEventListener('click', () => go(current + 1));
  document.getElementById('back').addEventListener('click', () => go(current - 1));
  document.getElementById('forward').addEventListener('click', () => go(current + 1));
  playButton.addEventListener('click', () => setPlaying(!playing));
  setPlaying(playing); // shows "Play" when motion is reduced
  document.addEventListener('keydown', (event) => {
    if (event.target === textArea || event.target === select) return;
    if (event.key === 'ArrowRight') go(current + 1);
    else if (event.key === 'ArrowLeft') go(current - 1);
    else if (event.key === ' ') {
      event.preventDefault();
      setPlaying(!playing);
    }
  });

  document.getElementById('download').addEventListener('click', () => download(current));
  document.getElementById('download-all').addEventListener('click', async () => {
    for (let i = 0; i < slides.length; i++) {
      await download(i);
      await new Promise((r) => setTimeout(r, 250)); // Chrome drops downloads started together
    }
    status.textContent = tp('recap_savedAll', slides.length);
  });

  renderShareButtons(document.getElementById('networks'), {
    getImage: () => slideImage(),
    getText: () => textArea.value,
    link: STORE_URL,
    say: (text) => {
      status.textContent = text;
    },
  });

  choose(new URLSearchParams(location.search).get('period'));
  requestAnimationFrame(frame);
}
