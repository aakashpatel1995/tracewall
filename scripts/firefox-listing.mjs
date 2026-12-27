// Firefox Add-ons listing texts in every language, made from the Chrome Web
// Store texts (store/listing.md and store/locales/*.md) with two changes:
// Firefox has no third-party-cookie switch (it isolates those cookies
// itself), and its install warning is worded differently.
//
//   node scripts/firefox-listing.mjs   → dist/firefox-listing/<lang>.txt

import { readFileSync, readdirSync, writeFileSync, mkdirSync } from 'node:fs';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// Per language: the switches bullet without third-party cookies, and the
// permission warning's first sentence for Firefox. `from` must match the
// Chrome text exactly, so a change there makes the test fail instead of
// leaving Chrome wording in the Firefox listing.
export const CHANGES = {
  en: {
    cookies: ['WebRTC IP leaks, block third-party cookies, and turn off', 'WebRTC IP leaks and turn off'],
    warning: ['When you install Tracewall, Chrome warns that it can "read and change all your data on all websites".',
      'When you install Tracewall, Firefox warns that it can access your data for all websites.'],
  },
  de: {
    cookies: ['zu verhindern, Drittanbieter-Cookies zu blockieren und', 'zu verhindern und'],
    warning: ['Wenn du Tracewall installierst, warnt Chrome, dass es „alle deine Daten auf allen Websites lesen und ändern“ kann.',
      'Wenn du Tracewall installierst, warnt Firefox, dass es auf deine Daten für alle Websites zugreifen kann.'],
  },
  es: {
    cookies: ['por WebRTC, bloquear cookies de terceros y', 'por WebRTC y'],
    warning: ['Al instalar Tracewall, Chrome avisa de que puede "leer y cambiar todos tus datos en todos los sitios web".',
      'Al instalar Tracewall, Firefox avisa de que puede acceder a tus datos de todos los sitios web.'],
  },
  fr: {
    cookies: ['via WebRTC, bloquer les cookies tiers, et', 'via WebRTC et'],
    warning: ["Quand vous installez Tracewall, Chrome indique qu'il peut « lire et modifier toutes vos données sur tous les sites Web ».",
      "Quand vous installez Tracewall, Firefox indique qu'il peut accéder à vos données pour tous les sites web."],
  },
  hi: {
    cookies: ['लीक रोकें, थर्ड-पार्टी कुकी ब्लॉक करें, और', 'लीक रोकें, और'],
    warning: ['Tracewall इंस्टॉल करते समय Chrome चेतावनी देता है कि यह "सभी वेबसाइटों पर आपका सारा डेटा पढ़ और बदल सकता है"।',
      'Tracewall इंस्टॉल करते समय Firefox चेतावनी देता है कि यह सभी वेबसाइटों पर आपके डेटा तक पहुंच सकता है।'],
  },
  id: {
    cookies: ['lewat WebRTC, memblokir cookie pihak ketiga, serta', 'lewat WebRTC, serta'],
    warning: ['Saat Anda memasang Tracewall, Chrome memperingatkan bahwa ekstensi ini dapat "membaca dan mengubah semua data Anda di semua situs".',
      'Saat Anda memasang Tracewall, Firefox memperingatkan bahwa ekstensi ini dapat mengakses data Anda di semua situs.'],
  },
  it: {
    cookies: ['tramite WebRTC, bloccare i cookie di terze parti e', 'tramite WebRTC e'],
    warning: ['Quando installi Tracewall, Chrome avvisa che può "leggere e modificare tutti i tuoi dati su tutti i siti web".',
      'Quando installi Tracewall, Firefox avvisa che può accedere ai tuoi dati su tutti i siti web.'],
  },
  ja: {
    cookies: ['IP 漏洩の防止、サードパーティ Cookie のブロック、', 'IP 漏洩の防止、'],
    warning: ['Tracewall をインストールすると、Chrome は「すべてのウェブサイト上にある自分のすべてのデータの読み取りと変更」ができると警告します。',
      'Tracewall をインストールすると、Firefox はすべてのウェブサイトのデータにアクセスできると警告します。'],
  },
  ko: {
    cookies: ['IP 유출 방지, 타사 쿠키 차단, ', 'IP 유출 방지, '],
    warning: ["Tracewall을 설치하면 Chrome이 '모든 웹사이트에 있는 내 데이터 읽기 및 변경' 권한에 대해 경고해요.",
      'Tracewall을 설치하면 Firefox가 모든 웹사이트의 내 데이터에 접근할 수 있다고 경고해요.'],
  },
  pt_BR: {
    cookies: ['pelo WebRTC, bloquear cookies de terceiros e', 'pelo WebRTC e'],
    warning: ['Quando você instala o Tracewall, o Chrome avisa que ele pode "ler e alterar todos os seus dados em todos os sites".',
      'Quando você instala o Tracewall, o Firefox avisa que ele pode acessar seus dados em todos os sites.'],
  },
  ru: {
    cookies: ['через WebRTC, блокировка сторонних cookie, ', 'через WebRTC, '],
    warning: ['При установке Tracewall Chrome предупреждает, что расширение сможет «просматривать и изменять ваши данные на всех сайтах».',
      'При установке Tracewall Firefox предупреждает, что расширение получит доступ к вашим данным на всех сайтах.'],
  },
  tr: {
    cookies: ['önlemek, üçüncü taraf çerezlerini engellemek, ', 'önlemek, '],
    warning: ['Tracewall\'u yüklediğinizde Chrome, uzantının "tüm web sitelerindeki tüm verilerinizi okuyup değiştirebileceği" uyarısını gösterir.',
      'Tracewall\'u yüklediğinizde Firefox, uzantının tüm web sitelerindeki verilerinize erişebileceği uyarısını gösterir.'],
  },
  zh_CN: {
    cookies: ['泄露 IP、阻止第三方 Cookie、', '泄露 IP、'],
    warning: ['安装 Tracewall 时，Chrome 会警告它可以“读取和更改您在所有网站上的所有数据”。',
      '安装 Tracewall 时，Firefox 会警告它可以访问您在所有网站上的数据。'],
  },
};

