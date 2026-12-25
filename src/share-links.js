// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Share buttons for social networks. Each network's public "share" address
// takes text and a link but not an image, so the page copies the image to the
// clipboard first and the user pastes it into the post. Opening one of these
// addresses is something the user clicks; Tracewall sends nothing itself.

import { t } from './i18n.js';

const enc = encodeURIComponent;

/** { id, name, url(text, link) } for each network, in display order. */
export const NETWORKS = [
  { id: 'x', name: 'X', url: (text, link) => `https://x.com/intent/post?text=${enc(`${text}\n${link}`)}` },
  { id: 'facebook', name: 'Facebook', url: (_text, link) => `https://www.facebook.com/sharer/sharer.php?u=${enc(link)}` },
  { id: 'linkedin', name: 'LinkedIn', url: (_text, link) => `https://www.linkedin.com/sharing/share-offsite/?url=${enc(link)}` },
  { id: 'reddit', name: 'Reddit', url: (text, link) => `https://www.reddit.com/submit?url=${enc(link)}&title=${enc(text)}` },
  { id: 'whatsapp', name: 'WhatsApp', url: (text, link) => `https://wa.me/?text=${enc(`${text}\n${link}`)}` },
  { id: 'telegram', name: 'Telegram', url: (text, link) => `https://t.me/share/url?url=${enc(link)}&text=${enc(text)}` },
  { id: 'bluesky', name: 'Bluesky', url: (text, link) => `https://bsky.app/intent/compose?text=${enc(`${text}\n${link}`)}` },
  { id: 'threads', name: 'Threads', url: (text, link) => `https://www.threads.net/intent/post?text=${enc(`${text}\n${link}`)}` },
];

/**
 * Fill `container` with one button per network plus, where the browser can
 * share files, a "More…" button for the system share sheet.
 *   getImage()  -> Promise<Blob>   the PNG to share
 *   getText()   -> string          the post text, without the link
 *   link        the address to share (the store page)
 *   say(text)   status line for the user
 */
export function renderShareButtons(container, { getImage, getText, link, say }) {
  const buttons = NETWORKS.map(({ id, name, url }) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = `btn share-net share-${id}`;
    button.textContent = name; // brand names, not translated
    button.addEventListener('click', async () => {
      // Copy before opening the tab: the clipboard only accepts writes from
      // the focused page. The click still counts as the user's a moment
      // later, so the new tab is not treated as a popup.
      const copied = await copyImage(await getImage());
      const opened = window.open(url(getText(), link), '_blank');
      if (opened) opened.opener = null;
      if (!opened) say(t('history_shareNetworkBlocked', name));
      else say(copied ? t('history_shareNetworkCopied', name) : t('history_shareNetworkDownload', name));
    });
    return button;
  });

  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'btn share-net share-more';
  more.textContent = t('history_shareMore');
  more.hidden = true;
  more.addEventListener('click', async () => {
    const file = new File([await getImage()], 'tracewall.png', { type: 'image/png' });
    try {
      await navigator.share({ files: [file], text: `${getText()}\n${link}` });
    } catch {
      // The user closed the share sheet.
    }
  });
  // Ask once whether this browser can share an image file.
  const probe = new File([new Uint8Array([137, 80, 78, 71])], 'probe.png', { type: 'image/png' });
  more.hidden = !(navigator.canShare && navigator.canShare({ files: [probe] }));

  container.replaceChildren(...buttons, more);
}

async function copyImage(blob) {
  try {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    return true;
  } catch {
    return false;
  }
}
