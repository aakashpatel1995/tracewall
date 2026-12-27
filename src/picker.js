// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Element picker. Injected into the page when the user clicks "Hide an
// element" in the popup. Hover highlights an element, click hides it for good,
// Esc cancels.
(() => {
  if (window.__tracewallPicker) return;
  window.__tracewallPicker = true;

  const overlay = document.createElement('div');
  overlay.style.cssText =
    'position:fixed;z-index:2147483647;pointer-events:none;box-sizing:border-box;' +
    'background:rgba(206,255,26,.22);border:2px solid #ceff1a;display:none';

  const hint = document.createElement('div');
  // A classic script, so it cannot import src/i18n.js: ask Chrome directly.
  hint.textContent = chrome.i18n.getMessage('popup_pickerHint') || 'Click an element to hide it · Esc to cancel';
  hint.style.cssText =
    'position:fixed;z-index:2147483647;pointer-events:none;left:50%;bottom:16px;' +
    'transform:translateX(-50%);padding:8px 14px;border-radius:6px;background:#111;' +
    'color:#fff;font:14px system-ui,sans-serif';

  document.documentElement.append(overlay, hint);

  let target = null;

  function onMove(event) {
    const el = event.target;
    if (!(el instanceof Element) || el === document.documentElement || el === document.body) {
      target = null;
      overlay.style.display = 'none';
      return;
    }
    target = el;
    const rect = el.getBoundingClientRect();
    Object.assign(overlay.style, {
      display: 'block',
      left: rect.left + 'px',
      top: rect.top + 'px',
      width: rect.width + 'px',
      height: rect.height + 'px',
    });
  }

  // One step of a selector: tag, up to two classes, and a position if needed.
  function describe(el) {
    let part = el.localName;
    for (const cls of [...el.classList].slice(0, 2)) part += '.' + CSS.escape(cls);
    const sameTag = [...(el.parentElement?.children ?? [])].filter((c) => c.localName === el.localName);
    if (sameTag.length > 1) part += `:nth-of-type(${sameTag.indexOf(el) + 1})`;
    return part;
  }

  // Build the shortest selector that matches only this element, walking up
  // through its ancestors until it is unique or anchored on an id.
  function selectorFor(el) {
    const parts = [];
    for (let node = el; node && node !== document.documentElement; node = node.parentElement) {
      if (node.id) {
        parts.unshift('#' + CSS.escape(node.id));
      } else {
        parts.unshift(describe(node));
      }
      const selector = parts.join(' > ');
      if (document.querySelectorAll(selector).length === 1) return selector;
      if (node.id) break;
    }
    return parts.join(' > ');
  }

  function stop() {
    removeEventListener('mousemove', onMove, true);
    removeEventListener('click', onClick, true);
    removeEventListener('keydown', onKey, true);
    overlay.remove();
    hint.remove();
    window.__tracewallPicker = false;
  }

  function onClick(event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    const el = target;
    stop();
    if (!el) return;
    chrome.runtime
      .sendMessage({ type: 'addCustomSelector', hostname: location.hostname, selector: selectorFor(el) })
      .catch(() => {});
  }

  function onKey(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      stop();
    }
  }

  addEventListener('mousemove', onMove, true);
  addEventListener('click', onClick, true);
  addEventListener('keydown', onKey, true);
})();
