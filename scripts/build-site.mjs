// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Builds the public one-page site (site/index.html) from what the extension
// itself ships: the tracker companies in data/trackers.json, their countries
// in src/places.js, the rule counts in rules/, and the comparison in
// site/compare.md. Screenshots come from store/gallery/chrome-store/.
//
// Per language (site/ for English, site/<lang>/ for the others): the home page
// (texts in scripts/site-strings.mjs), privacy/ and faq/ (PRIVACY.md and FAQ.md,
// translated in site/content/<lang>/), and bye/, opened when Tracewall is
// removed. Plus 404.html, sitemap.xml and robots.txt.
//
// The page loads nothing from other sites except GitHub's public API, from
// the visitor's browser, for the star and download counts. No analytics.
//
//   node scripts/build-site.mjs

import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync } from 'node:fs';
import { COMPANY_COUNTRY } from '../src/places.js';
import { LANGS, STRINGS } from './site-strings.mjs';
import { SITE } from '../src/pages-links.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));

export const STORE_URL = 'https://chromewebstore.google.com/detail/tracewall/hlplclffpgjedclekknpmnidcabjiejo?utm_source=site';
export const REPO = 'aakashpatel1995/tracewall';
export { SITE };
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

/** A language's address for a page ('' = home, 'privacy/', 'faq/', 'bye/'), e.g. https://tracewall.azee.ca/de/faq/ */
export const pageUrl = (lang, sub = '') => SITE + (LANGS[lang].dir ? `${LANGS[lang].dir}/` : '') + sub;

/** Fill {placeholders}. */
export const fill = (text, vars = {}) => text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));

/** Escape, then **bold** and *highlight*. */
export const rich = (text) => esc(text).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\*(.+?)\*/g, '<em>$1</em>');

/** Texts of the privacy, FAQ, goodbye and 404 pages: site/content/<lang>/. */
const content = (lang, file) => read(`site/content/${lang}/${file}`);
export const pageTexts = (lang) => JSON.parse(content(lang, 'pages.json'));

const docSource = (lang, kind) => (lang === 'en' ? read(kind === 'privacy' ? 'PRIVACY.md' : 'FAQ.md') : content(lang, `${kind}.md`));

/** The Markdown used in PRIVACY.md and FAQ.md, as HTML. Links to those files point to the site's pages. */
export function markdown(md, lang = 'en') {
  const link = (href) => (href === 'PRIVACY.md' ? pageUrl(lang, 'privacy/') : href === 'FAQ.md' ? pageUrl(lang, 'faq/') : href);
  const span = (text) => esc(text)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, href) => `<a href="${link(href)}">${t === 'PRIVACY.md' ? esc(pageTexts(lang).privacyTitle) : t}</a>`);
  const out = [];
  let title = '';
  for (const block of md.trim().split(/\n\s*\n/)) {
    const lines = block.trim().split('\n');
    if (lines[0].startsWith('# ')) title = lines[0].slice(2).trim();
    else if (lines[0].startsWith('## ')) out.push(`<h2>${span(lines[0].slice(3).trim())}</h2>`);
    else if (lines.every((l) => l.startsWith('- '))) out.push(`<ul>${lines.map((l) => `<li>${span(l.slice(2))}</li>`).join('')}</ul>`);
    else out.push(`<p>${span(lines.join(' '))}</p>`);
  }
  return { title, html: out.join('\n') };
}

const LOGO = '<svg class="mark" viewBox="0 0 128 128" aria-hidden="true"><rect x="8" y="8" width="112" height="112" rx="30" fill="#CEFF1A"/><circle cx="30" cy="64" r="6.5" fill="#0A0B08" opacity=".35"/><circle cx="54" cy="64" r="9" fill="#0A0B08" opacity=".7"/><rect x="78" y="28" width="18" height="72" rx="9" fill="#0A0B08"/></svg>';
const FAVICON = `data:image/svg+xml,${encodeURIComponent(LOGO.replace(' class="mark"', ' xmlns="http://www.w3.org/2000/svg"').replace(' aria-hidden="true"', ''))}`;

