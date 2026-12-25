// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Google search runs on a domain per country. Content-script match patterns
// cannot wildcard the top-level domain, so the busiest ones are listed here.
export const GOOGLE_DOMAINS = [
  'google.com', 'google.ca', 'google.co.uk', 'google.ie', 'google.com.au', 'google.co.nz',
  'google.co.in', 'google.com.pk', 'google.com.bd', 'google.lk',
  'google.de', 'google.at', 'google.ch', 'google.fr', 'google.be', 'google.nl', 'google.lu',
  'google.es', 'google.pt', 'google.it', 'google.se', 'google.no', 'google.dk', 'google.fi',
  'google.pl', 'google.cz', 'google.sk', 'google.hu', 'google.ro', 'google.bg', 'google.gr',
  'google.hr', 'google.si', 'google.rs', 'google.com.ua', 'google.ru', 'google.com.tr',
  'google.com.br', 'google.com.mx', 'google.com.ar', 'google.cl', 'google.com.co', 'google.com.pe',
  'google.co.jp', 'google.co.kr', 'google.com.tw', 'google.com.hk', 'google.com.sg',
  'google.co.id', 'google.com.my', 'google.com.ph', 'google.co.th', 'google.com.vn',
  'google.co.il', 'google.ae', 'google.com.sa', 'google.com.eg', 'google.co.za', 'google.com.ng', 'google.co.ke',
];

/** Match patterns for Google's result pages. */
export const GOOGLE_SEARCH_MATCHES = GOOGLE_DOMAINS.map((d) => `*://*.${d}/search*`);
