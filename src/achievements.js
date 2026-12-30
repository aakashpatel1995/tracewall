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
const GB = 1024 * MB;
const DAY = 86_400_000;

// Each badge: what it measures and the goal of each level. A badge with a
// company counts blocks of that company's trackers (data/trackers.json).
// Goals only ever get added: a level reached is stored as "id:goal".
export const ACHIEVEMENTS = [
  { id: 'blocks', icon: '🛡️', goals: [100, 500, 1_000, 2_500, 5_000, 10_000, 25_000, 50_000, 100_000, 250_000, 500_000, 1_000_000, 2_500_000, 5_000_000, 10_000_000] },
  { id: 'popups', icon: '🎯', goals: [1, 5, 10, 25, 50, 100, 250, 500, 1_000, 2_500, 5_000, 10_000] },
  // Wins people can see (src/wins.js): YouTube videos whose ads were removed,
  // Twitch ad breaks covered, scam sites stopped.
  { id: 'youtube', icon: '▶️', goals: [1, 10, 50, 100, 250, 500, 1_000, 2_500, 5_000] },
  { id: 'twitch', icon: '📺', goals: [1, 5, 25, 100, 250, 500, 1_000] },
  { id: 'scams', icon: '🛑', goals: [1, 3, 10, 25, 50] },
  { id: 'banners', icon: '🍪', goals: [1, 5, 10, 25, 50, 100, 250, 500, 1_000, 2_500, 5_000] },
  { id: 'saved', icon: '💾', goals: [1 * MB, 10 * MB, 50 * MB, 100 * MB, 250 * MB, 500 * MB, 1 * GB, 2.5 * GB, 5 * GB, 10 * GB, 25 * GB, 50 * GB] },
  { id: 'companies', icon: '🕵️', goals: [5, 10, 15, 20, 25, 30, 40, 50, 60, 75] },
  { id: 'countries', icon: '🌍', goals: [2, 3, 4, 5, 6, 8, 10, 12, 15] },
  { id: 'streak', icon: '🔥', goals: [3, 7, 14, 30, 60, 90, 180, 365] },
  { id: 'days', icon: '📅', goals: [1, 7, 30, 90, 180, 365, 730, 1_095] },
  { id: 'domains', icon: '🧭', goals: [10, 25, 50, 100, 200, 300, 500, 750, 1_000, 2_000] },
  { id: 'sites', icon: '🗺️', goals: [10, 25, 50, 100, 250, 500, 1_000, 2_500] },
  { id: 'dayRecord', icon: '⚡', goals: [100, 250, 500, 1_000, 2_500, 5_000, 10_000] },
  { id: 'ads', icon: '📢', category: 'Advertising', goals: [50, 500, 1_000, 5_000, 10_000, 50_000, 100_000, 500_000] },
  { id: 'analytics', icon: '📊', category: 'Analytics', goals: [50, 500, 1_000, 5_000, 10_000, 50_000, 100_000] },
  { id: 'social', icon: '👍', category: 'Social', goals: [10, 100, 500, 1_000, 5_000, 10_000] },
  { id: 'replay', icon: '🎥', category: 'Session replay', goals: [1, 10, 50, 100, 500, 1_000] },
  { id: 'marketing', icon: '📧', category: 'Marketing', goals: [10, 100, 500, 1_000, 5_000] },
  { id: 'fpSites', icon: '🖐️', goals: [1, 5, 10, 25, 50, 100] },
  { id: 'fpBlocked', icon: '🚫', goals: [1, 3, 5, 10] },
  { id: 'picked', icon: '✂️', goals: [1, 5, 10, 25, 50] },
  { id: 'google', icon: '🔍', company: 'Google', goals: [100, 1_000, 10_000, 100_000, 1_000_000] },
  { id: 'meta', icon: '📘', company: 'Meta', goals: [100, 1_000, 10_000, 100_000, 1_000_000] },
  { id: 'amazon', icon: '📦', company: 'Amazon', goals: [100, 1_000, 10_000, 100_000, 1_000_000] },
  { id: 'microsoft', icon: '🪟', company: 'Microsoft', goals: [100, 1_000, 10_000, 100_000, 1_000_000] },
];

/** Every level of every badge. */
export const LEVEL_COUNT = ACHIEVEMENTS.reduce((sum, a) => sum + a.goals.length, 0);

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

/**
 * The value each badge measures, from stored data (all of it on this device):
 * stats, consents and pop-ups closed (running totals), the 90-day history (all["history:…"]),
 * fingerprint reports, blocked fingerprinting scripts, elements hidden with
 * the picker, and the install date.
 */
