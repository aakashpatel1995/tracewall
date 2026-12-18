// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Who is behind a blocked domain. The data is a hand-maintained file,
// data/trackers.json, shaped as { company: { category: [domains] } }.
// It ships with the extension, so looking a domain up never touches the network.

let index;

/** Load the data once and turn it into a Map of domain -> { company, category }. */
export function loadTrackers() {
  index ??= fetch(chrome.runtime.getURL('data/trackers.json'))
    .then((response) => response.json())
    .then((data) => {
      const map = new Map();
      for (const [company, categories] of Object.entries(data)) {
        for (const [category, domains] of Object.entries(categories)) {
          for (const domain of domains) map.set(domain, { company, category });
        }
      }
      return map;
    });
  return index;
}

/** Find the owner of a hostname: tries a.b.example.com, then b.example.com, then example.com. */
export function lookupTracker(map, hostname) {
  const labels = hostname.split('.');
  for (let i = 0; i < labels.length - 1; i++) {
    const match = map.get(labels.slice(i).join('.'));
    if (match) return match;
  }
  return null;
}
