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
import { writeReadmes } from './build-readmes.mjs';
import { SITE } from '../src/pages-links.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const json = (path) => JSON.parse(read(path));

export const STORE_URL = 'https://chromewebstore.google.com/detail/tracewall/hlplclffpgjedclekknpmnidcabjiejo?utm_source=site';
export const REPO = 'aakashpatel1995/tracewall';
export { SITE };
// Set to the addons.mozilla.org page once Firefox Add-ons has approved Tracewall.
export const FIREFOX_URL = 'https://addons.mozilla.org/firefox/addon/tracewall-adblocker/'; // live since 2026-12-31 (desktop and Android)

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
export function compareHtml(md, sourcesLabel = 'Sources') {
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
    <details class="sources"><summary>${esc(sourcesLabel)}</summary><ol>${sources.join('')}</ol></details>`;
}

/** Words for the "Sources" fold under the comparison table. */
const SOURCES_LABEL = { en: 'Sources', de: 'Quellen', es: 'Fuentes', fr: 'Sources', hi: 'स्रोत', id: 'Sumber', it: 'Fonti', ja: '出典', ko: '출처', pt_BR: 'Fontes', ru: 'Источники', tr: 'Kaynaklar', zh_CN: '来源' };

/** The comparison in the page's language: site/content/<lang>/compare.md, translated from site/compare.md. */
function compareSection(lang) {
  const file = lang === 'en' ? 'site/compare.md' : `site/content/${lang}/compare.md`;
  return `<div lang="${LANGS[lang].hreflang}">${compareHtml(read(file), SOURCES_LABEL[lang])}</div>`;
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

const LOGO = '<svg class="mark" viewBox="0 0 128 128" aria-hidden="true"><rect x="8" y="8" width="112" height="112" rx="30" fill="#CEFF1A"/><circle cx="30" cy="64" r="6.5" fill="#000" opacity=".35"/><circle cx="54" cy="64" r="9" fill="#000" opacity=".7"/><rect x="78" y="28" width="18" height="72" rx="9" fill="#000"/></svg>';
const FAVICON = `data:image/svg+xml,${encodeURIComponent(LOGO.replace(' class="mark"', ' xmlns="http://www.w3.org/2000/svg"').replace(' aria-hidden="true"', ''))}`;

// Black, white and volt, with clean spacing: the look of every page of the site
// and of the extension's welcome page.
const CSS = `
:root{--bg:#000;--surface:#0a0a0a;--line:#1e1e1e;--line-2:#2c2c2c;--text:#fff;--muted:#8c8c8c;--volt:#ceff1a;--volt-2:#dcff5c;--ink:#000;
color-scheme:dark;font-family:Inter,-apple-system,"Helvetica Neue","Segoe UI",system-ui,sans-serif;color:var(--text);background:var(--bg)}
*{box-sizing:border-box}body{margin:0;line-height:1.6;-webkit-font-smoothing:antialiased;overflow-x:hidden;font-weight:400}
a{color:var(--text);text-decoration-color:var(--volt);text-underline-offset:3px}a:hover{color:var(--volt)}
:focus-visible{outline:2px solid var(--volt);outline-offset:3px}
.glow{display:none}
.wrap{max-width:1200px;margin:0 auto;padding:0 40px}
header.top{display:flex;align-items:center;justify-content:space-between;padding:30px 0}
.brand{display:flex;gap:14px;align-items:center;font-size:15px;font-weight:600;letter-spacing:.32em;text-transform:uppercase;text-decoration:none;color:var(--text)}.brand:hover{color:var(--text)}.brand b{color:var(--volt);font-weight:600}.mark{width:26px;height:26px}
nav.main a{margin-left:34px;color:var(--text);text-decoration:none;font-size:12px;font-weight:500;letter-spacing:.18em;text-transform:uppercase;opacity:.75}nav.main a:hover{opacity:1;color:var(--text)}
.kicker{display:inline-flex;align-items:center;gap:12px;margin:0 0 36px;color:var(--muted);font-size:12px;font-weight:500;letter-spacing:.24em;text-transform:uppercase}
.kicker b{color:var(--text);font-weight:500}
.pulse{width:7px;height:7px;border-radius:50%;background:var(--volt);animation:pulse 2.4s infinite}
@keyframes pulse{0%{box-shadow:0 0 0 0 rgba(206,255,26,.5)}70%{box-shadow:0 0 0 9px transparent}100%{box-shadow:0 0 0 0 transparent}}
h1{margin:0;font-size:clamp(42px,6.4vw,84px);line-height:1.04;font-weight:500;letter-spacing:-.035em}
h1 em{font-style:normal;color:var(--volt)}
h1:lang(ja),h1:lang(zh-CN),h1:lang(ko),h1:lang(hi){letter-spacing:0;line-height:1.2}
.lead{font-size:19px;color:var(--muted);max-width:620px;margin:28px 0 0;font-weight:400}
.hero{padding:120px 0 120px;text-align:center}.hero .lead{margin:30px auto 48px}
.btn{display:inline-block;padding:17px 34px;border-radius:2px;background:var(--volt);color:var(--ink);font-weight:600;text-decoration:none;font-size:12px;letter-spacing:.2em;text-transform:uppercase;border:1px solid var(--volt);transition:background .2s,color .2s,border-color .2s}
.btn:hover{background:transparent;color:var(--volt)}
.btn.ghost{background:transparent;color:var(--text);border:1px solid #6b6b6b}.btn.ghost:hover{border-color:var(--text);color:var(--text)}
.btns{display:flex;flex-wrap:wrap;gap:14px;justify-content:center}
.facts{display:flex;flex-wrap:wrap;justify-content:center;gap:12px 40px;margin-top:56px;color:var(--muted);font-size:12px;letter-spacing:.18em;text-transform:uppercase}.facts b{color:var(--text);font-weight:500}
.soon{color:var(--muted);font-size:13px;margin:22px 0 0;letter-spacing:.04em}
section{padding:120px 0;border-top:1px solid var(--line)}
section>h2::before{content:attr(data-n);display:block}
h2{font-size:clamp(30px,3.6vw,46px);letter-spacing:-.03em;margin:0 0 16px;font-weight:500;line-height:1.1}
section .lead{font-size:18px;margin:0 0 64px;max-width:680px}
.features{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line);border-left:1px solid var(--line);counter-reset:f}
.features div{padding:36px 30px 40px;border-right:1px solid var(--line);border-bottom:1px solid var(--line);counter-increment:f;transition:background .2s}
.features div:hover{background:var(--surface)}
.features h3{margin:0 0 12px;font-size:17px;font-weight:500;letter-spacing:-.01em}.features p{margin:0;color:var(--muted);font-size:15px}
.features h3::before{content:counter(f,decimal-leading-zero);display:block;color:var(--volt);font-size:12px;letter-spacing:.2em;margin-bottom:28px;font-weight:500}
.card{padding:36px 32px;border:1px solid var(--line);border-radius:0;background:transparent}
.shots{display:grid;grid-template-columns:repeat(auto-fit,minmax(340px,1fr));gap:48px 32px}.shots figure{margin:0}
.shots img{width:100%;height:auto;border-radius:0;border:1px solid var(--line)}.shots figcaption{font-size:13px;color:var(--muted);margin-top:16px;letter-spacing:.02em}
.stats{display:grid;grid-template-columns:repeat(4,1fr);border-top:1px solid var(--line)}
.stats div{padding:36px 24px 8px 0}.stats b{display:block;font-size:44px;font-weight:400;letter-spacing:-.04em;color:var(--text)}.stats div:first-child b{color:var(--volt)}
.stats span{display:block;margin-top:8px;color:var(--muted);font-size:12px;letter-spacing:.18em;text-transform:uppercase;line-height:1.5}
.tools{display:flex;flex-wrap:wrap;gap:12px;margin-bottom:20px}
.tools input,.tools select{padding:15px 16px;border:1px solid #6b6b6b;border-radius:0;font:inherit;font-size:14px;min-width:280px;background:transparent;color:var(--text)}
.tools input:focus,.tools select:focus{outline:none;border-color:var(--volt)}
.scroll{overflow-x:auto;border-top:1px solid var(--line-2)}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{text-align:left;vertical-align:top;padding:16px 16px 16px 0;border-bottom:1px solid var(--line)}
thead th{background:var(--bg);position:sticky;top:0;color:var(--muted);font-weight:500;font-size:12px;letter-spacing:.18em;text-transform:uppercase}
tbody th{font-weight:500}
#tracker-table td:last-child{white-space:nowrap}
.tag{display:inline-block;padding:0;margin:0 10px 2px 0;font-size:12px;color:var(--muted);letter-spacing:.04em}
.domains code,code{font:12px ui-monospace,SFMono-Regular,Menlo,monospace;color:#c9c9c9;background:transparent;padding:0;margin:0 12px 2px 0;display:inline-block}
.compare .us{background:rgba(206,255,26,.05)}.compare th.us{color:var(--volt)}.compare td,.compare th{padding-left:16px}
.note{color:var(--muted);font-size:13px}.sources{margin-top:20px;font-size:12px;color:var(--muted)}.sources li{margin:6px 0;word-break:break-word}
#tracker-count{color:var(--muted);font-size:12px;letter-spacing:.16em;text-transform:uppercase;margin:0 0 16px}
footer{padding:72px 0 80px;color:var(--muted);font-size:13px;border-top:1px solid var(--line)}
footer a{color:var(--muted);text-decoration:none}footer a:hover{color:var(--text)}
.flinks{display:flex;flex-wrap:wrap;gap:10px 32px;margin:0 0 28px;font-size:12px;letter-spacing:.2em;text-transform:uppercase}
.langs{display:flex;flex-wrap:wrap;gap:8px 20px;margin:0 0 28px}.langs a[aria-current]{color:var(--text)}
.doc{max-width:760px;padding:96px 0 120px}.doc h1{font-size:clamp(36px,4.8vw,60px);margin-bottom:40px}
.doc h2{font-size:22px;margin:64px 0 16px;letter-spacing:-.015em}.doc p,.doc li{color:#c4c4c4;font-size:17px;line-height:1.75}.doc strong{color:var(--text);font-weight:600}
.doc a{color:var(--volt)}
.doc ul{padding-left:20px}.doc li{margin:10px 0}.doc li::marker{color:var(--volt)}
.faq h2{padding-top:44px;border-top:1px solid var(--line);margin-top:44px}
.notice{padding:18px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line);color:var(--muted);font-size:14px;margin:32px 0 0}
.bye{max-width:960px;padding:96px 0 72px}.ask{margin:88px 0 0;line-height:1.5;padding-bottom:20px;font-size:12px;font-weight:500;letter-spacing:.22em;text-transform:uppercase;color:var(--muted)}
.reasons{display:grid;grid-template-columns:1fr 1fr;border-top:1px solid var(--line);border-left:1px solid var(--line)}
.reasons .card{display:flex;flex-direction:column;border-top:0;border-left:0}.reasons .card p{flex:1;color:var(--muted);margin:0 0 32px}
.reasons h3{margin:0 0 12px;font-size:20px;font-weight:500;letter-spacing:-.015em}.num{display:block;font-size:12px;font-weight:500;color:var(--volt);letter-spacing:.2em;margin-bottom:28px}
.reasons .btn{align-self:flex-start;padding:14px 24px;font-size:12px}
.back{display:flex;align-items:center;justify-content:space-between;gap:24px;margin:72px 0 24px;padding:44px 0;border-top:1px solid var(--line);border-bottom:1px solid var(--line)}
.back h2{margin:0;font-size:28px}
.nf{padding:160px 0 180px;text-align:center}.nf .big{font-size:12px;letter-spacing:.3em;color:var(--volt);margin:0 0 28px;font-weight:500}
.nf .lead{margin:28px auto 48px}
@media (max-width:900px){.features,.stats{grid-template-columns:1fr 1fr}}
@media (max-width:760px){.wrap{padding:0 22px}nav.main{display:none}.reasons{grid-template-columns:1fr}.back{flex-direction:column;align-items:flex-start}.hero{text-align:left;padding:72px 0}.btns,.facts{justify-content:flex-start}.hero .lead{margin-left:0}section{padding:80px 0}.features,.stats{grid-template-columns:1fr}}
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
${lang === 'en' && sub === '' ? '<meta name="msvalidate.01" content="22AB7765495C3E81E98EEA03B7B5BA63">\n<meta name="saashub-verification" content="fmcmza5tyo4p">\n' : ''}<title>${esc(title)}</title>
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

const ALTERNATIVETO_URL = 'https://alternativeto.net/software/tracewall/about/';

function footer(lang, sub = '') {
  const s = STRINGS[lang], L = LANGS[lang];
  const store = `${STORE_URL}&hl=${L.store}`;
  return `<footer><div class="wrap">
<p class="flinks"><a href="${store}">${esc(s.store)}</a>${FIREFOX_URL ? `<a href="${FIREFOX_URL}">Firefox Add-ons</a>` : ''}<a href="https://github.com/${REPO}">${esc(s.source)}</a><a href="${pageUrl(lang, 'faq/')}">${esc(s.faq)}</a><a href="${pageUrl(lang, 'privacy/')}">${esc(s.privacy)}</a><a href="https://github.com/${REPO}/issues/new/choose">${esc(s.report)}</a><a href="${ALTERNATIVETO_URL}">AlternativeTo</a></p>
<nav class="langs" aria-label="${esc(s.language)}">${Object.keys(LANGS).map((l) => `<a href="${pageUrl(l, sub)}" hreflang="${LANGS[l].hreflang}" lang="${LANGS[l].hreflang}"${l === lang ? ' aria-current="page"' : ''}>${esc(LANGS[l].name)}</a>`).join('')}</nav>
<p>${esc(s.footer)}</p>
</div></footer>`;
}

// Search engines and AI assistants may read every page.
const AI_BOTS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'PerplexityBot', 'Perplexity-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'Amazonbot', 'Meta-ExternalAgent', 'DuckAssistBot'];
export function robots() {
  return `User-agent: *\nAllow: /\n\n${AI_BOTS.map((b) => `User-agent: ${b}\nAllow: /\n`).join('\n')}\nSitemap: ${SITE}sitemap.xml\n`;
}

/** A short guide for AI assistants (llmstxt.org), in English. */
export function llms() {
  return `# Tracewall

> Free, open-source (GPL-3.0) ad and tracker blocker for Chrome, Firefox (desktop and Android), Opera and other Chromium browsers. It shows which companies followed you across sites. Nothing leaves your device: no account, no telemetry.

Tracewall blocks ads and trackers with Manifest V3 rules, rejects cookie banners for you, sends Global Privacy Control and warns when a script tries to fingerprint your device. It keeps 90 days of history on the device only, with a "Who follows you" report, a map of where tracking companies are based, and monthly and yearly recaps that can be shared as images. The interface and website are in 13 languages.

## Pages
- [Home](${SITE}): features, screenshots and install links
- [FAQ](${SITE}faq/): how blocking, exemptions, cookie banners and fingerprinting work
- [Privacy](${SITE}privacy/): what Tracewall stores and why nothing is sent anywhere

## Install
- [Chrome Web Store](${STORE_URL}): Chrome, Brave, Edge, Opera, Vivaldi

## Source
- [GitHub repository](https://github.com/${REPO}): code, releases and changelog
`;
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
<h2 class="ask">${esc(p.byeAsk)}</h2>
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
  const specificRules = json('rules/specific.json');
  const cosmetic = Object.values(specificRules).flat().length;
  const genericCss = readFileSync(new URL('rules/generic.css', root), 'utf8').split('\n').filter((l) => l.trim()).length;
  const totalRules = network + cosmetic + genericCss;
  const sitesWithRules = Object.keys(specificRules).length;
  const version = json('manifest.json').version;
  const languages = readdirSync(new URL('_locales/', root)).length;
  const store = `${STORE_URL}&hl=${L.store}`;
  const shotFiles = ['1-popup', '2-follow', '3-map', '4-recap', '5-fingerprint', '6-achievements', '7-welcome', '8-settings'];
  const stats = [fmt(totalRules), fmt(sitesWithRules), fmt(network), rows.length, domainCount, countryCount];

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

<section id="coverage"><h2>${esc(s.coverageH)}</h2><p class="lead">${esc(s.coverageLead)}</p>
<div class="features">
${s.coverage.map(([h, p]) => `<div><h3>${esc(h)}</h3><p>${esc(fill(p, { sites: fmt(sitesWithRules) }))}</p></div>`).join('\n')}
</div></section>

<section id="screens"><h2>${esc(s.screensH)}</h2><p class="lead">${esc(s.screensLead)}</p>
<div class="shots">${shotFiles.map((f, i) => `<figure><img src="${base}img/${L.dir ? `${L.dir}/` : ''}${f}.png" alt="${esc(s.shots[i])}" loading="lazy" width="1280" height="800"><figcaption>${esc(s.shots[i])}</figcaption></figure>`).join('')}</div></section>

<section id="numbers"><h2>${esc(s.numbersH)}</h2>
<div class="stats">
${stats.map((v, i) => `<div><b>${v}</b><span>${esc(s.stats[i])}</span></div>`).join('\n')}
<div><b id="gh-stars">–</b><span>${esc(s.stats[6])}</span></div>
<div><b id="gh-downloads">–</b><span>${esc(s.stats[7])}</span></div>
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
${compareSection(lang)}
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
  // Each translated page shows screenshots in its own language (store/gallery/locales/<lang>/).
  for (const lang of Object.keys(LANGS)) {
    if (!LANGS[lang].dir) continue;
    mkdirSync(new URL(`site/img/${LANGS[lang].dir}/`, root), { recursive: true });
    for (const f of readdirSync(new URL(`store/gallery/locales/${lang}/`, root))) copyFileSync(new URL(`store/gallery/locales/${lang}/${f}`, root), new URL(`site/img/${LANGS[lang].dir}/${f}`, root));
  }
  copyFileSync(new URL('icons/icon128.png', root), new URL('site/img/icon128.png', root));
  // A larger logo for profiles and directories that need 256px or more (Substack, Crunchbase).
  copyFileSync(new URL('icons/icon512.png', root), new URL('site/img/logo-512.png', root));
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
  writeFileSync(new URL('site/robots.txt', root), robots());
  writeFileSync(new URL('site/llms.txt', root), llms());
  writeReadmes(); // README.md's top and README.<lang>.md, from the same strings
  console.log(`site written in ${Object.keys(LANGS).length} languages`);
}
