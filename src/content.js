// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Runs in every frame at document_start. The generic hiding rules arrive as a
// stylesheet (rules/generic.css) registered alongside this script. Here we only
// ask the service worker for the selectors specific to this site.
if (location.hostname) {
  chrome.runtime.sendMessage({ type: 'cosmetic', hostname: location.hostname }).catch(() => {});
}

// Some sites run "ad recovery" scripts that strip the hiding stylesheet a
// moment after the page loads, so every ad comes back. In the top frame, check
// a few times that the hiding still works (rules/generic.css hides
// [data-tracewall-check]); if it no longer does, ask the service worker to put
// it back, at most twice per page.
if (location.hostname && window === window.top) {
  let restored = 0;
  const hidingWorks = () => {
    const root = document.body || document.documentElement;
    if (!root) return true;
    const probe = document.createElement('div');
    probe.setAttribute('data-tracewall-check', '');
    root.appendChild(probe);
    const hidden = getComputedStyle(probe).display === 'none';
    probe.remove();
    return hidden;
  };
  const check = () => {
    if (restored >= 2 || hidingWorks()) return;
    restored++;
    chrome.runtime.sendMessage({ type: 'cosmetic-restore', hostname: location.hostname }).catch(() => {});
  };
  // Only check once the hiding has worked at least once: if it never did,
  // the page is exempt or blocking is off, and there is nothing to restore.
  const start = () => {
    if (!hidingWorks()) return;
    for (const ms of [1500, 3000, 6000, 12000]) setTimeout(check, ms);
    watchForWalls();
  };

  // "You're using an ad blocker" walls: a full-screen pop-up asking to turn
  // the blocker off, usually with the page's scrolling locked. Whichever
  // company made it, hide it and give scrolling back. Only a pop-up that both
  // names an ad blocker and asks something of it counts, so newsletter and
  // sign-in pop-ups, and articles that mention ad blockers, are left alone.
  const BLOCKER = /ad[\s-]?block|adblock|bloqueur|werbeblocker|blocco (degli )?annunci|bloqueador|блокировщик|광고\s?차단|広告ブロック|reklamblock|annonsblock|adblokker|blokada reklam/i;
  const ASK = /disabl|turn (it )?off|switch off|whitelist|allow ?list|allow ads|pause|is (on|enabled|active)|detected|you('|’)re using|you are using|support us|continue without|désactiv|détecté|deaktivier|erkannt|desactiv|detectad|disattiv|rilevat|отключ|обнаруж|해제|감지|無効|検出|wyłącz|wykryt|stäng av|slå av/i;
  const looksLikeWall = (el) => {
    const style = getComputedStyle(el);
    if (style.position !== 'fixed' && style.position !== 'absolute') return false;
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    if (r.width < innerWidth * 0.3 || r.height < innerHeight * 0.25) return false;
    const text = (el.innerText || '').slice(0, 3000);
    return text.length >= 15 && text.length < 2500 && BLOCKER.test(text) && ASK.test(text);
  };
  const unlockScroll = () => {
    for (const el of [document.documentElement, document.body]) {
      if (!el) continue;
      const style = getComputedStyle(el);
      if (style.overflow.includes('hidden') || style.overflowY === 'hidden') el.style.setProperty('overflow', 'auto', 'important');
      if (style.position === 'fixed' && el === document.body) el.style.setProperty('position', 'static', 'important');
    }
  };
  let wallsHidden = 0;
  const hideWalls = () => {
    if (!document.body || wallsHidden >= 10) return;
    // Walls sit near the top of the page: check the first three levels.
    for (const el of document.body.querySelectorAll(':scope > *, :scope > * > *, :scope > * > * > *')) {
      if (el.hasAttribute('data-tracewall-wall') || el.closest('[data-tracewall-wall]')) continue;
      if (!looksLikeWall(el)) continue;
      el.setAttribute('data-tracewall-wall', '');
      el.style.setProperty('display', 'none', 'important');
      wallsHidden++;
      unlockScroll();
    }
    if (wallsHidden) unlockScroll(); // some walls lock scrolling again later
  };
  function watchForWalls() {
    let pending = 0;
    const observer = new MutationObserver(() => {
      if (!pending) pending = setTimeout(() => { pending = 0; hideWalls(); }, 250);
    });
    observer.observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
    hideWalls();
    // Walls appear within seconds of loading; stop watching after a minute.
    setTimeout(() => observer.disconnect(), 60000);
    watchForSponsored();
  }

  // "Sponsored" story cards: native ads dressed as the site's own articles,
  // marked only by a small label. CSS cannot match text, so find the labels,
  // then hide the smallest card around each one. Shopping listings (anything
  // with a price) are left alone, and so is anything bigger than a card.
  const SPONSORED = /^(sponsored( content| post| story| article)?|sponsored by .{1,40}|paid (content|post|partnership)|partner content|promoted( content)?|advertorial|commandité|contenu commandité|contenu partenaire|publireportage|anzeige|gesponsert|patrocinado|contenido patrocinado|sponsorizzato|contenuto sponsorizzato|patrocinado por .{1,40}|реклама|광고|広告|贊助|赞助)$/i;
  const PRICE = /[$€£¥₹]\s?\d|\d\s?[$€£¥₹]|\d+[.,]\d{2}\s?(usd|cad|eur|gbp)\b/i;
  const findCard = (label) => {
    let el = label;
    for (let i = 0; i < 6 && el.parentElement && el.parentElement !== document.body; i++) {
      el = el.parentElement;
      const r = el.getBoundingClientRect();
      if (r.height < 60) continue;
      const links = el.querySelectorAll('a[href]');
      if (!links.length && !el.closest('a[href]')) continue;
      const linkText = [...links].reduce((n, a) => n + (a.textContent || '').trim().length, 0);
      if (!el.querySelector('img, picture, video, h1, h2, h3, h4, h5, h6') && linkText < 25) continue;
      // Found the smallest card-shaped box. Now make sure it is only a card.
      const tooBig = (r.width > innerWidth * 0.9 && r.height > 600) || r.width * r.height > innerWidth * innerHeight * 0.35;
      const isList = el.querySelectorAll('h1, h2, h3, h4, h5, h6').length > 3 || links.length > 6;
      const text = (el.innerText || '').slice(0, 2000);
      if (tooBig || isList || PRICE.test(text)) return null;
      return el;
    }
    return null;
  };
  let sponsoredHidden = 0;
  // A page full of prices is a shop or a product search: its "Sponsored"
  // listings are products people may want, so leave the whole page alone.
  // Counted as standalone price labels ("$9.99", "24,99 €"), as product grids
  // show them: a news page quoting prices in sentences does not count.
  const PRICE_LABEL = /^(?:[A-Z]{1,3})?[$€£¥₹]\s?\d[\d.,\s]*$|^\d[\d.,\s]*\s?[$€£¥₹]$/;
  const isShoppingPage = () => {
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    let labels = 0;
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const v = n.nodeValue;
      if (v.length < 20 && PRICE_LABEL.test(v.trim()) && ++labels >= 12) return true;
    }
    return false;
  };
  const hideSponsored = () => {
    if (!document.body || sponsoredHidden >= 200 || isShoppingPage()) return;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) {
      const raw = n.nodeValue;
      if (raw.length > 60) continue;
      const text = raw.trim();
      if (!text || text.length > 50 || !SPONSORED.test(text)) continue;
      const label = n.parentElement;
      if (!label || label.closest('[data-tracewall-sponsored], script, style, noscript, textarea, [contenteditable]')) continue;
      // A label inside a long article is part of the story, not a card.
      const article = label.closest('article');
      if (article && (article.innerText || '').length > 1500) continue;
      const card = findCard(label);
      if (!card) continue;
      card.setAttribute('data-tracewall-sponsored', '');
      card.style.setProperty('display', 'none', 'important');
      if (++sponsoredHidden >= 200) return;
    }
  };
  function watchForSponsored() {
    // Cards keep arriving as the page scrolls: look again after changes, at most once a second.
    let pending = 0;
    new MutationObserver(() => {
      if (!pending) pending = setTimeout(() => { pending = 0; hideSponsored(); }, 1000);
    }).observe(document.body || document.documentElement, { childList: true, subtree: true });
    hideSponsored();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
}

