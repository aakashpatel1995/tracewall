// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Tracewall versions are release dates: year.month.day, with .1, .2 ... for a
// second or third release on the same day.
//
//   2026.12.28     first release of 28 December 2026
//   2026.12.28.1   another one the same day
//   2027.1.5       next release
//
// No leading zeros (2027.1.5, not 2027.01.05): Chrome does not accept them.
// Every part stays far below Chrome's limit of 65535, and each version is
// higher than the one before, including the old 1.x numbers.

import { isNewer } from '../../src/version.js';

/** The version for a release made on `date` (local time) after `current`. */
export function nextVersion(current, date = new Date()) {
  const day = `${date.getFullYear()}.${date.getMonth() + 1}.${date.getDate()}`;
  let next = day;
  if (current === day) next = `${day}.1`;
  else if (current.startsWith(`${day}.`)) next = `${day}.${Number(current.split('.')[3]) + 1}`;
  if (!isNewer(next, current)) {
    throw new Error(`${next} would not be higher than ${current}: check the computer's date.`);
  }
  return next;
}
