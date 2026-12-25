// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds the public one-page site (site/index.html) from what the extension
// itself ships: the tracker companies in data/trackers.json, their countries
// in src/places.js, the rule counts in rules/, and the comparison in
// site/compare.md. Screenshots come from store/gallery/chrome-store/.
//
// The page loads nothing from other sites except GitHub's public API, from
// the visitor's browser, for the star and download counts. No analytics.
//
//   node scripts/build-site.mjs

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { COMPANY_COUNTRY } from '../src/places.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));

export const STORE_URL = 'https://chromewebstore.google.com/detail/tracewall/hlplclffpgjedclekknpmnidcabjiejo?utm_source=site';
export const REPO = 'aakashpatel1995/tracewall';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const fmt = (n) => n.toLocaleString('en-US');
const countryName = new Intl.DisplayNames(['en'], { type: 'region' });
const flag = (code) => String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));

/** Inline Markdown used in compare.md: **bold**, *italic*, [text](url), bare URLs. */
export function inline(md) {
  return esc(md)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>')
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, '$1<a href="$2" rel="noopener">$2</a>')
    .replace(/\[(\d+)\]/g, '<sup><a href="#src-$1">[$1]</a></sup>');
}

/** The comparison table, its notes and its numbered sources, from compare.md. */
export function compareHtml(md) {
  const body = md.replace(/<!--[\s\S]*?-->/g, '');
  const lines = body.split('\n');
  const table = lines.filter((l) => l.startsWith('|') && !/^\|\s*-/.test(l)).map((l) => l.slice(1, -1).split('|').map((c) => c.trim()));
  const [head, ...rows] = table;
  // Paragraphs before "## How Tracewall handles…", other than the title and the table.
  const intro = body
    .split(/^## /m)[0]
    .split(/\n\s*\n/)
    .map((para) => para.trim().replace(/\s*\n\s*/g, ' '))
    .filter((para) => para && !para.startsWith('#') && !para.startsWith('|'));
  const sources = [...body.matchAll(/^(\d+)\. (.+?)(?=\n\d+\. |\n\n|$)/gms)].map(([, n, text]) => `<li id="src-${n}">${inline(text.replace(/\s*\n\s*/g, ' '))}</li>`);
  return `
    ${intro.map((l) => `<p class="note">${inline(l)}</p>`).join('\n')}
    <div class="scroll"><table class="compare">
      <thead><tr>${head.map((c, i) => `<th${i === 1 ? ' class="us"' : ''}>${inline(c)}</th>`).join('')}</tr></thead>
      <tbody>${rows.map((r) => `<tr>${r.map((c, i) => (i ? `<td${i === 1 ? ' class="us"' : ''}>${inline(c)}</td>` : `<th scope="row">${inline(c)}</th>`)).join('')}</tr>`).join('\n')}</tbody>
    </table></div>
    <details class="sources"><summary>Sources</summary><ol>${sources.join('')}</ol></details>`;
}

/** One row per company: name, categories, domains, country. */
export function trackerRows(trackers, countries = COMPANY_COUNTRY) {
  return Object.entries(trackers)
    .map(([company, byCategory]) => ({
      company,
      categories: Object.keys(byCategory),
      domains: Object.values(byCategory).flat(),
      country: countries[company] ?? null,
    }))
    .sort((a, b) => b.domains.length - a.domains.length || a.company.localeCompare(b.company));
}

function page() {
  const trackers = json('data/trackers.json');
  const rows = trackerRows(trackers);
  const domainCount = rows.reduce((n, r) => n + r.domains.length, 0);
  const countryCount = new Set(rows.map((r) => r.country).filter(Boolean)).size;
  const categories = [...new Set(rows.flatMap((r) => r.categories))].sort();
  const count = (file) => json(`rules/${file}.json`).length;
  const network = count('ads') + count('privacy') + count('cookies');
  const cosmetic = Object.values(json('rules/specific.json')).flat().length;
  const version = json('manifest.json').version;
  const languages = readdirSync(new URL('_locales/', root)).length;

  const shots = [
    ['1-popup', 'The popup: what was blocked on this page, and who tried to fingerprint you'],
    ['2-follow', 'Who follows you: the companies that followed you across the most sites'],
    ['3-map', 'Where the companies that tried to track you are based'],
    ['4-recap', 'Monthly and yearly recap slides you can share'],
    ['5-fingerprint', 'A warning when a script tries to fingerprint your device'],
    ['6-achievements', 'Achievements: 22 badges with 165 levels'],
  ];

  const trackerTable = rows
    .map(
      (r) => `<tr data-search="${esc([r.company, ...r.domains, ...r.categories, r.country ? countryName.of(r.country) : ''].join(' ').toLowerCase())}" data-cat="${esc(r.categories.join('|'))}">
        <th scope="row">${esc(r.company)}</th>
        <td>${r.categories.map((c) => `<span class="tag">${esc(c)}</span>`).join(' ')}</td>
        <td class="domains">${r.domains.map((d) => `<code>${esc(d)}</code>`).join(' ')}</td>
        <td>${r.country ? `${flag(r.country)} ${esc(countryName.of(r.country))}` : '—'}</td>
      </tr>`,
    )
    .join('\n');

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tracewall: free, open-source ad and tracker blocker for Chrome</title>
<meta name="description" content="Tracewall blocks ads and trackers, rejects cookie banners and spots fingerprinting, then shows which companies followed you across the web. Free, open source, nothing leaves your device.">
<meta property="og:title" content="Tracewall: see who was tracing you">
<meta property="og:description" content="Free, open-source ad and tracker blocker for Chrome that shows which companies follow you. Nothing leaves your device.">
<meta property="og:image" content="img/1-popup.png">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="img/icon128.png">
<style>
:root{--brand:#5b3ee6;--ink:#14121f;--muted:#5e5a73;--line:#e7e5f0;--soft:#f4f2fd;font-family:Inter,-apple-system,"Segoe UI",system-ui,sans-serif;color:var(--ink)}
*{box-sizing:border-box}body{margin:0;line-height:1.5}a{color:var(--brand)}
.wrap{max-width:1120px;margin:0 auto;padding:0 24px}
header.top{display:flex;align-items:center;justify-content:space-between;padding:20px 0}
.brand{display:flex;gap:10px;align-items:center;font-size:20px;text-decoration:none;color:var(--ink)}.brand img{width:32px}.brand b{color:var(--brand)}
nav a{margin-left:20px;color:var(--muted);text-decoration:none;font-size:15px}nav a:hover{color:var(--brand)}
.hero{padding:56px 0 40px;text-align:center;background:radial-gradient(900px 400px at 50% 0%,#ebe6ff,transparent)}
.hero h1{font-size:clamp(36px,6vw,64px);line-height:1.05;letter-spacing:-.035em;margin:0 auto;max-width:820px}.hero h1 em{font-style:normal;color:var(--brand)}
.hero p{font-size:20px;color:var(--muted);max-width:640px;margin:20px auto 28px}
.btn{display:inline-block;padding:14px 26px;border-radius:12px;background:var(--brand);color:#fff;font-weight:700;text-decoration:none;font-size:17px}
.btn.ghost{background:#fff;color:var(--ink);border:1px solid var(--line);margin-left:10px}
.facts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 28px;margin-top:28px;color:var(--muted);font-size:15px}.facts b{color:var(--ink)}
section{padding:56px 0;border-top:1px solid var(--line)}h2{font-size:32px;letter-spacing:-.02em;margin:0 0 8px}.lead{color:var(--muted);margin:0 0 28px;max-width:720px}
.features{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
.features div{padding:20px;border:1px solid var(--line);border-radius:14px;background:#fff}.features h3{margin:0 0 6px;font-size:17px}.features p{margin:0;color:var(--muted);font-size:15px}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:20px}.shots figure{margin:0}.shots img{width:100%;height:auto;border-radius:14px;border:1px solid var(--line)}.shots figcaption{font-size:14px;color:var(--muted);margin-top:6px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:14px}.stats div{padding:18px;border-radius:14px;background:var(--soft)}.stats b{display:block;font-size:28px;color:var(--brand)}.stats span{color:var(--muted);font-size:14px}
.tools{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}.tools input,.tools select{padding:10px 12px;border:1px solid var(--line);border-radius:10px;font:inherit;min-width:260px}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:14px}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;vertical-align:top;padding:10px 12px;border-bottom:1px solid var(--line)}thead th{background:var(--soft);position:sticky;top:0}
tbody tr:last-child>*{border-bottom:0}.tag{display:inline-block;padding:1px 8px;border-radius:99px;background:var(--soft);font-size:12px;margin:1px 0}
.domains code{display:inline-block;font-size:12px;background:#f6f6f9;padding:1px 6px;border-radius:6px;margin:1px 0}
.compare .us{background:#f1edff}.note{color:var(--muted);font-size:14px}.sources{margin-top:12px;font-size:13px;color:var(--muted)}.sources li{margin:4px 0;word-break:break-word}
#tracker-count{color:var(--muted);font-size:14px;margin:0 0 10px}
footer{padding:40px 0;color:var(--muted);font-size:14px;border-top:1px solid var(--line)}
@media (max-width:640px){nav{display:none}.btn.ghost{margin:10px 0 0}}
</style>
</head>
<body>
<div class="wrap">
<header class="top"><a class="brand" href="#"><img src="img/icon128.png" alt=""><span>Trace<b>wall</b></span></a>
<nav><a href="#features">Features</a><a href="#trackers">Tracker directory</a><a href="#compare">Compare</a><a href="https://github.com/${REPO}">GitHub</a></nav></header>
</div>
<div class="hero"><div class="wrap">
<h1>Block ads. See who was <em>tracing</em> you.</h1>
<p>A free, open-source ad and tracker blocker for Chrome that shows which companies followed you across the web, and keeps all of it on your device.</p>
<a class="btn" href="${STORE_URL}">Add to Chrome, it's free</a><a class="btn ghost" href="https://github.com/${REPO}">View the code</a>
<div class="facts"><span><b>No</b> account</span><span><b>No</b> analytics</span><span><b>No</b> servers</span><span><b>GPL-3.0</b> open source</span><span><b>${languages}</b> languages</span></div>
</div></div>

<div class="wrap">
<section id="features"><h2>What it does</h2><p class="lead">Everything runs in your browser. Tracewall has no servers, so there is nothing to send your browsing to.</p>
<div class="features">
<div><h3>Blocks ads and trackers</h3><p>${fmt(network)} network rules from EasyList, EasyPrivacy and the EasyList Cookie List, plus ${fmt(cosmetic)} rules that hide leftover ad boxes.</p></div>
<div><h3>Who follows you</h3><p>The companies that followed you across the most sites, the sites they were on, and a map of where they're based.</p></div>
<div><h3>Rejects cookie banners</h3><p>Clicks "Reject all" for you where it knows the banner, and hides the rest.</p></div>
<div><h3>Spots fingerprinting</h3><p>Warns when a script tries to recognise your device without cookies, and blocks known trackers automatically.</p></div>
<div><h3>Hides sponsored Google results</h3><p>The ads mixed into Google search, including sponsored products.</p></div>
<div><h3>Recaps and badges</h3><p>Monthly and yearly story slides, and 22 badges with 165 levels, each shareable as an image.</p></div>
</div></section>

<section id="screens"><h2>Screens</h2><p class="lead">Screens 2, 3, 4 and 6 use sample browsing history.</p>
<div class="shots">${shots.map(([f, alt]) => `<figure><img src="img/${f}.png" alt="${esc(alt)}" loading="lazy" width="1280" height="800"><figcaption>${esc(alt)}</figcaption></figure>`).join('')}</div></section>

<section id="numbers"><h2>In numbers</h2>
<div class="stats">
<div><b>${fmt(network)}</b><span>network blocking rules</span></div>
<div><b>${rows.length}</b><span>tracker companies named</span></div>
<div><b>${domainCount}</b><span>of their domains recognised</span></div>
<div><b>${countryCount}</b><span>countries they're based in</span></div>
<div><b id="gh-stars">–</b><span>GitHub stars</span></div>
<div><b id="gh-downloads">–</b><span>downloads from GitHub</span></div>
</div>
<p class="note">Version ${esc(version)}. GitHub numbers are loaded live from GitHub's public API by your browser; nothing else on this page loads from another site.</p></section>

<section id="trackers"><h2>Tracker directory</h2>
<p class="lead">The companies Tracewall recognises by name when it blocks them, with their domains and the country of their head office. Tracewall blocks many more domains through its filter lists; these are the ones it can put a company name on.</p>
<div class="tools"><input id="q" type="search" placeholder="Search a company or domain, e.g. adnxs.com" aria-label="Search trackers">
<select id="cat" aria-label="Category"><option value="">All categories</option>${categories.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
<p id="tracker-count">${rows.length} companies</p>
<div class="scroll"><table id="tracker-table"><thead><tr><th>Company</th><th>What for</th><th>Domains</th><th>Based in</th></tr></thead><tbody>
${trackerTable}
</tbody></table></div></section>

<section id="compare"><h2>How Tracewall compares</h2>
${compareHtml(read('site/compare.md'))}
</section>
</div>

<footer><div class="wrap">
<p><a href="${STORE_URL}">Chrome Web Store</a> · <a href="https://github.com/${REPO}">Source code</a> · <a href="https://github.com/${REPO}/blob/main/PRIVACY.md">Privacy policy</a> · <a href="https://github.com/${REPO}/issues">Report a problem</a></p>
<p>Tracewall is free software under the GPL-3.0. Filter lists by the EasyList authors. Product and company names belong to their owners and are used only to identify them. This page uses no cookies and no analytics.</p>
</div></footer>

<script>
// Search and filter the tracker directory.
const q = document.getElementById('q'), cat = document.getElementById('cat'), count = document.getElementById('tracker-count');
const trs = [...document.querySelectorAll('#tracker-table tbody tr')];
function filter() {
  const text = q.value.trim().toLowerCase(), c = cat.value;
  let shown = 0;
  for (const tr of trs) {
    const ok = (!text || tr.dataset.search.includes(text)) && (!c || tr.dataset.cat.split('|').includes(c));
    tr.hidden = !ok; if (ok) shown++;
  }
  count.textContent = shown === trs.length ? trs.length + ' companies' : shown + ' of ' + trs.length + ' companies';
}
q.addEventListener('input', filter); cat.addEventListener('change', filter);
// Live GitHub numbers (public API, no key). Leaves the dashes if GitHub is unreachable.
fetch('https://api.github.com/repos/${REPO}', { referrerPolicy: 'no-referrer' }).then((r) => r.json()).then((d) => {
  if (typeof d.stargazers_count === 'number') document.getElementById('gh-stars').textContent = d.stargazers_count.toLocaleString();
}).catch(() => {});
fetch('https://api.github.com/repos/${REPO}/releases?per_page=100', { referrerPolicy: 'no-referrer' }).then((r) => r.json()).then((list) => {
  if (!Array.isArray(list)) return;
  const n = list.flatMap((r) => r.assets ?? []).reduce((s, a) => s + (a.download_count ?? 0), 0);
  document.getElementById('gh-downloads').textContent = n.toLocaleString();
}).catch(() => {});
</script>
</body>
</html>
`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  mkdirSync(new URL('site/img/', root), { recursive: true });
  for (const f of readdirSync(new URL('store/gallery/chrome-store/', root))) copyFileSync(new URL(`store/gallery/chrome-store/${f}`, root), new URL(`site/img/${f}`, root));
  copyFileSync(new URL('icons/icon128.png', root), new URL('site/img/icon128.png', root));
  writeFileSync(new URL('site/index.html', root), page());
  console.log('site/index.html written');
}
