// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The "Share" card: an image of the "Who follows you" report, drawn on a
// canvas on this device, plus a ready-to-post text. It shows only counts and
// company names, never the sites the user visited.

import { t, tp } from '../i18n.js';

export const STORE_URL = 'https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo';
export const CARD_WIDTH = 1200; // 1200 x 630 is the preview size X, LinkedIn and others use
export const CARD_HEIGHT = 630;
const TOP_COMPANIES = 5;

/**
 * The headline both the image and the post use, e.g.
 * "39 companies tried to follow me across 134 sites this week."
 */
export function shareHeadline({ siteCount, companies }, period) {
  return t(
    'history_shareHeadline',
    tp('history_companyCount', companies.length),
    tp('history_siteCount', siteCount),
    period,
  );
}

/** Text to paste with the image. */
export function shareText(report, period) {
  const [top] = report.companies;
  const lines = [shareHeadline(report, period)];
  if (top) lines.push(tp('history_followTop', top.sites.length, top.company));
  lines.push('', t('history_sharePitch'), STORE_URL);
  return lines.join('\n');
}

// --- Drawing -------------------------------------------------------------------

const COLORS = {
  bg: '#14112b',
  bgEdge: '#231c5c',
  text: '#ffffff',
  muted: '#b8b3e6',
  accent: '#9d8fff',
  track: '#2d2766',
};
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';

/**
 * Split text into lines no wider than maxWidth at the current font. A number
 * stays on the same line as the word after it ("134 sites").
 */
function wrap(ctx, text, maxWidth) {
  const lines = [];
  let line = '';
  for (const word of text.replace(/(\d) /g, '$1\u00a0').split(' ')) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/**
 * Draw the card on a 1200 x 630 canvas context.
 * report  from whoFollows()
 * label   period label for the corner, e.g. "THIS WEEK"
 * period  phrase for the headline, e.g. "this week"
 * icon    a loaded HTMLImageElement of the Tracewall icon, or null
 */
export function drawShareCard(ctx, report, { label, period, icon }) {
  const W = CARD_WIDTH;
  const H = CARD_HEIGHT;
  const pad = 64;

  const gradient = ctx.createLinearGradient(0, 0, W, H);
  gradient.addColorStop(0, COLORS.bg);
  gradient.addColorStop(1, COLORS.bgEdge);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, W, H);

  // Brand
  if (icon) ctx.drawImage(icon, pad, 48, 52, 52);
  ctx.textBaseline = 'middle';
  ctx.font = `600 34px ${FONT}`;
  ctx.fillStyle = COLORS.text;
  const brandX = pad + (icon ? 68 : 0);
  ctx.fillText('Trace', brandX, 75);
  ctx.fillStyle = COLORS.accent;
  ctx.fillText('wall', brandX + ctx.measureText('Trace').width, 75);

  // Period, top right
  ctx.font = `700 20px ${FONT}`;
  const labelWidth = ctx.measureText(label).width + 36;
  ctx.fillStyle = COLORS.track;
  roundRect(ctx, W - pad - labelWidth, 55, labelWidth, 40, 20);
  ctx.fillStyle = COLORS.muted;
  ctx.fillText(label, W - pad - labelWidth + 18, 75);

  // Headline, at most two lines. Longer translations get a smaller font;
  // if even the smallest needs more, the second line ends in "…".
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = COLORS.text;
  const headlineText = shareHeadline(report, period);
  const maxWidth = W - pad * 2;
  let size = 50;
  let headline;
  for (; size >= 36; size -= 4) {
    ctx.font = `700 ${size}px ${FONT}`;
    headline = wrap(ctx, headlineText, maxWidth);
    if (headline.length <= 2) break;
  }
  size = Math.max(size, 36);
  if (headline.length > 2) {
    let last = headline.slice(1).join(' ');
    while (ctx.measureText(`${last}…`).width > maxWidth && last.length > 1) last = last.slice(0, -1);
    headline = [headline[0], `${last.trimEnd()}…`];
  }
  let y = 178;
  for (const line of headline) {
    ctx.fillText(line, pad, y);
    y += size + 10;
  }

  // Top companies
  // Bars show each company's share of all the sites, as on the history page.
  const top = report.companies.slice(0, TOP_COMPANIES);
  const total = Math.max(report.siteCount, 1);
  const nameWidth = 300;
  const countWidth = 150;
  const barX = pad + nameWidth;
  const barWidth = W - pad * 2 - nameWidth - countWidth;
  y += 14;
  ctx.textBaseline = 'middle';
  for (const { company, sites } of top) {
    ctx.font = `500 28px ${FONT}`;
    ctx.fillStyle = COLORS.text;
    let name = company;
    while (ctx.measureText(name).width > nameWidth - 24 && name.length > 4) name = `${name.slice(0, -2)}…`;
    ctx.fillText(name, pad, y);

    ctx.fillStyle = COLORS.track;
    roundRect(ctx, barX, y - 9, barWidth, 18, 9);
    ctx.fillStyle = COLORS.accent;
    roundRect(ctx, barX, y - 9, Math.max((sites.length / total) * barWidth, 18), 18, 9);

    ctx.font = `400 24px ${FONT}`;
    ctx.fillStyle = COLORS.muted;
    const count = tp('history_siteCount', sites.length);
    ctx.fillText(count, W - pad - ctx.measureText(count).width, y);
    y += 52;
  }

  // Footer, shrunk to fit one line if a translation is longer
  const footer = t('history_shareCardFooter');
  let footerSize = 22;
  ctx.font = `400 ${footerSize}px ${FONT}`;
  while (ctx.measureText(footer).width > W - pad * 2 && footerSize > 14) {
    footerSize -= 1;
    ctx.font = `400 ${footerSize}px ${FONT}`;
  }
  ctx.fillStyle = COLORS.muted;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(footer, pad, H - 44);
}
