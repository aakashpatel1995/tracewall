// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Achievements: badges for milestones, each with levels. They are worked out
// from the totals Tracewall keeps anyway (src/blocklog.js, src/consent.js), on
// this device. A badge level, once reached, is kept in chrome.storage.local
// "achievements" ({ unlocked: { "blocks:1000": time }, seen: time }), so it stays
// after the history is cleared. The popup announces levels reached since "seen".

import { lookupTracker } from './trackers.js';
import { byCountry } from './places.js';
import { t, tp, num } from './i18n.js';
import { formatBytes } from './savings.js';

const MB = 1024 * 1024;

// Each badge: what it measures and the goal of each level.
export const ACHIEVEMENTS = [
  { id: 'blocks', icon: '🛡️', goals: [100, 1_000, 10_000, 100_000, 1_000_000] },
  { id: 'banners', icon: '🍪', goals: [1, 10, 100, 1_000] },
  { id: 'saved', icon: '💾', goals: [10 * MB, 100 * MB, 1024 * MB, 10 * 1024 * MB] },
  { id: 'companies', icon: '🕵️', goals: [10, 25, 50] },
  { id: 'countries', icon: '🌍', goals: [3, 5, 10] },
  { id: 'streak', icon: '🔥', goals: [7, 30, 90] },
];

// Rejecting a cookie banner by hand means finding the button, often behind
// "Manage options": counted at 5 seconds a banner, on the low side.
export const SECONDS_PER_BANNER = 5;

const pad = (n) => String(n).padStart(2, '0');
export const dateKey = (time) => {
  const d = new Date(time);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/**
 * Days in a row with protection, counting back from today (or from yesterday,
 * so a streak is not lost before today's first block). dates: "YYYY-MM-DD"s.
 */
export function currentStreak(dates, now = Date.now()) {
  const have = new Set(dates);
  const day = new Date(now);
  day.setHours(12, 0, 0, 0); // noon: safe across daylight-saving changes
  if (!have.has(dateKey(day))) day.setDate(day.getDate() - 1);
  let streak = 0;
  while (have.has(dateKey(day))) {
    streak++;
    day.setDate(day.getDate() - 1);
  }
  return streak;
}

/** Blocks per known company from the per-domain totals: [{ company, blocks }]. */
export function companyBlocks(domains, trackers) {
  const totals = new Map();
  for (const [host, n] of Object.entries(domains ?? {})) {
    const company = lookupTracker(trackers, host)?.company;
    if (company) totals.set(company, (totals.get(company) ?? 0) + n);
  }
  return [...totals].map(([company, blocks]) => ({ company, blocks })).sort((a, b) => b.blocks - a.blocks);
}

/** The value each badge measures, from stored data. */
export function measure({ stats, consents, trackers, dates, now }) {
  const companies = companyBlocks(stats?.domains, trackers);
  return {
    blocks: stats?.total ?? 0,
    banners: consents?.total ?? 0,
    saved: stats?.bytes ?? 0,
    companies: companies.length,
    countries: byCountry(companies).countries.length,
    streak: currentStreak(dates ?? [], now),
  };
}

/**
 * Where each badge stands. unlocked: stored levels ({ "blocks:1000": time }),
 * which count even if the value has dropped since (history cleared).
 * Returns [{ id, icon, value, level (levels reached, 0 = none), levels,
 *            reached (goal of the highest level) | null, next (goal) | null,
 *            progress (0..1 towards next), unlockedAt | null }]
 */
export function evaluate(values, unlocked = {}) {
  return ACHIEVEMENTS.map(({ id, icon, goals }) => {
    const value = values[id] ?? 0;
    let level = 0;
    goals.forEach((goal, i) => {
      if (value >= goal || unlocked[`${id}:${goal}`]) level = i + 1;
    });
    const reached = level ? goals[level - 1] : null;
    const next = goals[level] ?? null;
    const from = reached ?? 0;
    const progress = next == null ? 1 : Math.min(Math.max((value - from) / (next - from), 0), 1);
    return { id, icon, value, level, levels: goals.length, reached, next, progress, unlockedAt: reached ? unlocked[`${id}:${reached}`] ?? null : null };
  });
}

/** Levels reached by the values but not yet stored: ["blocks:1000", …]. */
export function newlyReached(values, unlocked = {}) {
  return ACHIEVEMENTS.flatMap(({ id, goals }) =>
    goals.filter((goal) => (values[id] ?? 0) >= goal && !unlocked[`${id}:${goal}`]).map((goal) => `${id}:${goal}`),
  );
}

/** "blocks:1000" -> { id: "blocks", goal: 1000, icon, level } */
export function parseKey(key) {
  const [id, goal] = key.split(':');
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  return a ? { id, goal: Number(goal), icon: a.icon, level: a.goals.indexOf(Number(goal)) + 1 } : null;
}

/**
 * Background: store any levels newly reached. Called after blocks are recorded
 * and when a banner is rejected; at most every CHECK_MS unless forced.
 */
const CHECK_MS = 60_000;
let lastCheck = 0;
export async function checkAchievements({ force = false, loadTrackers } = {}) {
  const now = Date.now();
  if (!force && now - lastCheck < CHECK_MS) return [];
  lastCheck = now;
  const { stats, consents, achievements = { unlocked: {}, seen: 0 } } = await chrome.storage.local.get(['stats', 'consents', 'achievements']);
  const keys = chrome.storage.local.getKeys ? await chrome.storage.local.getKeys() : Object.keys(await chrome.storage.local.get(null));
  const dates = keys.filter((k) => k.startsWith('history:')).map((k) => k.slice(8));
  const values = measure({ stats, consents, trackers: await loadTrackers(), dates, now });
  const fresh = newlyReached(values, achievements.unlocked);
  if (fresh.length) {
    for (const key of fresh) achievements.unlocked[key] = now;
    await chrome.storage.local.set({ achievements });
  }
  return fresh;
}

// --- Text ------------------------------------------------------------------------

export const badgeName = (id) => t(`ach_${id}_name`);
/** "Block 1,000 tracking attempts" */
export const goalText = (id, goal) => (id === 'saved' ? t('ach_saved_goal', formatBytes(goal)) : tp(`ach_${id}_goal`, goal));
/** A measured value in the badge's unit: "640" or "52.3 MB" */
export const valueText = (id, value) => (id === 'saved' ? formatBytes(value) : num(value));
