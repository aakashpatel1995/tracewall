// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds the public one-page site (site/index.html) from what the extension
// itself ships: the tracker companies in data/trackers.json, their countries
// in src/places.js, the rule counts in rules/, and the comparison in
// site/compare.md. Screenshots come from store/gallery/chrome-store/.
//
// One page per language: site/index.html (English) and site/<lang>/index.html,
// with texts from scripts/site-strings.mjs, plus sitemap.xml and robots.txt.
//
// The page loads nothing from other sites except GitHub's public API, from
// the visitor's browser, for the star and download counts. No analytics.
//
//   node scripts/build-site.mjs

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { COMPANY_COUNTRY } from '../src/places.js';
import { LANGS, STRINGS } from './site-strings.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));

export const STORE_URL = 'https://chromewebstore.google.com/detail/tracewall/hlplclffpgjedclekknpmnidcabjiejo?utm_source=site';
export const REPO = 'aakashpatel1995/tracewall';
export const SITE = 'https://tracewall.azee.ca/';
// Set to the addons.mozilla.org page once Firefox Add-ons has approved Tracewall.
export const FIREFOX_URL = '';

const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const countryEn = new Intl.DisplayNames(['en'], { type: 'region' });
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

/** A language's page address, e.g. https://tracewall.azee.ca/de/ */
export const pageUrl = (lang) => SITE + (LANGS[lang].dir ? `${LANGS[lang].dir}/` : '');

/** Fill {placeholders}. */
export const fill = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

/** Escape, then **bold** and *highlight*. */
export const rich = (text) => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');

export function sitemap() {
  const alternates = Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${pageUrl(l)}"/>`).join('');
  const urls = Object.keys(LANGS).map((l) => `<url><loc>${pageUrl(l)}</loc>${alternates}</url>`).join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls}\n</urlset>\n`;
}

export function page(lang = 'en') {
  const s = STRINGS[lang];
  const L = LANGS[lang];
  const base = L.dir ? '../' : '';
  const fmt = (n) => n.toLocaleString(L.hreflang);
  const countryName = new Intl.DisplayNames([L.hreflang, 'en'], { type: 'region' });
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
  const store = `${STORE_URL}&hl=${L.store}`;
  const shotFiles = ['1-popup', '2-follow', '3-map', '4-recap', '5-fingerprint', '6-achievements'];
  const stats = [fmt(network), rows.length, domainCount, countryCount];

  const trackerTable = rows
    .map((r) => {
      const where = r.country ? countryName.of(r.country) : '';
      return `<tr data-search="${esc([r.company, ...r.domains, ...r.categories, where, r.country ? countryEn.of(r.country) : ''].join(' ').toLowerCase())}" data-cat="${esc(r.categories.join('|'))}">
        <th scope="row">${esc(r.company)}</th>
        <td>${r.categories.map((c) => `<span class="tag">${esc(c)}</span>`).join(' ')}</td>
        <td class="domains">${r.domains.map((d) => `<code>${esc(d)}</code>`).join(' ')}</td>
        <td>${r.country ? `${flag(r.country)} ${esc(where)}` : '—'}</td>
      </tr>`;
    })
    .join('\n');

  const ld = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Tracewall',
    description: s.description,
    url: pageUrl(lang),
    applicationCategory: 'BrowserApplication',
    operatingSystem: 'Chrome, Firefox',
    softwareVersion: version,
    license: 'https://www.gnu.org/licenses/gpl-3.0.html',
    downloadUrl: STORE_URL,
    image: `${SITE}img/1-popup.png`,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    inLanguage: L.hreflang,
  };

  return `<!doctype html>