// Ink and volt: the look of every page of the site and of the extension's welcome page.
const CSS = `
:root{--bg:#0a0b08;--surface:#121410;--surface-2:#1a1d15;--line:#262a1f;--text:#f3f5ec;--muted:#a1a794;--volt:#ceff1a;--volt-2:#b8eb00;--ink:#0a0b08;--glow:rgba(206,255,26,.14);--r:22px;
color-scheme:dark;font-family:Inter,-apple-system,"Segoe UI",system-ui,sans-serif;color:var(--text);background:var(--bg)}
*{box-sizing:border-box}body{margin:0;line-height:1.55;-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:var(--volt)}a:hover{color:var(--volt-2)}
.glow{position:absolute;top:-10%;right:-10%;width:70vw;height:70vw;pointer-events:none;background:radial-gradient(closest-side,var(--glow),transparent);z-index:-1}
.wrap{max-width:1120px;margin:0 auto;padding:0 28px}
header.top{display:flex;align-items:center;justify-content:space-between;padding:26px 0}
.brand{display:flex;gap:12px;align-items:center;font-size:21px;font-weight:700;letter-spacing:-.02em;text-decoration:none;color:var(--text)}.brand:hover{color:var(--text)}.brand b{color:var(--volt)}.mark{width:34px;height:34px}
nav.main a{margin-left:24px;color:var(--muted);text-decoration:none;font-size:15px;font-weight:500}nav.main a:hover{color:var(--volt)}
.kicker{display:inline-flex;align-items:center;gap:10px;margin:0 0 22px;padding:7px 14px 7px 12px;border:1px solid var(--line);border-radius:99px;background:var(--surface);color:var(--muted);font-size:14px;font-weight:600}
.pulse{width:9px;height:9px;border-radius:50%;background:var(--volt);animation:pulse 2s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(206,255,26,.6)}70%{box-shadow:0 0 0 10px transparent}100%{box-shadow:0 0 0 0 transparent}}
h1{margin:0;font-size:clamp(44px,7vw,88px);line-height:1;font-weight:800;letter-spacing:-.04em}
h1:lang(ja),h1:lang(zh-CN),h1:lang(ko),h1:lang(hi){letter-spacing:0;line-height:1.15}
h1 em{font-style:normal;color:var(--ink);background:var(--volt);padding:0 .14em;border-radius:.16em;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.lead{font-size:20px;color:var(--muted);max-width:640px;margin:24px 0 0}
.hero{padding:64px 0 72px;text-align:center}.hero .lead{margin:26px auto 32px}
.btn{display:inline-block;padding:14px 24px;border-radius:12px;background:var(--volt);color:var(--ink);font-weight:700;text-decoration:none;font-size:16px;transition:transform .15s,background .15s}
.btn:hover{background:var(--volt-2);color:var(--ink);transform:translateY(-1px)}
.btn.ghost{background:transparent;color:var(--text);border:1px solid var(--line)}.btn.ghost:hover{border-color:var(--volt);color:var(--text)}
.btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
.facts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 28px;margin-top:30px;color:var(--muted);font-size:15px}.facts b{color:var(--volt)}
.soon{color:var(--muted);font-size:15px;margin:16px 0 0}
section{padding:72px 0;border-top:1px solid var(--line)}
h2{font-size:clamp(28px,3.6vw,40px);letter-spacing:-.03em;margin:0 0 10px;font-weight:800;line-height:1.1}
section .lead{font-size:18px;margin:0 0 32px;max-width:720px}
.card,.features div{padding:26px;border:1px solid var(--line);border-radius:var(--r);background:linear-gradient(180deg,var(--surface-2),var(--surface))}
.features{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px}
.features h3{margin:0 0 8px;font-size:18px;letter-spacing:-.01em}.features p{margin:0;color:var(--muted);font-size:15px}
.features h3::before{content:"";display:block;width:28px;height:6px;border-radius:9px;background:var(--volt);margin-bottom:16px}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:22px}.shots figure{margin:0}
.shots img{width:100%;height:auto;border-radius:16px;border:1px solid var(--line);box-shadow:0 20px 60px rgba(0,0,0,.5)}.shots figcaption{font-size:14px;color:var(--muted);margin-top:10px}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:14px}
.stats div{padding:22px;border-radius:var(--r);background:var(--surface);border:1px solid var(--line)}.stats b{display:block;font-size:34px;font-weight:800;letter-spacing:-.03em;color:var(--volt)}.stats span{color:var(--muted);font-size:14px}
.tools{display:flex;flex-wrap:wrap;gap:10px;margin-bottom:14px}
.tools input,.tools select{padding:12px 14px;border:1px solid var(--line);border-radius:12px;font:inherit;min-width:260px;background:var(--surface);color:var(--text)}
.tools input:focus,.tools select:focus{outline:2px solid var(--volt);outline-offset:1px}
.scroll{overflow-x:auto;border:1px solid var(--line);border-radius:var(--r);background:var(--surface)}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;vertical-align:top;padding:12px 14px;border-bottom:1px solid var(--line)}
thead th{background:var(--surface-2);position:sticky;top:0;color:var(--muted);font-weight:600}
tbody tr:last-child>*{border-bottom:0}#tracker-table td:last-child{white-space:nowrap}
.tag{display:inline-block;padding:2px 9px;border-radius:99px;background:var(--surface-2);border:1px solid var(--line);font-size:12px;margin:1px 0}
.domains code,code{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;background:var(--surface-2);padding:2px 7px;border-radius:6px;margin:1px 0;display:inline-block}
.compare .us{background:rgba(206,255,26,.07)}.compare th.us{color:var(--volt)}
.note{color:var(--muted);font-size:14px}.sources{margin-top:14px;font-size:13px;color:var(--muted)}.sources li{margin:4px 0;word-break:break-word}
#tracker-count{color:var(--muted);font-size:14px;margin:0 0 10px}
footer{padding:44px 0 56px;color:var(--muted);font-size:14px;border-top:1px solid var(--line)}
footer a{color:var(--muted);text-decoration:none}footer a:hover{color:var(--volt)}
.flinks{display:flex;flex-wrap:wrap;gap:8px 22px;margin:0 0 18px}
.langs{display:flex;flex-wrap:wrap;gap:6px 16px;margin:0 0 18px}.langs a[aria-current]{color:var(--text);font-weight:700}
.doc{max-width:780px;padding:56px 0 72px}.doc h1{font-size:clamp(38px,5.4vw,64px)}
.doc h2{font-size:24px;margin:44px 0 10px;letter-spacing:-.02em}.doc p,.doc li{color:#d5d9cb;font-size:17px}.doc strong{color:var(--text)}
.doc ul{padding-left:20px}.doc li{margin:8px 0}.doc li::marker{color:var(--volt)}
.faq h2{padding-top:28px;border-top:1px solid var(--line)}
.notice{padding:14px 18px;border-radius:14px;border:1px solid var(--line);background:var(--surface);color:var(--muted);font-size:14px;margin:24px 0 0}
.bye{max-width:880px;padding:56px 0 40px}.ask{margin:56px 0 18px;font-size:22px;font-weight:700}
.reasons{display:grid;grid-template-columns:1fr 1fr;gap:16px}.reasons .card{display:flex;flex-direction:column}.reasons .card p{flex:1;color:var(--muted);margin:0 0 22px}
.reasons h3{margin:0 0 8px;font-size:21px;letter-spacing:-.02em}.num{display:block;font-size:13px;font-weight:800;color:var(--volt);letter-spacing:.12em;margin-bottom:16px}
.reasons .btn{align-self:flex-start;padding:12px 20px}
.back{display:flex;align-items:center;justify-content:space-between;gap:20px;margin:36px 0 16px;padding:28px;border-radius:var(--r);background:var(--volt);color:var(--ink)}
.back h2{margin:0;font-size:24px;color:var(--ink)}.back .btn{background:var(--ink);color:var(--volt)}.back .btn:hover{color:var(--volt);background:#000}
.nf{padding:100px 0 120px;text-align:center}.nf .big{font-size:clamp(90px,18vw,200px);font-weight:800;letter-spacing:-.06em;line-height:1;color:var(--volt);margin:0}
.nf .lead{margin:20px auto 32px}
@media (max-width:760px){nav.main{display:none}.reasons{grid-template-columns:1fr}.back{flex-direction:column;align-items:flex-start}.hero{text-align:left}.btns,.facts{justify-content:flex-start}.hero .lead{margin-left:0}}
@media (prefers-reduced-motion:reduce){.pulse{animation:none}}
`;