/** The text under a "## <heading…>" line, up to the next "## " heading. */
export function section(markdown, heading) {
  const lines = markdown.split('\n');
  const start = lines.findIndex((l) => l.startsWith(`## ${heading}`));
  if (start < 0) throw new Error(`no "## ${heading}" section`);
  const end = lines.findIndex((l, i) => i > start && l.startsWith('## '));
  return lines.slice(start + 1, end < 0 ? undefined : end).join('\n').trim();
}

function replaceOnce(text, [from, to], what) {
  if (text.split(from).length !== 2) throw new Error(`${what}: expected exactly one "${from}"`);
  return text.replace(from, () => to);
}

/** { name, summary, description } for one language ('en', 'de', … 'zh_CN'). */
export function firefoxListing(lang) {
  const md = read(lang === 'en' ? 'store/listing.md' : `store/locales/${lang}.md`);
  const name = JSON.parse(read(`_locales/${lang}/messages.json`)).extName.message;
  const summary = section(md, 'Short description');
  let description = section(md, 'Detailed description');
  description = replaceOnce(description, CHANGES[lang].cookies, `${lang} cookies`);
  description = replaceOnce(description, CHANGES[lang].warning, `${lang} warning`);
  return { name, summary, description };
}

export const LANGS = ['en', ...readdirSync(new URL('store/locales/', root)).map((f) => f.replace(/\.md$/, '')).sort()];

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = new URL('dist/firefox-listing/', root);
  mkdirSync(out, { recursive: true });
  for (const lang of LANGS) {
    const { name, summary, description } = firefoxListing(lang);
    writeFileSync(new URL(`${lang}.txt`, out),
      `NAME\n${name}\n\nSUMMARY\n${summary}\n\nDESCRIPTION\n${description}\n`);
  }
  console.log(`dist/firefox-listing/: ${LANGS.length} languages`);
}
