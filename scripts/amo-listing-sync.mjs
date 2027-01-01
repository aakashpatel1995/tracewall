// Copyright (C) 2027 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Sets the Firefox Add-ons listing (name, summary, description) in every
// language from the store texts (scripts/firefox-listing.mjs), so the Firefox
// page says what the Chrome Web Store page says. Run by the release workflow
// after the Firefox upload.
//
//   node scripts/amo-listing-sync.mjs --dry-run      shows what would be sent
//   AMO_JWT_ISSUER=… AMO_JWT_SECRET=… node scripts/amo-listing-sync.mjs
//
// The keys come only from the environment (encrypted Actions secrets).

import crypto from 'node:crypto';
import { LANGS, firefoxListing } from './firefox-listing.mjs';
import { STRINGS } from './site-strings.mjs';

const SLUG = 'tracewall-adblocker';

// Tracewall's language codes → Firefox Add-ons locale codes.
export const AMO_LOCALE = { en: 'en-US', es: 'es-ES', pt_BR: 'pt-BR', zh_CN: 'zh-CN' };
export const amoLocale = (lang) => AMO_LOCALE[lang] ?? lang;

/** { name: {locale: text}, summary: {…}, description: {…} } for every language. */
export function listingPayload() {
  const out = { name: {}, summary: {}, description: {} };
  for (const lang of LANGS) {
    const l = amoLocale(lang);
    const { name, summary, description } = firefoxListing(lang);
    out.name[l] = name;
    out.summary[l] = summary;
    out.description[l] = description;
  }
  return out;
}

// The Firefox screenshots, in listing order, as the site's screenshot captions
// (STRINGS[lang].shots, already translated): popup, Who follows you, recap,
// welcome page, settings. Change this when the Firefox screenshots change.
export const SCREENSHOT_SHOTS = [0, 1, 3, 6, 7];

/** Caption per screenshot position: [{ locale: text }, …]. */
export function captionsPayload() {
  return SCREENSHOT_SHOTS.map((shot) => {
    const caption = {};
    for (const lang of LANGS) caption[amoLocale(lang)] = STRINGS[lang].shots[shot];
    return caption;
  });
}

function dropLocales(captions, locales) {
  return captions.map((caption) => {
    for (const l of locales) delete caption[l];
    return caption;
  });
}

/** A short-lived JWT for the Firefox Add-ons API. */
function jwt(issuer, secret) {
  const now = Math.floor(Date.now() / 1000);
  const b = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
  const body = `${b({ alg: 'HS256', typ: 'JWT' })}.${b({ iss: issuer, jti: crypto.randomUUID(), iat: now, exp: now + 60 })}`;
  return `${body}.${crypto.createHmac('sha256', secret).update(body).digest('base64url')}`;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const payload = listingPayload();
  if (process.argv.includes('--dry-run')) {
    captionsPayload().forEach((c, i) => console.log(`caption ${i + 1}: ${c['en-US']}`));
    for (const l of Object.keys(payload.name)) {
      console.log(`${l.padEnd(6)} name ${payload.name[l].length}  summary ${payload.summary[l].length}  description ${payload.description[l].length} chars`);
    }
    process.exit(0);
  }
  const { AMO_JWT_ISSUER, AMO_JWT_SECRET } = process.env;
  const invalidLocales = [];
  if (!AMO_JWT_SECRET) {
    console.log('No Firefox Add-ons keys: listing not updated.');
    process.exit(0);
  }
  const send = () => fetch(`https://addons.mozilla.org/api/v5/addons/addon/${SLUG}/`, {
    method: 'PATCH',
    headers: { Authorization: `JWT ${jwt(AMO_JWT_ISSUER, AMO_JWT_SECRET)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  let res = await send();
  let text = await res.text();
  // A language Firefox Add-ons does not offer is left out, not a reason to skip the rest.
  // It names one at a time, so try again until only the languages it offers are left.
  for (let tries = 0; res.status === 400 && tries < LANGS.length; tries++) {
    const invalid = [...new Set([...text.matchAll(/language code \\?"([^"\\]+)\\?" is invalid/g)].map((m) => m[1]))];
    if (!invalid.length) break;
    console.log(`Firefox Add-ons does not offer: ${invalid.join(', ')}. Sending the other languages.`);
    for (const field of Object.values(payload)) for (const l of invalid) delete field[l];
    invalidLocales.push(...invalid);
    res = await send();
    text = await res.text();
  }
  if (!res.ok) {
    console.error(`Firefox Add-ons refused the listing update (${res.status}): ${text.slice(0, 800)}`);
    process.exit(1);
  }
  const saved = JSON.parse(text);
  console.log(`Firefox listing updated: description in ${Object.keys(saved.description ?? {}).filter((k) => k !== '_default').length} languages.`);

  // Screenshot captions, matched by position.
  const captions = dropLocales(captionsPayload(), invalidLocales);
  const previews = [...(saved.previews ?? [])].sort((x, y) => x.position - y.position);
  if (previews.length !== captions.length) {
    console.error(`The listing has ${previews.length} screenshots, expected ${captions.length}: update SCREENSHOT_SHOTS. Captions not changed.`);
    process.exit(1);
  }
  for (const [i, preview] of previews.entries()) {
    const r = await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${SLUG}/previews/${preview.id}/`, {
      method: 'PATCH',
      headers: { Authorization: `JWT ${jwt(AMO_JWT_ISSUER, AMO_JWT_SECRET)}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ caption: captions[i] }),
    });
    if (!r.ok) {
      console.error(`Caption ${i + 1} refused (${r.status}): ${(await r.text()).slice(0, 400)}`);
      process.exit(1);
    }
  }
  console.log(`Screenshot captions set in ${Object.keys(captions[0]).length} languages.`);
}