/** The <head> shared by every page. `sub` is the page's folder ('' for home). */
function head(lang, { title, description, sub = '', alternates = true, robots = '' }) {
  const L = LANGS[lang];
  return `<!doctype html>
<html lang="${L.hreflang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${robots ? `<meta name="robots" content="${robots}">\n` : ''}<link rel="canonical" href="${pageUrl(lang, sub)}">
${alternates ? `${Object.keys(LANGS).map((l) => `<link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${pageUrl(l, sub)}">`).join('\n')}
<link rel="alternate" hreflang="x-default" href="${SITE}${sub}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="Tracewall">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${pageUrl(lang, sub)}">
<meta property="og:image" content="${SITE}img/1-popup.png">
<meta property="og:image:width" content="1280">
<meta property="og:image:height" content="800">
<meta name="twitter:card" content="summary_large_image">
<meta name="referrer" content="no-referrer">
<meta name="theme-color" content="#0a0b08">
<link rel="icon" href="${FAVICON}">
<style>${CSS}</style>`;
}

function topBar(lang, nav = true) {
  const s = STRINGS[lang], p = pageTexts(lang), home = pageUrl(lang);
  return `<div class="glow" aria-hidden="true"></div>
<div class="wrap"><header class="top"><a class="brand" href="${home}">${LOGO}<span>Trace<b>wall</b></span></a>
${nav ? `<nav class="main"><a href="${home}#features">${esc(s.navFeatures)}</a><a href="${home}#trackers">${esc(s.navTrackers)}</a><a href="${pageUrl(lang, 'faq/')}">${esc(p.navFaq)}</a><a href="${pageUrl(lang, 'privacy/')}">${esc(p.navPrivacy)}</a><a href="https://github.com/${REPO}">GitHub</a></nav>` : ''}</header></div>`;
}

function footer(lang, sub = '') {
  const s = STRINGS[lang], L = LANGS[lang];
  const store = `${STORE_URL}&hl=${L.store}`;
  return `<footer><div class="wrap">
<p class="flinks"><a href="${store}">${esc(s.store)}</a>${FIREFOX_URL ? `<a href="${FIREFOX_URL}">Firefox Add-ons</a>` : ''}<a href="https://github.com/${REPO}">${esc(s.source)}</a><a href="${pageUrl(lang, 'faq/')}">${esc(s.faq)}</a><a href="${pageUrl(lang, 'privacy/')}">${esc(s.privacy)}</a><a href="https://github.com/${REPO}/issues/new/choose">${esc(s.report)}</a></p>
<nav class="langs" aria-label="${esc(s.language)}">${Object.keys(LANGS).map((l) => `<a href="${pageUrl(l, sub)}" hreflang="${LANGS[l].hreflang}" lang="${LANGS[l].hreflang}"${l === lang ? ' aria-current="page"' : ''}>${esc(LANGS[l].name)}</a>`).join('')}</nav>
<p>${esc(s.footer)}</p>
</div></footer>`;
}

export function sitemap() {
  const urls = ['', 'faq/', 'privacy/'].flatMap((sub) => {
    const alternates = Object.keys(LANGS).map((l) => `<xhtml:link rel="alternate" hreflang="${LANGS[l].hreflang}" href="${pageUrl(l, sub)}"/>`).join('');
    return Object.keys(LANGS).map((l) => `<url><loc>${pageUrl(l, sub)}</loc>${alternates}</url>`);
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
}

/** The privacy policy or the FAQ, in one language. */
export function docPage(lang, kind) {
  const p = pageTexts(lang);
  const sub = `${kind}/`;
  const { title, html } = markdown(docSource(lang, kind), lang);
  const name = kind === 'privacy' ? p.privacyTitle : p.faqTitle;
  const notice = lang === 'en' ? '' : `<p class="notice">${esc(p.translationNote)} <a href="${pageUrl('en', sub)}" hreflang="en">${esc(p.readEnglish)}</a></p>`;
  return `${head(lang, { title: `${name} · Tracewall`, description: STRINGS[lang].description, sub })}
</head>
<body>
${topBar(lang)}
<main class="wrap"><article class="doc ${kind}">
<h1>${esc(title || name)}</h1>
${kind === 'privacy' ? notice : ''}
${html}
${kind === 'faq' ? notice : ''}
</article></main>
${footer(lang, sub)}
</body>
</html>
`;
}

/** Opened by the browser when Tracewall is removed (src/pages-links.js). */
export function byePage(lang) {
  const p = pageTexts(lang), s = STRINGS[lang];
  const exempt = JSON.parse(read(`_locales/${lang}/messages.json`)).popup_exemptSite.message;
  const targets = { report: `https://github.com/${REPO}/issues/new/choose`, faq: pageUrl(lang, 'faq/'), discuss: `https://github.com/${REPO}/discussions` };
  const words = p.byeTitle.trim().split(' ');
  const h1 = words.length > 1 ? `${esc(words.slice(0, -1).join(' '))} <em>${esc(words.at(-1))}</em>` : `<em>${esc(p.byeTitle)}</em>`;
  return `${head(lang, { title: `${p.byeTitle} · Tracewall`, description: p.byeLead, sub: 'bye/', alternates: false, robots: 'noindex' })}
</head>
<body>
${topBar(lang, false)}
<main class="wrap bye">
<h1>${h1}</h1>
<p class="lead">${esc(p.byeLead)}</p>
<p class="ask">${esc(p.byeAsk)}</p>
<div class="reasons">
${p.byeReasons.map(([title, text, label, to], i) => `<div class="card"><span class="num">0${i + 1}</span><h3>${esc(title)}</h3><p>${esc(fill(text, { exempt }))}</p><a class="btn${to === 'report' ? '' : ' ghost'}" href="${targets[to]}">${esc(label)}</a></div>`).join('\n')}
</div>
<div class="back"><h2>${esc(p.byeBack)}</h2><a class="btn" href="${STORE_URL.replace('utm_source=site', 'utm_source=bye')}&hl=${LANGS[lang].store}">${esc(p.byeReinstall)}</a></div>
<p class="note">${esc(p.byeNote)}</p>
</main>
${footer(lang, 'bye/')}
</body>
</html>
`;
}

