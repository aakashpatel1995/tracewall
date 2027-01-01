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

const SLUG = 'tracewall-adblocker';

// Tracewall's language codes → Firefox Add-ons locale codes.
export const AMO_LOCALE = { en: 'en-US', es: 'es-ES', hi: 'hi-IN', pt_BR: 'pt-BR', zh_CN: 'zh-CN' };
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
    for (const l of Object.keys(payload.name)) {
      console.log(`${l.padEnd(6)} name ${payload.name[l].length}  summary ${payload.summary[l].length}  description ${payload.description[l].length} chars`);
    }
    process.exit(0);
  }
  const { AMO_JWT_ISSUER, AMO_JWT_SECRET } = process.env;
  if (!AMO_JWT_SECRET) {
    console.log('No Firefox Add-ons keys: listing not updated.');
    process.exit(0);
  }
  const res = await fetch(`https://addons.mozilla.org/api/v5/addons/addon/${SLUG}/`, {
    method: 'PATCH',
    headers: { Authorization: `JWT ${jwt(AMO_JWT_ISSUER, AMO_JWT_SECRET)}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const text = await res.text();
  if (!res.ok) {
    console.error(`Firefox Add-ons refused the listing update (${res.status}): ${text.slice(0, 800)}`);
    process.exit(1);
  }
  const saved = JSON.parse(text);
  console.log(`Firefox listing updated: description in ${Object.keys(saved.description ?? {}).filter((k) => k !== '_default').length} languages.`);
}