<html lang="${L.hreflang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(s.title)}</title>
<meta name="description" content="${esc(s.description)}">
<link rel="canonical" href="${pageUrl(lang)}">
${Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${pageUrl(l)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tracewall">
<meta property="og:title" content="${esc(s.ogTitle)}">
<meta property="og:description" content="${esc(s.description)}">
<meta property="og:url" content="${pageUrl(lang)}">
<meta property="og:image" content="${SITE}img/1-popup.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="800">
<meta name="twitter:card" content="summary_large_image">
<meta name="referrer" content="no-referrer">
<link rel="icon" href="${base}img/icon128.png">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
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
.soon{color:var(--muted);font-size:15px;margin:14px 0 0}.langs{display:flex;flex-wrap:wrap;gap:6px 14px}.langs a{color:var(--muted)}.langs a[aria-current]{color:var(--ink);font-weight:700;text-decoration:none}
@media (max-width:640px){nav{display:none}.btn.ghost{margin:10px 0 0}}
</style>
</head>
<body>
<div class="wrap">
<header class="top"><a class="brand" href="${pageUrl(lang)}"><img src="${base}img/icon128.png" alt=""><span>Trace<b>wall</b></span></a>
<nav><a href="#features">${esc(s.navFeatures)}</a><a href="#trackers">${esc(s.navTrackers)}</a><a href="#compare">${esc(s.navCompare)}</a><a href="https://github.com/${REPO}">GitHub</a></nav></header>
</div>
<div class="hero"><div class="wrap">
<h1>${rich(s.h1)}</h1>
<p>${esc(s.hero)}</p>
<a class="btn" href="${store}">${esc(s.addChrome)}</a>${FIREFOX_URL ? `<a class="btn" href="${FIREFOX_URL}" style="margin-left:10px">${esc(s.addFirefox)}</a>` : ''}<a class="btn ghost" href="https://github.com/${REPO}">${esc(s.viewCode)}</a>
${FIREFOX_URL ? '' : `<p class="soon">${esc(s.firefoxSoon)}</p>`}
<div class="facts">${s.facts.map((f) => `<span>${rich(fill(f, { n: languages }))}</span>`).join('')}</div>
</div></div>

<div class="wrap">
<section id="features"><h2>${esc(s.featuresH)}</h2><p class="lead">${esc(s.featuresLead)}</p>
<div class="features">
${s.features.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(fill(p, { network: fmt(network), cosmetic: fmt(cosmetic) }))}</p></div>`).join('\n')}
</div></section>

<section id="screens"><h2>${esc(s.screensH)}</h2><p class="lead">${esc(s.screensLead)}</p>
<div class="shots">${shotFiles.map((f, i) => `<figure><img src="${base}img/${f}.png" alt="${esc(s.shots[i])}" loading="lazy" width="1280" height="800"><figcaption>${esc(s.shots[i])}</figcaption></figure>`).join('')}</div></section>

<section id="numbers"><h2>${esc(s.numbersH)}</h2>
<div class="stats">
${stats.map((v, i) => `<div><b>${v}</b><span>${esc(s.stats[i])}</span></div>`).join('\n')}
<div><b id="gh-stars">–</b><span>${esc(s.stats[4])}</span></div>
<div><b id="gh-downloads">–</b><span>${esc(s.stats[5])}</span></div>
</div>
<p class="note">${esc(fill(s.numbersNote, { version }))}</p></section>

<section id="trackers"><h2>${esc(s.trackersH)}</h2>
<p class="lead">${esc(s.trackersLead)}</p>
<div class="tools"><input id="q" type="search" placeholder="${esc(s.search)}" aria-label="${esc(s.search)}">
<select id="cat" aria-label="${esc(s.allCategories)}"><option value="">${esc(s.allCategories)}</option>${categories.map((c) => `<option>${esc(c)}</option>`).join('')}</select></div>
<p id="tracker-count" data-all="${esc(s.companies)}" data-some="${esc(s.someCompanies)}">${esc(fill(s.companies, { n: rows.length }))}</p>
<div class="scroll"><table id="tracker-table"><thead><tr>${s.cols.map((c) => `<th>${esc(c)}</th>`).join('')}</tr></thead><tbody>
${trackerTable}
</tbody></table></div></section>

<section id="compare"><h2>${esc(s.compareH)}</h2>
${s.compareEnglish ? `<p class="note" lang="${L.hreflang}">${esc(s.compareEnglish)}</p>` : ''}
<div lang="en">${compareHtml(read('site/compare.md'))}</div>
</section>
</div>

<footer><div class="wrap">
<p><a href="${store}">${esc(s.store)}</a> · <a href="https://github.com/${REPO}">${esc(s.source)}</a> · <a href="https://github.com/${REPO}/blob/main/FAQ.md">${esc(s.faq)}</a> · <a href="https://github.com/${REPO}/blob/main/PRIVACY.md">${esc(s.privacy)}</a> · <a href="https://github.com/${REPO}/issues/new/choose">${esc(s.report)}</a></p>
<nav class="langs" aria-label="${esc(s.language)}">${Object.keys(LANGS).map((l) => `<a href="${pageUrl(l)}" hreflang="${LANGS[l].hreflang}" lang="${LANGS[l].hreflang}"${l === lang ? ' aria-current="page"' : ''}>${esc(LANGS[l].name)}</a>`).join('')}</nav>
<p>${esc(s.footer)}</p>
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
  const t = shown === trs.length ? count.dataset.all : count.dataset.some;
  count.textContent = t.replace('{n}', trs.length.toLocaleString('${L.hreflang}')).replace('{shown}', shown.toLocaleString('${L.hreflang}'));
}
q.addEventListener('input', filter); cat.addEventListener('change', filter);
// Live GitHub numbers (public API, no key). Leaves the dashes if GitHub is unreachable.
fetch('https://api.github.com/repos/${REPO}', { referrerPolicy: 'no-referrer' }).then((r) => r.json()).then((d) => {
  if (typeof d.stargazers_count === 'number') document.getElementById('gh-stars').textContent = d.stargazers_count.toLocaleString('${L.hreflang}');
}).catch(() => {});
fetch('https://api.github.com/repos/${REPO}/releases?per_page=100', { referrerPolicy: 'no-referrer' }).then((r) => r.json()).then((list) => {
  if (!Array.isArray(list)) return;
  const n = list.flatMap((r) => r.assets ?? []).reduce((s, a) => s + (a.download_count ?? 0), 0);
  document.getElementById('gh-downloads').textContent = n.toLocaleString('${L.hreflang}');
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
  for (const lang of Object.keys(LANGS)) {
    const dir = LANGS[lang].dir ? `site/${LANGS[lang].dir}/` : 'site/';
    mkdirSync(new URL(dir, root), { recursive: true });
    writeFileSync(new URL(`${dir}index.html`, root), page(lang));
  }
  writeFileSync(new URL('site/sitemap.xml', root), sitemap());
  writeFileSync(new URL('site/robots.txt', root), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  console.log(`site written in ${Object.keys(LANGS).length} languages`);
}