/** site/404.html: GitHub Pages serves it for any missing address. It picks the visitor's language itself. */
export function notFoundPage() {
  const texts = Object.fromEntries(Object.keys(LANGS).map((l) => {
    const p = pageTexts(l);
    return [LANGS[l].dir, { lang: LANGS[l].hreflang, title: p.nfTitle, lead: p.nfLead, home: p.nfHome, href: pageUrl(l) }];
  }));
  const en = texts[''];
  return `${head('en', { title: `${en.title} · Tracewall`, description: en.lead, alternates: false, robots: 'noindex' })}
</head>
<body>
${topBar('en', false)}
<main class="wrap nf">
<p class="big">404</p>
<h1 id="t">${esc(en.title)}</h1>
<p class="lead" id="l">${esc(en.lead)}</p>
<a class="btn" id="h" href="${en.href}">${esc(en.home)}</a>
</main>
<script>
// The language: from the address (/de/…), else the browser's.
const T = ${JSON.stringify(texts).replace(/</g, '\\u003c')};
const fromPath = location.pathname.split('/')[1];
const nav = (navigator.language || '').toLowerCase();
const key = fromPath in T ? fromPath : nav.startsWith('pt') ? 'pt-br' : nav === 'zh-cn' || nav === 'zh' ? 'zh-cn' : (nav.split('-')[0] in T ? nav.split('-')[0] : '');
const t = T[key];
if (t && key) { document.documentElement.lang = t.lang; document.title = t.title + ' · Tracewall'; document.getElementById('t').textContent = t.title; document.getElementById('l').textContent = t.lead; const h = document.getElementById('h'); h.textContent = t.home; h.href = t.href; }
</script>
</body>
</html>
`;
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

  return `${head(lang, { title: s.title, description: s.description }).replace(`<meta property="og:title" content="${esc(s.title)}">`, `<meta property="og:title" content="${esc(s.ogTitle)}">`)}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
</head>
<body>
${topBar(lang)}
<div class="hero"><div class="wrap">
<p class="kicker"><span class="pulse" aria-hidden="true"></span>${rich(fill(s.facts[3], {}))}</p>
<h1>${rich(s.h1)}</h1>
<p class="lead">${esc(s.hero)}</p>
<div class="btns"><a class="btn" href="${store}">${esc(s.addChrome)}</a>${FIREFOX_URL ? `<a class="btn" href="${FIREFOX_URL}">${esc(s.addFirefox)}</a>` : ''}<a class="btn ghost" href="https://github.com/${REPO}">${esc(s.viewCode)}</a></div>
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

${footer(lang)}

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
  const write = (path, html) => {
    mkdirSync(new URL(path.replace(/[^/]*$/, ''), root), { recursive: true });
    writeFileSync(new URL(path, root), html);
  };
  for (const lang of Object.keys(LANGS)) {
    const dir = LANGS[lang].dir ? `site/${LANGS[lang].dir}/` : 'site/';
    write(`${dir}index.html`, page(lang));
    write(`${dir}privacy/index.html`, docPage(lang, 'privacy'));
    write(`${dir}faq/index.html`, docPage(lang, 'faq'));
    write(`${dir}bye/index.html`, byePage(lang));
  }
  write('site/404.html', notFoundPage());
  writeFileSync(new URL('site/sitemap.xml', root), sitemap());
  writeFileSync(new URL('site/robots.txt', root), `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
  console.log(`site written in ${Object.keys(LANGS).length} languages`);
}
