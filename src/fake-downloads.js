// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Fake download buttons: on download and streaming sites, ads dressed as the
// site's own "Download" or "Play" button, linking to another site. Runs in
// every frame with src/content.js. A button is hidden only when its link
// leaves the site AND either goes to a known pop-up ad address, or the site
// has strict pop-up blocking on (src/popups.js; it turns on by itself on
// sites that open ad tabs). Same-site links, real file hosts and direct links
// to files are never hidden. The service worker decides; nothing is sent
// anywhere else. Switch: "Hide fake download buttons" in the settings.

(() => {
  // "Download", "Download now", "Free download", "Play", "Watch now"... in the 13 languages.
  const LABEL = new RegExp(
    '^(?:[▶►⬇↓⤓]\\s*)?(?:(?:free|fast|direct|high[- ]speed|secure|instant|start|jetzt|gratis|kostenlos|kostenloser|téléchargement gratuit)\\s+)?' +
      '(?:download|downloads|play|watch|stream|get file|get link|' +
      'télécharger|herunterladen|descargar|scaricare|scarica|baixar|скачать|загрузить|indir|İndir|INDIR|unduh|डाउनलोड|ダウンロード|다운로드|下载|下載|' +
      'lire|abspielen|reproducir|riproduci|reproduzir|смотреть|izle|putar|देखें|再生|재생|播放)' +
      '(?:\\s+(?:now|here|free|file|video|movie|online|in hd|hd|full|maintenant|jetzt|ahora|ora|agora|сейчас|şimdi|sekarang|अभी|今すぐ|지금|立即|\\(\\d+[.,]?\\d*\\s?[kmg]b\\)))*' +
      '(?:\\s*[!.»›>⬇↓▶►])?$',
    'i',
  );
  // An image button: its alt, title or file name says so.
  const IMAGE_HINT = /download|play[-_ ]?(?:button|now|btn)|watch[-_ ]?now|start[-_ ]?download/i;

  // Where real downloads and videos live: never hidden.
  const FILE_HOSTS = [
    'google.com', 'googleusercontent.com', 'mega.nz', 'mega.io', 'mediafire.com', 'dropbox.com', 'dropboxusercontent.com',
    'github.com', 'githubusercontent.com', 'gitlab.com', 'sourceforge.net', 'live.com', '1drv.ms', 'sharepoint.com', 'box.com',
    'pixeldrain.com', 'gofile.io', 'archive.org', 'microsoft.com', 'apple.com', 'steampowered.com', 'itch.io', 'wetransfer.com',
    'we.tl', 'apkmirror.com', 'apkpure.com', 'f-droid.org', 'mozilla.org', 'videolan.org', 'python.org', 'nodejs.org',
    'youtube.com', 'youtu.be', 'vimeo.com', 'twitch.tv', 'dailymotion.com', 'spotify.com', 'soundcloud.com', 'netflix.com',
    'catbox.moe', '1fichier.com', 'krakenfiles.com', 'workupload.com', 'filen.io', 'proton.me', 'icloud.com',
  ];
  const FILE_PATH = /\.(?:zip|rar|7z|tar|gz|bz2|xz|exe|msi|dmg|pkg|deb|rpm|appimage|apk|ipa|iso|img|pdf|epub|mp4|mkv|avi|mov|webm|mp3|flac|wav|m4a|torrent|srt|jar)$/i;

  const hostOf = (url) => {
    try {
      return new URL(url).hostname.toLowerCase();
    } catch {
      return '';
    }
  };
  // Same as src/popups.js: "news.bbc.co.uk" -> "bbc.co.uk".
  const siteOf = (host) => {
    const parts = host.split('.');
    const n = parts.length >= 3 && parts.at(-1).length === 2 && parts.at(-2).length <= 3 ? 3 : 2;
    return parts.slice(-n).join('.');
  };
  const onSite = (host, list) => list.some((d) => host === d || host.endsWith('.' + d));

  /** The words a link shows: its text, or for an image button its alt, title or file name. */
  function labelOf(link) {
    const text = (link.innerText || link.textContent || '').replace(/\s+/g, ' ').trim();
    if (text) return { text: text.slice(0, 60), image: false };
    const img = link.querySelector('img, [role="img"]');
    const words = [link.getAttribute('aria-label'), link.title, img?.getAttribute('alt'), img?.getAttribute('title')].filter(Boolean).join(' ');
    const file = img?.getAttribute('src')?.split(/[?#]/)[0].split('/').pop() ?? '';
    return { text: words.trim().slice(0, 60), file, image: Boolean(img) };
  }

  /** Whether a link looks like a download or play button. */
  function looksLikeButton(link) {
    const { text, file, image } = labelOf(link);
    if (text && LABEL.test(text)) return true;
    return image && (IMAGE_HINT.test(text) || IMAGE_HINT.test(file ?? ''));
  }

  /**
   * Whether a download-looking link to `href`, on a page of site `pageSite`,
   * could be a fake one (the service worker then checks its address).
   */
  function isCandidate(href, pageSite) {
    if (!/^https?:/i.test(href)) return false;
    const host = hostOf(href);
    if (!host || siteOf(host) === pageSite || onSite(host, FILE_HOSTS)) return false;
    try {
      if (FILE_PATH.test(new URL(href).pathname)) return false;
    } catch {
      return false;
    }
    return true;
  }

  // For the tests (scripts/fake-downloads.test.mjs).
  globalThis.tracewallFakeDownloads = { LABEL, looksLikeButton, isCandidate, labelOf, siteOf };

  if (typeof chrome === 'undefined' || !chrome.runtime?.id || !location.hostname) return;

  // The site of the page the user is on (the top frame), also from inside a frame.
  const topHost = (() => {
    if (window === window.top) return location.hostname;
    const origins = location.ancestorOrigins;
    if (origins?.length) return hostOf(origins[origins.length - 1]);
    return hostOf(document.referrer) || location.hostname;
  })();
  const pageSite = siteOf(topHost.toLowerCase());

  const checked = new WeakSet();
  let hidden = 0;
  async function scan() {
    if (!document.body || hidden >= 100) return;
    const found = [];
    for (const link of document.querySelectorAll('a[href]')) {
      if (checked.has(link)) continue;
      checked.add(link);
      if (isCandidate(link.href, pageSite) && looksLikeButton(link)) found.push(link);
    }
    if (!found.length) return;
    const answer = await chrome.runtime
      .sendMessage({ type: 'fakeDownloads', hrefs: found.map((a) => a.href).slice(0, 50) })
      .catch(() => null);
    const fake = new Set(answer?.fake ?? []);
    for (const link of found) {
      if (!fake.has(link.href) || hidden >= 100) continue;
      link.setAttribute('data-tracewall-fake-download', '');
      link.style.setProperty('display', 'none', 'important');
      hidden++;
    }
  }

  chrome.storage.local.get('fakeDownloads').then(({ fakeDownloads = true }) => {
    if (!fakeDownloads) return;
    const start = () => {
      scan();
      // Buttons keep arriving: look again after changes, at most once a second, for two minutes.
      let pending = 0;
      const observer = new MutationObserver(() => {
        if (!pending) pending = setTimeout(() => { pending = 0; scan(); }, 1000);
      });
      observer.observe(document.documentElement, { childList: true, subtree: true });
      setTimeout(() => observer.disconnect(), 120000);
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
    else start();
  });
})();
