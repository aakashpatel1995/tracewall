// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The recap's story slides: what each one says (buildSlides) and how it is
// drawn on a 1080 x 1920 canvas (drawSlide), the size Instagram, TikTok and
// others use for stories. Slides show counts and company names only, never
// the sites the user visited.

import { t, tp, num, uiLocale } from '../i18n.js';
import { categoryLabel } from '../history/follow.js';
import { byCountry, countryName, drawMap } from '../places.js';
import { SECONDS_PER_BANNER } from '../achievements.js';
import { formatDuration } from '../savings.js';

export const SLIDE_WIDTH = 1080;
export const SLIDE_HEIGHT = 1920;

const n = (value) => num(Math.round(value));
// "9 PM" / "21 Uhr"; Chrome puts a narrow no-break space before "PM", drawn here as a plain one.
const clock = (h) => new Intl.DateTimeFormat(uiLocale(), { hour: 'numeric' }).format(new Date(2026, 0, 1, h)).replace(/\u202f/g, ' ');
const hourName = (h) => (h === 0 ? t('recap_hourMidnight') : h === 12 ? t('recap_hourNoon') : clock(h));
export const monthName = (yyyyMm) =>
  new Intl.DateTimeFormat(uiLocale(), { month: 'long', year: 'numeric' }).format(new Date(Number(yyyyMm.slice(0, 4)), Number(yyyyMm.slice(5, 7)) - 1, 1));

// Black, white and volt, like the website. Each slide's glow sits in a slightly
// different place, so the story still moves.
const VOLT = '#ceff1a';
const MUTED = '#9a9a9a';

// The privacy type, from what was blocked most: message keys for its name and line.
const PERSONAS = {
  Advertising: ['recap_personaAdDodger', 'recap_personaAdDodgerAdsLine'],
  Marketing: ['recap_personaAdDodger', 'recap_personaAdDodgerMarketingLine'],
  Analytics: ['recap_personaUnmeasured', 'recap_personaUnmeasuredLine'],
  Social: ['recap_personaOffGrid', 'recap_personaOffGridLine'],
  'Session replay': ['recap_personaUnrecorded', 'recap_personaUnrecordedLine'],
};
const DEFAULT_PERSONA = ['recap_personaGhost', 'recap_personaGhostLine'];

/**
 * kind     "month" (data from summarize) or "year" (data from combineMonths)
 * period   "December 2026" or "2026"
 * partial  true while the period is still running ("so far")
 * world    data/world-dots.json, for the map slide (left out without it)
 * data.consents is the number of cookie banners rejected in the period.
 * Returns a list of slide objects for drawSlide, skipping any without data.
 */
