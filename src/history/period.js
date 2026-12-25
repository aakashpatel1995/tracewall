// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// The history page's period (24 hours … all time), for data kept as totals.

/** Banners rejected in the chosen period: by day for the last 14 days, by month beyond. */
export function bannersIn(consents, days, now = new Date()) {
  if (!days) return consents?.total ?? 0;
  const start = new Date(now);
  start.setDate(start.getDate() - days + 1);
  const key = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
  if (days <= 14) {
    const from = `${key(start)}-${String(start.getDate()).padStart(2, '0')}`;
    return Object.entries(consents?.days ?? {}).reduce((sum, [d, n]) => (d >= from ? sum + n : sum), 0);
  }
  return Object.entries(consents?.months ?? {}).reduce((sum, [m, n]) => (m >= key(start) ? sum + n : sum), 0);
}
