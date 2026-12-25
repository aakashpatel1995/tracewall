// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Sponsored results that google.css cannot name: ads mixed into the AI
// Overview ("Sponsored · You might consider these options"), whose class
// names change. Find the "Sponsored" label, climb to the smallest block that
// also holds an ad link, and hide that block. Never hides the results list.
(() => {
  const AD_LINK = 'a[href*="/aclk?"], a[href*="googleadservices.com"], a[data-rw*="/aclk"], a[data-pcu]';
  // "Sponsored" as Google writes it in the languages Tracewall speaks.
  const LABEL = /^(sponsored( results| products)?|gesponsert|sponsoris[ée]e?s?|patrocinad[oa]s?|sponsorizzat[oi]|sponsorlu|реклама|спонсируемые|प्रायोजित|bersponsor|スポンサー|스폰서|赞助|贊助)$/i;
  const KEEP = '#rso, #search, #center_col, #main, #rcnt, body';
  const MAX_TEXT = 3000; // an ad block is short; anything longer holds real results

  function sweep() {
    const walker = document.createTreeWalker(document.body ?? document.documentElement, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (!LABEL.test(node.data.trim())) continue;
      let block = node.parentElement;
      while (block && !block.matches(KEEP) && !block.querySelector(AD_LINK)) block = block.parentElement;
      if (!block || block.matches(KEEP) || block.dataset.tracewallHidden) continue;
      if (block.querySelector('#rso, #search') || block.innerText.length > MAX_TEXT) continue;
      block.dataset.tracewallHidden = '1';
      block.style.setProperty('display', 'none', 'important');
    }
  }

  let queued = false;
  const queue = () => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      sweep();
    });
  };
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  queue();
})();