export function buildSlides(kind, data, period, partial = false, world = null) {
  const slides = [];
  const companies = data.companies ?? [];
  const top = companies[0];

  slides.push({
    type: 'intro',
    kicker: t('recap_introKicker'),
    title: t('recap_introTitle', period),
    caption: t(partial ? 'recap_introCaptionSoFar' : 'recap_introCaption'),
  });

  slides.push({
    type: 'number',
    kicker: kind === 'year' ? (partial ? t('recap_yearKickerSoFar', period) : period) : t('recap_monthKicker'),
    value: data.total,
    caption: tp('recap_totalCaption', data.total),
  });

  if (kind === 'month' && companies.length) {
    slides.push({
      type: 'number',
      kicker: t('recap_crowdKicker'),
      value: companies.length,
      caption: tp('recap_crowdMonthCaption', companies.length, tp('recap_siteCount', data.siteCount)),
    });
  } else if (kind === 'year' && companies.length) {
    slides.push({
      type: 'number',
      kicker: t('recap_crowdKicker'),
      value: companies.length,
      caption: tp('recap_crowdYearCaption', companies.length, tp('recap_monthCount', data.months)),
    });
  }

  if (top) {
    slides.push({
      type: 'top',
      kicker: t('recap_topKicker'),
      title: top.company,
      caption:
        kind === 'month'
          ? tp('recap_topMonthCaption', data.siteCount, n(top.sites))
          : tp('recap_topYearCaption', data.months, n(top.months)),
      quip: t('recap_topQuip'),
    });
  }

  if (companies.length > 1) {
    const five = companies.slice(0, 5);
    const scale = kind === 'month' ? Math.max(data.siteCount, 1) : Math.max(five[0].blocks, 1);
    slides.push({
      type: 'list',
      kicker: t('recap_leaderboardKicker'),
      title: t('recap_leaderboardTitle'),
      rows: five.map((c) =>
        kind === 'month'
          ? { label: c.company, value: tp('recap_siteCount', c.sites), share: c.sites / scale }
          : { label: c.company, value: tp('recap_blockCount', c.blocks), share: c.blocks / scale },
      ),
    });
  }

  const cats = Object.entries(data.categories ?? {}).sort((a, b) => b[1] - a[1]);
  const catTotal = cats.reduce((sum, [, v]) => sum + v, 0);
  if (cats.length > 1 && catTotal) {
    slides.push({
      type: 'list',
      kicker: t('recap_categoriesKicker'),
      title: t('recap_categoriesTitle'),
      rows: cats
        .slice(0, 5)
        .map(([category, v]) => ({ label: categoryLabel(category), value: num(v / catTotal, { style: 'percent' }), share: v / catTotal })),
    });
  }

  const { countries, total: placed } = byCountry(companies);
  if (world && countries.length && placed) {
    const top = countries[0];
    slides.push({
      type: 'map',
      kicker: t('recap_mapKicker'),
      title: tp('recap_mapTitle', countries.length),
      caption: t('recap_mapCaption', num(top.blocks / placed, { style: 'percent', maximumFractionDigits: 0 }), countryName(top.code)),
      countries,
      world,
    });
  }

  if (data.total >= 20) {
    const day = data.weekday.indexOf(Math.max(...data.weekday));
    const hour = data.hours.indexOf(Math.max(...data.hours));
    slides.push({
      type: 'peak',
      kicker: t('recap_peakKicker'),
      title: t(`recap_peakDay${day}`, hourName(hour)),
      caption: t('recap_peakCaption'),
      hours: data.hours,
    });
  }

  if (data.bytes > 0) {
    const mb = data.bytes / 1024 / 1024;
    slides.push({
      type: 'saved',
      kicker: t('recap_savedKicker'),
      value: mb,
      unit: mb >= 1024 ? 'GB' : 'MB',
      caption: t('recap_savedCaption'),
      note: t('recap_savedNote'),
    });
  }

  if (data.consents > 0) {
    slides.push({
      type: 'number',
      kicker: t('recap_bannersKicker'),
      value: data.consents,
      caption: tp('recap_bannersCaption', data.consents),
      note: t('recap_bannersNote', formatDuration(data.consents * SECONDS_PER_BANNER, 'long')),
    });
  }

  const dominant = cats.find(([label]) => PERSONAS[label])?.[0];
  const [persona, line] = PERSONAS[dominant] ?? DEFAULT_PERSONA;
  slides.push({ type: 'persona', kicker: t('recap_personaKicker'), title: t(persona), caption: t(line) });

  slides.push({
    type: 'outro',
    kicker: t('recap_outroKicker'),
    title: t('recap_outroTitle'),
    caption: t('recap_outroCaption'),
  });

  return slides.map((slide, i) => ({ ...slide, index: i, period }));
}

/** Post text for sharing the recap. */
export function recapText(kind, data, period) {
  const top = data.companies?.[0];
  const attempts = tp('recap_attemptCount', data.total);
  let text;
  if (kind === 'month' && data.companies?.length) {
    text = t('recap_postMonth', period, attempts, tp('recap_companyCount', data.companies.length), tp('recap_siteCount', data.siteCount), top.company, n(top.sites));
  } else if (top) {
    text = t('recap_postTop', period, attempts, top.company);
  } else {
    text = t('recap_postPlain', period, attempts);
  }
  return `${text} #TracewallRecap`;
}

// --- Drawing -------------------------------------------------------------------

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
// Captions may run a little into the right margin before they wrap.
const WRAP_WIDTH = SLIDE_WIDTH - 96 - 48;
const ease = (t) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

/**
 * Split text into lines no wider than maxWidth: "\n" starts a new paragraph,
 * words wrap at spaces, and a run too long for a line (Chinese or Japanese
 * text has no spaces) breaks between characters.
 */
function wrap(ctx, text, maxWidth) {
  const out = [];
  const fits = (s) => ctx.measureText(s).width <= maxWidth;
  for (const paragraph of text.split('\n')) {
    let line = '';
    for (const word of paragraph.split(' ')) {
      const joined = line ? `${line} ${word}` : word;
      if (fits(joined) || !line) line = joined;
      else {
        out.push(line);
        line = word;
      }
      while (!fits(line) && Array.from(line).length > 1) {
        const chars = Array.from(line);
        let cut = chars.length - 1;
        while (cut > 1 && !fits(chars.slice(0, cut).join(''))) cut--;
        out.push(chars.slice(0, cut).join(''));
        line = chars.slice(cut).join('');
      }
    }
    out.push(line);
  }
  return out;
}

