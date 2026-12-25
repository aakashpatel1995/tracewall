// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Backups: the history and totals saved to a file the user keeps, and read
// back on another computer or after reinstalling. Nothing is sent anywhere.
// Settings are not included: switches that ask Chrome for a permission or go
// online (privacy, weekly summary, sponsor skipping) stay as the user set them
// on this computer.
//
// Restoring merges: rows already present are not counted twice, so the same
// file can be restored again safely, and history recorded here is kept.

import { compactDay } from '../compact.js';

export const BACKUP_KIND = 'tracewall-backup';
export const BACKUP_FORMAT = 1;
const DAY_ROW_LIMIT = 5000; // as src/blocklog.js

const DAY = /^\d{4}-\d{2}-\d{2}$/;
const MONTH = /^\d{4}-\d{2}$/;

/** Is this storage key part of a backup? */
export function isBackupKey(key) {
  if (['stats', 'consents', 'achievements', 'installedAt', 'sponsorStats'].includes(key)) return true;
  if (key.startsWith('history:') || key.startsWith('fingerprints:')) return DAY.test(key.slice(key.indexOf(':') + 1));
  if (key.startsWith('summary:')) return MONTH.test(key.slice(8));
  return false;
}

/** The backup file's contents, from everything in chrome.storage.local. */
export function makeBackup(all, appVersion, now = Date.now()) {
  const data = {};
  for (const [key, value] of Object.entries(all)) if (isBackupKey(key)) data[key] = value;
  return { kind: BACKUP_KIND, format: BACKUP_FORMAT, app: appVersion, created: now, data };
}

const isObject = (v) => v != null && typeof v === 'object' && !Array.isArray(v);
const isNumber = (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0;
const validRow = (r) => isObject(r) && isNumber(r.t) && typeof r.site === 'string' && typeof r.host === 'string';

/** Reads a parsed backup file. Throws if it is not one. */
export function readBackup(file) {
  if (!isObject(file) || file.kind !== BACKUP_KIND || file.format !== BACKUP_FORMAT || !isObject(file.data)) {
    throw new Error('not a Tracewall backup');
  }
  return file.data;
}

const maxBy = (a = {}, b = {}) => {
  const out = { ...a };
  for (const [k, v] of Object.entries(b)) if (isNumber(v) && !(out[k] >= v)) out[k] = v;
  return out;
};
const min = (a, b) => (isNumber(a) && isNumber(b) ? Math.min(a, b) : isNumber(a) ? a : isNumber(b) ? b : undefined);
const max = (a, b) => (isNumber(a) && isNumber(b) ? Math.max(a, b) : isNumber(a) ? a : isNumber(b) ? b : undefined);
const tidy = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));

function mergeDays(here = [], there, key) {
  const seen = new Set(here.map(key));
  const added = there.filter((r) => validRow(r) && !seen.has(key(r)));
  if (!added.length) return null;
  return here.concat(added).sort((a, b) => b.t - a.t);
}
const historyKey = (r) => `${r.t}\n${r.site}\n${r.host}\n${r.n ?? 1}`;
const fingerprintKey = (r) => `${r.t}\n${r.site}\n${r.host}`;

/**
 * What to write to storage to merge `data` (from readBackup) into `current`
 * (chrome.storage.local). Running totals keep the larger value, as they can't
 * be told apart; daily rows are added without repeats.
 * Returns { changes, days } where days counts the days of history that gained rows.
 */
export function mergeBackup(current, data) {
  const changes = {};
  let days = 0;
  for (const [key, value] of Object.entries(data)) {
    if (!isBackupKey(key)) continue;
    const here = current[key];
    if (key.startsWith('history:') && Array.isArray(value)) {
      const merged = mergeDays(here, value, historyKey);
      if (merged) {
        changes[key] = compactDay(merged, DAY_ROW_LIMIT);
        days++;
      }
    } else if (key.startsWith('fingerprints:') && Array.isArray(value)) {
      const merged = mergeDays(here, value, fingerprintKey);
      if (merged) changes[key] = merged;
    } else if (key.startsWith('summary:') && isObject(value) && isNumber(value.total)) {
      if (!here || value.total > here.total) changes[key] = value; // the fuller month
    } else if (key === 'stats' && isObject(value)) {
      const h = here ?? {};
      changes.stats = tidy({
        ...h,
        total: max(h.total, value.total) ?? 0,
        bytes: max(h.bytes, value.bytes),
        since: min(h.since, value.since),
        bytesSince: min(h.bytesSince, value.bytesSince),
        domains: maxBy(h.domains, isObject(value.domains) ? value.domains : {}),
      });
    } else if (key === 'consents' && isObject(value)) {
      const h = here ?? {};
      changes.consents = {
        total: max(h.total, value.total) ?? 0,
        months: maxBy(h.months, isObject(value.months) ? value.months : {}),
        days: maxBy(h.days, isObject(value.days) ? value.days : {}),
      };
    } else if (key === 'achievements' && isObject(value) && isObject(value.unlocked)) {
      const h = here ?? { unlocked: {}, seen: 0 };
      const unlocked = { ...h.unlocked };
      for (const [id, time] of Object.entries(value.unlocked)) if (isNumber(time)) unlocked[id] = min(unlocked[id], time);
      changes.achievements = { ...h, unlocked, seen: max(h.seen, value.seen) ?? 0 };
    } else if (key === 'installedAt' && isNumber(value)) {
      if (!(here <= value)) changes.installedAt = value; // the earlier install
    } else if (key === 'sponsorStats' && isObject(value)) {
      const h = here ?? {};
      changes.sponsorStats = { count: max(h.count, value.count) ?? 0, seconds: max(h.seconds, value.seconds) ?? 0 };
    }
  }
  return { changes, days };
}