export function measure(all, trackers, now = Date.now()) {
  const { stats, consents } = all;
  const companies = companyBlocks(stats?.domains, trackers);
  const values = {
    blocks: stats?.total ?? 0,
    banners: consents?.total ?? 0,
    popups: all.popups?.total ?? 0,
    youtube: all.wins?.youtube ?? 0,
    twitch: all.wins?.twitch ?? 0,
    scams: all.wins?.scams ?? 0,
    saved: stats?.bytes ?? 0,
    companies: companies.length,
    countries: byCountry(companies).countries.length,
    domains: Object.keys(stats?.domains ?? {}).length,
    days: all.installedAt ? Math.floor((now - all.installedAt) / DAY) + 1 : 0,
    fpBlocked: all.fingerprintBlocked?.length ?? 0,
    picked: Object.values(all.customSelectors ?? {}).reduce((sum, list) => sum + list.length, 0),
  };

  // Blocks by category and by company, from the all-time per-domain totals.
  const byCategory = {};
  const byCompany = Object.fromEntries(companies.map((c) => [c.company, c.blocks]));
  for (const [host, n] of Object.entries(stats?.domains ?? {})) {
    const category = lookupTracker(trackers, host)?.category;
    if (category) byCategory[category] = (byCategory[category] ?? 0) + n;
  }

  // From the 90-day history: days with blocks, sites, the busiest day.
  const dates = [];
  const sites = new Set();
  let dayRecord = 0;
  const fpSites = new Set();
  for (const [key, rows] of Object.entries(all)) {
    if (key.startsWith('history:')) {
      dates.push(key.slice(8));
      let day = 0;
      for (const r of rows) {
        if (r.site) sites.add(r.site);
        day += r.n ?? 0;
      }
      dayRecord = Math.max(dayRecord, day);
    } else if (key.startsWith('fingerprints:')) {
      for (const r of rows) fpSites.add(r.site);
    }
  }
  values.streak = currentStreak(dates, now);
  values.sites = sites.size;
  values.dayRecord = dayRecord;
  values.fpSites = fpSites.size;

  for (const a of ACHIEVEMENTS) {
    if (a.category) values[a.id] = byCategory[a.category] ?? 0;
    if (a.company) values[a.id] = byCompany[a.company] ?? 0;
  }
  return values;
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
const CHECK_MS = 5 * 60_000; // reads the whole history, so not on every block
let lastCheck = 0;
export async function checkAchievements({ force = false, loadTrackers } = {}) {
  const now = Date.now();
  if (!force && now - lastCheck < CHECK_MS) return [];
  lastCheck = now;
  const all = await chrome.storage.local.get(null);
  const achievements = all.achievements ?? { unlocked: {}, seen: 0 };
  const values = measure(all, await loadTrackers(), now);
  const fresh = newlyReached(values, achievements.unlocked);
  if (fresh.length) {
    for (const key of fresh) achievements.unlocked[key] = now;
    await chrome.storage.local.set({ achievements });
    await showWinOnBadge(true);
  }
  return fresh;
}

// A new badge level turns the toolbar badge volt until the popup is opened,
// which is where the new level is announced (with Share and Rate).
export const BADGE_COLOR = '#1f2937';
export const WIN_COLOR = '#ceff1a';
export async function showWinOnBadge(on) {
  await chrome.action.setBadgeBackgroundColor({ color: on ? WIN_COLOR : BADGE_COLOR }).catch(() => {});
  await chrome.action.setBadgeTextColor?.({ color: on ? '#000000' : '#ffffff' }).catch(() => {});
}
/** Whether a level was reached since the popup last showed the new ones. */
export async function hasUnseenWin() {
  const { achievements } = await chrome.storage.local.get('achievements');
  const shown = achievements?.shownInPopup ?? achievements?.seen ?? 0;
  return Object.values(achievements?.unlocked ?? {}).some((time) => time > shown);
}

// --- Text ------------------------------------------------------------------------

const companyOf = (id) => ACHIEVEMENTS.find((a) => a.id === id)?.company;
/** "Tracker smasher", or "Google blocker" for a company badge */
export const badgeName = (id) => (companyOf(id) ? t('ach_company_name', companyOf(id)) : t(`ach_${id}_name`));
/** "Block 1,000 tracking attempts" */
export const goalText = (id, goal) =>
  id === 'saved' ? t('ach_saved_goal', formatBytes(goal)) : companyOf(id) ? tp('ach_company_goal', goal, companyOf(id)) : tp(`ach_${id}_goal`, goal);
/** A measured value in the badge's unit: "640" or "52.3 MB" */
export const valueText = (id, value) => (id === 'saved' ? formatBytes(value) : num(value));
