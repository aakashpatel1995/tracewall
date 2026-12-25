// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The image for sharing a badge (src/achievements.js): 1080 x 1080, the square
// size every network shows in full. Made on this device; it shows the badge
// only, nothing about the sites the user visited.

import { t } from '../i18n.js';

export const BADGE_CARD_SIZE = 1080;
const FONT = '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
const EMOJI = '"Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif';

/** Shrink the font until text fits maxWidth. */
function fit(ctx, text, weight, size, maxWidth) {
  let s = size;
  do {
    ctx.font = `${weight} ${s}px ${FONT}`;
    s -= 4;
  } while (s > 28 && ctx.measureText(text).width > maxWidth);
}

/** badge: { icon, name, level, levels, goal } */
export function drawBadgeCard(ctx, badge, icon = null) {
  const S = BADGE_CARD_SIZE;
  const g = ctx.createLinearGradient(0, 0, S * 0.6, S);
  g.addColorStop(0, '#7b5cff');
  g.addColorStop(1, '#14112b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);

  // Rays behind the badge
  ctx.save();
  ctx.translate(S / 2, 380);
  ctx.fillStyle = 'rgba(255,255,255,0.06)';
  for (let i = 0; i < 16; i++) {
    ctx.rotate(Math.PI / 8);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-60, -700);
    ctx.lineTo(60, -700);
    ctx.fill();
  }
  ctx.restore();

  // The medal: rings, then the emoji
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.arc(S / 2, 380, 230, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(S / 2, 380, 180, 0, Math.PI * 2);
  ctx.fill();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `180px ${EMOJI}`;
  ctx.fillText(badge.icon, S / 2, 392);

  // Level dots
  const dot = 26;
  const gap = 18;
  const width = badge.levels * dot + (badge.levels - 1) * gap;
  for (let i = 0; i < badge.levels; i++) {
    ctx.fillStyle = i < badge.level ? '#ffd84d' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(S / 2 - width / 2 + dot / 2 + i * (dot + gap), 650, dot / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#ffd84d';
  ctx.letterSpacing = '6px';
  fit(ctx, t('history_achCardLevel', badge.level), 800, 40, S - 160);
  ctx.fillText(t('history_achCardLevel', badge.level), S / 2, 720);
  ctx.letterSpacing = '0px';

  ctx.fillStyle = '#ffffff';
  fit(ctx, badge.name, 900, 96, S - 160);
  ctx.fillText(badge.name, S / 2, 805);

  ctx.globalAlpha = 0.9;
  fit(ctx, `✓ ${badge.goal}`, 500, 44, S - 160);
  ctx.fillText(`✓ ${badge.goal}`, S / 2, 890);
  ctx.globalAlpha = 1;

  // Footer
  const brand = 'Tracewall';
  ctx.font = `700 40px ${FONT}`;
  const brandWidth = ctx.measureText(brand).width + (icon ? 64 : 0);
  const left = S / 2 - brandWidth / 2;
  if (icon) ctx.drawImage(icon, left, 966, 48, 48);
  ctx.textAlign = 'left';
  ctx.fillText(brand, left + (icon ? 64 : 0), 991);
  ctx.textAlign = 'center';
  ctx.globalAlpha = 0.7;
  fit(ctx, t('history_achCardNote'), 400, 26, S - 160);
  ctx.fillText(t('history_achCardNote'), S / 2, 1046);
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
}
