// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

/**
 * Whether a failed request was blocked by Tracewall's rules.
 *
 * Chrome says so exactly: net::ERR_BLOCKED_BY_CLIENT. Firefox reports a rule
 * block as NS_ERROR_ABORT, which it also uses when a page is left while
 * loading or when a site cancels its own request. So on Firefox only
 * third-party requests count (sites cancel their own, not other companies'),
 * and not while the tab is navigating away. This can miss a block of a
 * site's own tracking script, which is better than counting requests that
 * were never blocked.
 */
export function wasBlocked(details, navigating = false) {
  if (details.error === 'net::ERR_BLOCKED_BY_CLIENT') return true;
  return details.error === 'NS_ERROR_ABORT' && details.thirdParty === true && details.type !== 'main_frame' && !navigating;
}