/** Draw text a line at a time, wrapped to maxWidth; returns the y below the last line. */
function lines(ctx, text, x, y, lineHeight, maxWidth = WRAP_WIDTH) {
  const all = wrap(ctx, text, maxWidth);
  all.forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + all.length * lineHeight;
}

/** Shrink the font until every line of text fits in maxWidth. */
function fitFont(ctx, text, weight, size, maxWidth) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${FONT}`;
    s -= 4;
  } while (s > 40 && Math.max(...text.split('\n').map((l) => ctx.measureText(l).width)) > maxWidth);
}

function rounded(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * Draw one slide. progress runs 0 -> 1 as the slide appears (count-ups and
 * growing bars); drawing at 1 gives the finished slide for export.
 */
export function drawSlide(ctx, slide, progress = 1, icon = null) {
  const W = SLIDE_WIDTH;
  const H = SLIDE_HEIGHT;
  const pad = 96;
  const p = ease(progress);

  // Background: black, with a soft volt glow that moves a little per slide.
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, W, H);
  const k = slide.index * 1.7;
  const gx = W * (0.7 + 0.25 * Math.sin(k));
  const gy = H * (0.12 + 0.08 * Math.cos(k)) - 40 * (1 - p);
  const glow = ctx.createRadialGradient(gx, gy, 0, gx, gy, 900);
  glow.addColorStop(0, 'rgba(206,255,26,0.16)');
  glow.addColorStop(1, 'rgba(206,255,26,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, W, H);

  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = Math.min(1, progress * 3);

  // Kicker
  ctx.letterSpacing = '10px';
  ctx.fillStyle = VOLT;
  for (let size = 34; size >= 22; size -= 2) {
    ctx.font = `500 ${size}px ${FONT}`;
    if (ctx.measureText(slide.kicker).width <= W - pad * 2) break;
  }
  ctx.fillText(slide.kicker, pad, 470);
  ctx.letterSpacing = '0px';
  ctx.fillStyle = '#ffffff';

  const textWidth = W - pad * 2;
  let y = 600;
  switch (slide.type) {
    case 'intro':
    case 'outro': {
      fitFont(ctx, slide.title, 500, 124, textWidth);
      y = lines(ctx, slide.title, pad, y + 60, 140);
      ctx.font = `500 52px ${FONT}`;
      ctx.globalAlpha *= 0.9;
      lines(ctx, slide.caption, pad, y + 70, 68);
      break;
    }
    case 'number': {
      const value = n(slide.value * p);
      fitFont(ctx, value, 400, 260, textWidth);
      ctx.fillStyle = VOLT;
      ctx.fillText(value, pad, y + 220);
      ctx.fillStyle = '#ffffff';
      ctx.font = `400 64px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 360, 84);
      if (slide.note) {
        ctx.font = `400 44px ${FONT}`;
        ctx.globalAlpha *= 0.8;
        lines(ctx, slide.note, pad, y + 40, 58);
      }
      break;
    }
    case 'map': {
      fitFont(ctx, slide.title, 500, 170, textWidth);
      ctx.fillText(slide.title, pad, y + 150);
      ctx.font = `400 60px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 290, 78);
      ctx.globalAlpha = 1;
      const mapW = W - 60;
      const mapY = Math.max(y + 20, 980);
      const mapH = drawMap(ctx, slide.world, slide.countries, { x: 30, y: mapY, w: mapW, progress, size: 0.055, bubble: VOLT, ring: 'rgba(206,255,26,0.4)', land: 'rgba(255,255,255,0.2)' });
      // The top three countries under the map, above the footer
      ctx.font = `600 42px ${FONT}`;
      const listY = Math.min(mapY + mapH + 80, H - 200 - 2 * 58);
      const total = slide.countries.reduce((s, c) => s + c.blocks, 0);
      slide.countries.slice(0, 3).forEach((c, i) => {
        const pct = num(c.blocks / total, { style: 'percent', maximumFractionDigits: 0 });
        ctx.globalAlpha = Math.min(1, Math.max(0, progress * 2 - 0.3 - i * 0.15));
        ctx.fillText(`${countryName(c.code)}  ${pct}`, pad, listY + i * 58);
      });
      ctx.globalAlpha = 1;
      break;
    }
    case 'saved': {
      const amount = slide.unit === 'GB' ? (slide.value / 1024) * p : slide.value * p;
      const text = `≈ ${amount >= 100 ? n(amount) : num(amount, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} ${slide.unit}`;
      fitFont(ctx, text, 400, 220, textWidth);
      ctx.fillStyle = VOLT;
      ctx.fillText(text, pad, y + 200);
      ctx.fillStyle = '#ffffff';
      ctx.font = `400 64px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 340, 84);
      ctx.font = `400 40px ${FONT}`;
      ctx.globalAlpha *= 0.75;
      lines(ctx, slide.note, pad, y + 40, 52);
      break;
    }
    case 'top': {
      fitFont(ctx, slide.title, 500, 190, textWidth);
      ctx.fillText(slide.title, pad, y + 170);
      ctx.font = `400 64px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 310, 84);
      ctx.font = `italic 500 52px ${FONT}`;
      ctx.globalAlpha *= 0.85;
      lines(ctx, slide.quip, pad, y + 60, 68);
      break;
    }
    case 'list': {
      fitFont(ctx, slide.title, 500, 110, textWidth);
      y = lines(ctx, slide.title, pad, y + 40, 124) + 50;
      for (const [i, row] of slide.rows.entries()) {
        const rowY = y + i * 150;
        ctx.font = `500 48px ${FONT}`;
        const valueWidth = ctx.measureText(row.value).width;
        ctx.fillText(row.value, W - pad - valueWidth, rowY);
        ctx.font = `500 56px ${FONT}`;
        let label = row.label;
        const room = textWidth - Math.max(300, valueWidth + 60);
        while (ctx.measureText(label).width > room && label.length > 4) label = `${label.slice(0, -2)}…`;
        ctx.fillText(`${num(i + 1)}  ${label}`, pad, rowY);
        ctx.globalAlpha = 0.14;
        rounded(ctx, pad, rowY + 40, textWidth, 8, 4);
        ctx.globalAlpha = 1;
        const grow = ease(progress * 1.4 - i * 0.12);
        ctx.fillStyle = VOLT;
        rounded(ctx, pad, rowY + 40, Math.max(textWidth * row.share * grow, 8), 8, 4);
        ctx.fillStyle = '#ffffff';
      }
      break;
    }
    case 'peak': {
      fitFont(ctx, slide.title, 500, 150, textWidth);
      y = lines(ctx, slide.title, pad, y + 120, 160);
      ctx.font = `400 60px ${FONT}`;
      // A caption wrapped onto more lines leaves less room for the bars.
      const extra = lines(ctx, slide.caption, pad, y + 30, 76) - (y + 30 + 76);
      const tallest = Math.max(380 - extra, 150);
      // 24 bars, one per hour
      const most = Math.max(...slide.hours, 1);
      const barW = textWidth / 24;
      const base = 1500;
      slide.hours.forEach((v, h) => {
        const height = Math.max((v / most) * tallest * ease(progress * 1.3 - h * 0.015), 8);
        ctx.fillStyle = v === most ? VOLT : 'rgba(255,255,255,0.35)';
        rounded(ctx, pad + h * barW + 4, base - height, barW - 8, height, 4);
      });
      ctx.fillStyle = MUTED;
      ctx.font = `500 34px ${FONT}`;
      const [first, middle, last] = [clock(0), clock(12), clock(23)];
      ctx.fillText(first, pad, base + 56);
      ctx.fillText(middle, pad + textWidth / 2 - Math.max(50, ctx.measureText(middle).width / 2), base + 56);
      ctx.fillText(last, W - pad - Math.max(100, ctx.measureText(last).width), base + 56);
      break;
    }
    case 'persona': {
      // A badge, then the name
      ctx.fillStyle = 'rgba(206,255,26,0.14)';
      ctx.beginPath();
      ctx.arc(W / 2, 800, 190 * (0.8 + 0.2 * p), 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      if (icon) ctx.drawImage(icon, W / 2 - 100, 700, 200, 200);
      ctx.textAlign = 'center';
      fitFont(ctx, slide.title, 500, 140, textWidth);
      ctx.fillText(slide.title, W / 2, 1150);
      ctx.font = `500 54px ${FONT}`;
      lines(ctx, slide.caption, W / 2, 1270, 72, W - pad);
      ctx.textAlign = 'left';
      break;
    }
  }

  // Footer: logo, name and period on every slide
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.fillRect(pad, H - 230, W - pad * 2, 2);
  if (icon) ctx.drawImage(icon, pad, H - 180, 64, 64);
  const textX = pad + (icon ? 90 : 0);
  ctx.letterSpacing = '12px';
  ctx.font = `600 36px ${FONT}`;
  ctx.fillStyle = '#ffffff';
  ctx.fillText('TRACE', textX, H - 132);
  ctx.fillStyle = VOLT;
  ctx.fillText('WALL', textX + ctx.measureText('TRACE').width, H - 132);
  ctx.letterSpacing = '0px';
  ctx.font = `500 32px ${FONT}`;
  ctx.fillStyle = MUTED;
  ctx.fillText(t('recap_footer', slide.period), textX, H - 84);
  ctx.fillStyle = '#ffffff';
}