// Fingerprinting spotted by src/fingerprint/detect.js (in the page's world):
// pass it on to the background, which checks it (src/fingerprint.js).
document.addEventListener('tracewall:fp', (event) => {
  try {
    const { host, techniques } = JSON.parse(event.detail);
    chrome.runtime.sendMessage({ type: 'fingerprint', host, techniques }).catch(() => {});
  } catch {
    // not ours, or not well formed
  }
});

// A YouTube video whose ads src/youtube/ads.js removed: count it (src/wins.js).
document.addEventListener('tracewall:win', (event) => {
  if (event.detail === 'youtube') chrome.runtime.sendMessage({ type: 'win', kind: 'youtube' }).catch(() => {});
});

// Strict pop-up blocking (src/popups.js) lets a site open a new tab only where
// the user clicked a link to. Tell the service worker what each click was on:
// the link's address, and whether that link is stretched invisibly over the
// page, the usual trick for turning any click into an ad tab.
const reportClick = (target) => {
  const link = target instanceof Element ? target.closest('a[href]') : null;
  let overlay = false;
  if (link) {
    const r = link.getBoundingClientRect();
    const big = r.width * r.height > innerWidth * innerHeight * 0.4;
    const empty = !(link.innerText || '').trim() && !link.querySelector('img, picture, video, svg, canvas');
    overlay = big && (empty || Number(getComputedStyle(link).opacity) < 0.1);
  }
  chrome.runtime.sendMessage({ type: 'click', href: link?.href ?? '', overlay }).catch(() => {});
};
addEventListener('pointerdown', (event) => { if (event.isTrusted) reportClick(event.target); }, true);
addEventListener('keydown', (event) => { if (event.isTrusted && event.key === 'Enter') reportClick(event.target); }, true);
