// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The recap's story slides: what each one says (buildSlides) and how it is
// drawn on a 1080 x 1920 canvas (drawSlide), the size Instagram, TikTok and
// others use for stories. Slides show counts and company names only, never
// the sites the user visited.

export const SLIDE_WIDTH = 1080;
export const SLIDE_HEIGHT = 1920;

const n = (value) => Math.round(value).toLocaleString('en-US');
const plural = (count, word) => `${n(count)} ${word}${count === 1 ? '' : 's'}`;
const companies = (count) => (count === 1 ? '1 company' : `${n(count)} companies`);
const DAYS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];
const hourName = (h) => (h === 0 ? 'midnight' : h === 12 ? 'noon' : h < 12 ? `${h} AM` : `${h - 12} PM`);
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const monthName = (yyyyMm) => `${MONTHS[Number(yyyyMm.slice(5, 7)) - 1]} ${yyyyMm.slice(0, 4)}`;

const PALETTES = [
  ['#21137a', '#7b5cff'], // violet
  ['#4d0b42', '#e8457c'], // magenta
  ['#04363a', '#17b4a6'], // teal
  ['#561800', '#ff7a2f'], // orange
  ['#0a1c57', '#3d7bff'], // blue
  ['#1b380a', '#7fc645'], // green
  ['#3a0c0c', '#ff5a52'], // red
  ['#14112b', '#5442e0'], // night
];

// The privacy type, from what was blocked most.
const PERSONAS = {
  Advertising: ['The Ad Dodger', 'Advertisers chased you hardest, and kept missing.'],
  Marketing: ['The Ad Dodger', 'Marketers chased you hardest, and kept missing.'],
  Analytics: ['The Unmeasured', 'Analytics firms tried to count your every click. They lost count.'],
  Social: ['The Off-Grid', 'Social networks tried to follow you around the web. You left no trail.'],
  'Session replay': ['The Unrecorded', 'Some sites tried to record your screen. The tape came out blank.'],
};
const DEFAULT_PERSONA = ['The Ghost', 'They looked everywhere. You were never there.'];

/**
 * kind     "month" (data from summarize) or "year" (data from combineMonths)
 * period   "December 2026" or "2026"
 * partial  true while the period is still running ("so far")
 * Returns a list of slide objects for drawSlide, skipping any without data.
 */
export function buildSlides(kind, data, period, partial = false) {
  const slides = [];
  const companies = data.companies ?? [];
  const top = companies[0];
  const soFar = partial ? ' so far' : '';

  slides.push({ type: 'intro', kicker: 'TRACEWALL RECAP', title: `Your ${period}\nin trackers`, caption: `Tap to see who tried to watch you${soFar}.` });

  slides.push({
    type: 'number',
    kicker: kind === 'year' ? `${period.toUpperCase()}${soFar.toUpperCase()}` : 'THIS MONTH',
    value: data.total,
    caption: `times a tracker tried\nto watch you, and got blocked.`,
  });

  if (kind === 'month' && companies.length) {
    slides.push({
      type: 'number',
      kicker: 'THE CROWD',
      value: companies.length,
      caption: `${companies.length === 1 ? 'company' : 'companies'} followed you\nacross ${plural(data.siteCount, 'site')}.`,
    });
  } else if (kind === 'year' && companies.length) {
    slides.push({
      type: 'number',
      kicker: 'THE CROWD',
      value: companies.length,
      caption: `${companies.length === 1 ? 'company' : 'companies'} tried to follow you\nin ${plural(data.months, 'month')}.`,
    });
  }

  if (top) {
    slides.push({
      type: 'top',
      kicker: 'YOUR #1 FOLLOWER',
      title: top.company,
      caption:
        kind === 'month'
          ? `was on ${n(top.sites)} of your\n${plural(data.siteCount, 'site')}.`
          : `followed you in ${n(top.months)}\nof ${plural(data.months, 'month')}.`,
      quip: 'It really wanted to get to know you.',
    });
  }

  if (companies.length > 1) {
    const five = companies.slice(0, 5);
    const scale = kind === 'month' ? Math.max(data.siteCount, 1) : Math.max(five[0].blocks, 1);
    slides.push({
      type: 'list',
      kicker: 'THE LEADERBOARD',
      title: 'Who followed\nyou most',
      rows: five.map((c) =>
        kind === 'month'
          ? { label: c.company, value: plural(c.sites, 'site'), share: c.sites / scale }
          : { label: c.company, value: plural(c.blocks, 'block'), share: c.blocks / scale },
      ),
    });
  }

  const cats = Object.entries(data.categories ?? {}).sort((a, b) => b[1] - a[1]);
  const catTotal = cats.reduce((sum, [, v]) => sum + v, 0);
  if (cats.length > 1 && catTotal) {
    slides.push({
      type: 'list',
      kicker: 'WHAT THEY WANTED',
      title: 'Why they\nwere there',
      rows: cats.slice(0, 5).map(([label, v]) => ({ label, value: `${Math.round((v / catTotal) * 100)}%`, share: v / catTotal })),
    });
  }

  if (data.total >= 20) {
    const day = data.weekday.indexOf(Math.max(...data.weekday));
    const hour = data.hours.indexOf(Math.max(...data.hours));
    slides.push({
      type: 'peak',
      kicker: 'PEAK TRACKING',
      title: `${DAYS[day]}\nat ${hourName(hour)}`,
      caption: 'is when trackers tried hardest.',
      hours: data.hours,
    });
  }

  if (data.bytes > 0) {
    const mb = data.bytes / 1024 / 1024;
    slides.push({
      type: 'saved',
      kicker: 'DATA SAVED',
      value: mb,
      unit: mb >= 1024 ? 'GB' : 'MB',
      caption: 'of tracking code and ads\nyou never had to download.',
      note: 'Estimated from typical file sizes.',
    });
  }

  const dominant = cats.find(([label]) => PERSONAS[label])?.[0];
  const [persona, line] = PERSONAS[dominant] ?? DEFAULT_PERSONA;
  slides.push({ type: 'persona', kicker: 'YOUR PRIVACY TYPE', title: persona, caption: line });

  slides.push({
    type: 'outro',
    kicker: 'THAT WAS YOUR RECAP',
    title: 'All of this stayed\non my device.',
    caption: 'Tracewall: the free, open-source\ntracker blocker for Chrome.',
  });

  return slides.map((slide, i) => ({ ...slide, palette: PALETTES[i % PALETTES.length], index: i, period }));
}

