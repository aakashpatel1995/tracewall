// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// From a regional list, keep only what is tied to particular sites or ad
// servers: rules for a named host (||host^), rules limited with $domain=, and
// hiding rules written for named sites. Its broad patterns (any address
// containing /ad/, hiding a class name on every site) are left out, since
// they could hide things on sites the list was never written for.
//
// A site the list writes hiding rules for is a site people visit, so a rule
// that blocks that whole site (||site^, for example a news feed the list
// counts as an ad when other sites embed it) is left out too.
export function regionalOnly(text) {
  const lines = text.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('!') && !l.startsWith('['));
  const visited = new Set();
  for (const line of lines) {
    const cosmetic = line.match(/^([^#]*)#[@?$]?#/);
    if (!cosmetic) continue;
    for (const d of cosmetic[1].split(',')) {
      const host = d.trim().replace(/^~/, '').toLowerCase();
      if (host && !d.trim().startsWith('~') && !host.includes('*')) visited.add(host);
    }
  }
  const isVisited = (host) => {
    for (let h = host; h.includes('.'); h = h.slice(h.indexOf('.') + 1)) if (visited.has(h)) return true;
    return false;
  };

  const keep = [];
  for (const line of lines) {
    const cosmetic = line.match(/^([^#]*)#[@?$]?#/);
    if (cosmetic) {
      // Hiding exceptions (#@#) are left out: the build applies an exception
      // to every site, which would undo EasyList's hiding everywhere.
      if (cosmetic[1].trim() && !line.includes('#@#')) keep.push(line);
      continue;
    }
    // Allow rules only when limited to named sites: one without a limit would
    // let a server through on every site, undoing EasyList's block.
    if (line.startsWith('@@')) {
      if (/[$,]domain=/.test(line)) keep.push(line);
      continue;
    }
    const whole = line.match(/^\|\|([^/*^$|]+)\^?(\$|$)/);
    if (whole) {
      if (!isVisited(whole[1].toLowerCase())) keep.push(line);
      continue;
    }
    if (/[$,]domain=/.test(line)) keep.push(line);
  }
  return keep.join('\n');
}