/** Post text for sharing the recap. */
export function recapText(kind, data, period) {
  const top = data.companies?.[0];
  const parts = [`My ${period} in trackers: ${plural(data.total, 'tracking attempt')} blocked`];
  if (kind === 'month' && data.companies?.length) {
    parts[0] += `, ${companies(data.companies.length)} across ${plural(data.siteCount, 'site')}.`;
    if (top) parts.push(`${top.company} was on ${n(top.sites)} of them.`);
  } else {
    parts[0] += '.';
    if (top) parts.push(`${top.company} followed me the most.`);
  }
  parts.push('Made on my device with Tracewall. #TracewallRecap');
  return parts.join(' ');
}

// --- Drawing -------------------------------------------------------------------

const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const ease = (t) => 1 - (1 - Math.min(Math.max(t, 0), 1)) ** 3;

function lines(ctx, text, x, y, lineHeight) {
  text.split('\n').forEach((line, i) => ctx.fillText(line, x, y + i * lineHeight));
  return y + text.split('\n').length * lineHeight;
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
  const [dark, bright] = slide.palette;

  // Background: gradient and two soft circles that move a little per slide.
  const g = ctx.createLinearGradient(0, 0, W * 0.4, H);
  g.addColorStop(0, bright);
  g.addColorStop(1, dark);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.14;
  ctx.fillStyle = '#ffffff';
  const k = slide.index * 1.7;
  ctx.beginPath();
  ctx.arc(W * (0.75 + 0.15 * Math.sin(k)), H * (0.18 + 0.05 * Math.cos(k)) - 40 * (1 - p), 360, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(W * (0.1 + 0.1 * Math.cos(k)), H * (0.86 + 0.04 * Math.sin(k)) + 40 * (1 - p), 260, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = '#ffffff';
  ctx.textBaseline = 'alphabetic';
  ctx.globalAlpha = Math.min(1, progress * 3);

  // Kicker
  ctx.font = `800 40px ${FONT}`;
  ctx.letterSpacing = '6px';
  ctx.fillText(slide.kicker, pad, 470);
  ctx.letterSpacing = '0px';

  const textWidth = W - pad * 2;
  let y = 600;
  switch (slide.type) {
    case 'intro':
    case 'outro': {
      fitFont(ctx, slide.title, 800, 124, textWidth);
      y = lines(ctx, slide.title, pad, y + 60, 140);
      ctx.font = `500 52px ${FONT}`;
      ctx.globalAlpha *= 0.9;
      lines(ctx, slide.caption, pad, y + 70, 68);
      break;
    }
    case 'number': {
      const value = n(slide.value * p);
      fitFont(ctx, value, 900, 260, textWidth);
      ctx.fillText(value, pad, y + 220);
      ctx.font = `600 64px ${FONT}`;
      lines(ctx, slide.caption, pad, y + 360, 84);
      break;
    }
    case 'saved': {
      const amount = slide.unit === 'GB' ? (slide.value / 1024) * p : slide.value * p;
      const text = `≈ ${amount >= 100 ? n(amount) : amount.toFixed(1)} ${slide.unit}`;
      fitFont(ctx, text, 900, 220, textWidth);
      ctx.fillText(text, pad, y + 200);
      ctx.font = `600 64px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 340, 84);
      ctx.font = `400 40px ${FONT}`;
      ctx.globalAlpha *= 0.75;
      ctx.fillText(slide.note, pad, y + 40);
      break;
    }
    case 'top': {
      fitFont(ctx, slide.title, 900, 190, textWidth);
      ctx.fillText(slide.title, pad, y + 170);
      ctx.font = `600 64px ${FONT}`;
      y = lines(ctx, slide.caption, pad, y + 310, 84);
      ctx.font = `italic 500 52px ${FONT}`;
      ctx.globalAlpha *= 0.85;
      ctx.fillText(slide.quip, pad, y + 60);
      break;
    }
    case 'list': {
      fitFont(ctx, slide.title, 800, 110, textWidth);
      y = lines(ctx, slide.title, pad, y + 40, 124) + 50;
      for (const [i, row] of slide.rows.entries()) {
        const rowY = y + i * 150;
        ctx.font = `700 56px ${FONT}`;
        let label = row.label;
        while (ctx.measureText(label).width > textWidth - 300 && label.length > 4) label = `${label.slice(0, -2)}…`;
        ctx.fillText(`${i + 1}  ${label}`, pad, rowY);
        ctx.font = `500 48px ${FONT}`;
        ctx.fillText(row.value, W - pad - ctx.measureText(row.value).width, rowY);
        ctx.globalAlpha = 0.25;
        rounded(ctx, pad, rowY + 34, textWidth, 26, 13);
        ctx.globalAlpha = 1;
        const grow = ease(progress * 1.4 - i * 0.12);
        rounded(ctx, pad, rowY + 34, Math.max(textWidth * row.share * grow, 26), 26, 13);
      }
      break;
    }
    case 'peak': {
      fitFont(ctx, slide.title, 900, 150, textWidth);
      y = lines(ctx, slide.title, pad, y + 120, 160);
      ctx.font = `600 60px ${FONT}`;
      ctx.fillText(slide.caption, pad, y + 30);
      // 24 bars, one per hour
      const most = Math.max(...slide.hours, 1);
      const barW = textWidth / 24;
      const base = 1500;
      slide.hours.forEach((v, h) => {
        const height = Math.max((v / most) * 380 * ease(progress * 1.3 - h * 0.015), 8);
        ctx.globalAlpha = v === most ? 1 : 0.55;
        rounded(ctx, pad + h * barW + 4, base - height, barW - 8, height, 8);
      });
      ctx.globalAlpha = 0.8;
      ctx.font = `500 34px ${FONT}`;
      ctx.fillText('12 AM', pad, base + 56);
      ctx.fillText('12 PM', pad + textWidth / 2 - 50, base + 56);
      ctx.fillText('11 PM', W - pad - 100, base + 56);
      break;
    }
    case 'persona': {
      // A badge, then the name
      ctx.globalAlpha = 0.2;
      ctx.beginPath();
      ctx.arc(W / 2, 800, 190 * (0.8 + 0.2 * p), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
      if (icon) ctx.drawImage(icon, W / 2 - 100, 700, 200, 200);
      ctx.textAlign = 'center';
      fitFont(ctx, slide.title, 900, 140, textWidth);
      ctx.fillText(slide.title, W / 2, 1150);
      ctx.font = `500 54px ${FONT}`;
      const words = slide.caption.split(' ');
      const half = Math.ceil(words.length / 2);
      lines(ctx, `${words.slice(0, half).join(' ')}\n${words.slice(half).join(' ')}`, W / 2, 1270, 72);
      ctx.textAlign = 'left';
      break;
    }
  }

  // Footer: logo, name and period on every slide
  ctx.globalAlpha = 1;
  if (icon) ctx.drawImage(icon, pad, H - 180, 72, 72);
  ctx.font = `700 46px ${FONT}`;
  ctx.fillText('Tracewall', pad + (icon ? 92 : 0), H - 128);
  ctx.font = `500 34px ${FONT}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(`Recap · ${slide.period}`, pad + (icon ? 92 : 0), H - 82);
  ctx.globalAlpha = 1;
}
