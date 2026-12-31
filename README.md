# Tracewall

<!-- languages -->
**English** · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [简体中文](README.zh-CN.md)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/hlplclffpgjedclekknpmnidcabjiejo?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=en) [![Firefox Add-ons](https://img.shields.io/amo/v/tracewall-adblocker?label=Firefox%20Add-ons)](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github) [![GitHub stars](https://img.shields.io/github/stars/aakashpatel1995/tracewall?style=flat)](https://github.com/aakashpatel1995/tracewall/stargazers) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE) [![13 languages](https://img.shields.io/badge/languages-13-ceff1a)](https://tracewall.azee.ca/)
<!-- /languages -->

<p align="center"><img src="store/gallery/demo.gif" width="880" alt="Tracewall in a fresh browser: the welcome page, the popup on a news site, then Who follows you growing from 1 to 10 sites until Google is on 8 of them"></p>

**[Get Tracewall from the Chrome Web Store](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo)** · works in Chrome, Brave, Opera, Vivaldi and other Chromium browsers

**[Get Tracewall for Firefox](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/)** · Firefox 140+ on desktop and Firefox for Android 142+

[Website](https://tracewall.azee.ca/) · [FAQ](FAQ.md) · [Report a bug](https://github.com/aakashpatel1995/tracewall/issues/new/choose) · [Ask a question](https://github.com/aakashpatel1995/tracewall/discussions) · [Privacy](PRIVACY.md) · [Changelog](CHANGELOG.md) · [AlternativeTo](https://alternativeto.net/software/tracewall/about/)

An open-source ad and tracker blocker for Chrome (and other Chromium browsers), built on Manifest V3. It is small enough to read in one sitting, so it doubles as a way to learn how ad blockers work.

<!-- showcases -->
## What it shows you

### Which companies follow me from site to site?

The history page ranks the companies by how many sites they followed you on, over the last 24 hours, 7, 30 or 90 days.

<img src="store/gallery/chrome-store/2-follow.png" width="100%" alt="Who follows you: the companies that followed you across the most sites">

### What did this page try to load?

The popup lists what was blocked on the page, the company behind it, and any script that tried to fingerprint your device.

<img src="store/gallery/chrome-store/1-popup.png" width="100%" alt="The popup: what was blocked on this page, and who tried to fingerprint you">

### How was my month?

A recap of your month or year in trackers, made on your device, that you can share as images.

<img src="store/gallery/chrome-store/4-recap.png" width="100%" alt="Monthly and yearly recap slides you can share">
<!-- /showcases -->

- Blocks ad and tracker requests using [EasyList](https://easylist.to/) and EasyPrivacy, plus regional lists for Chinese, Russian, Japanese and Korean sites (only their rules for named sites and ad servers, see `scripts/lib/regional.mjs`)
- Rejects cookie consent banners: clicks "Reject all" for you on 2,000+ sites and consent tools (DuckDuckGo's Autoconsent), and hides the rest with the EasyList Cookie List. One switch in the popup turns both off
- Hides leftover ad containers on the page
- Strips tracking parameters such as `utm_source` and `fbclid` from page URLs
- Element picker: click anything on a page to hide it for good
- Shows a per-tab blocked count on the toolbar icon
- Estimates the data saved, on each page and in total, from typical file sizes (see `src/savings.js` for the figures and their source)
- Lists what was blocked on the current page, with a full history page of totals, most-blocked domains and recent activity
- "Who follows you": the history page shows which companies tried to follow you across the most sites over the last 24 hours, 7, 30 or 90 days, and on which sites. **Share** turns it into an image and a ready-to-post text, made on the device and showing only counts and company names, never the sites you visited
- What you can do: open a company in "Who follows you" for links to its own pages: turn off personalized ads and see or delete your data in your Google, Meta, Amazon, Microsoft or other account (this follows you to your phone and other browsers), its opt-out page, and its privacy policy. The links are built in and checked by hand; nothing is sent until you click one
- **Your recap**: a story-style recap of your month or year in trackers: the total, your top follower, the leaderboard, what they wanted, peak tracking hour, data saved and your privacy type. Download the 1080 × 1920 slides for Instagram or TikTok stories, or share to X, Facebook, LinkedIn, Reddit, WhatsApp, Telegram, Bluesky and Threads. Made on your device, never showing the sites you visited
- **Hides sponsored results on Google search**: the ads above and below the results, sponsored products, and ads inside the AI Overview, on 60 Google country domains. Part of "Block ads". Bing, DuckDuckGo, Yahoo, Ecosia and Startpage ads are already covered by EasyList. See `src/search-ads/`
- **Spots and blocks fingerprinting**: notices scripts that try to recognise your device without cookies (by drawing hidden text, rendering sound, testing fonts, or reading the graphics card and device details) and lists them in the popup and the history. Scripts of known tracking companies and fingerprinting vendors are blocked automatically (switch in the settings); scripts that protect sign-in, payment or maps, and a site's own code, never are. Any other third-party script can be blocked from the popup, and every block can be undone. See `src/fingerprint/detect.js` and `src/fingerprint.js`
- **Skips sponsors in YouTube videos** (off by default): jumps over paid sponsor messages, self-promotion and subscribe reminders, using segments from the [SponsorBlock](https://sponsor.ajay.app/) community database, with Undo. The one feature that goes online: it sends only the first 5 characters of a SHA-256 hash of the video ID, so the server never learns which video you watch. See `src/sponsor/`. Uses SponsorBlock data licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/), so this feature stays free
- **Warns about scam sites**: before a page on a known phishing, scam or malware site opens, Tracewall shows a warning with "Go back" and "Continue anyway". Anything other pages try to load from those sites, such as a card skimmer sending data out, is blocked too. About 20,000 sites from three lists that ship with Tracewall, so the sites you visit are never sent anywhere. Switch in the settings. Lists catch known scams, not brand-new ones. See `src/scams.js` and `src/warning/`
- **Achievements**: 26 badges with 198 levels in all: requests blocked, pop-up ads closed, YouTube videos without ads, Twitch ad breaks covered, scam sites stopped, cookie banners rejected, data saved, companies, countries, days in a row, days with Tracewall, domains, sites, busiest day, ads, analytics, social, session recording, marketing, fingerprinting spotted and blocked, elements hidden, and Google, Meta, Amazon and Microsoft blocked. Worked out on your device from what Tracewall already keeps; each level is shareable as a square image. A new level turns the toolbar badge volt until the popup, which announces it, is opened. After a week (or after three days, with a new level to celebrate) the popup asks once for a rating, with your own count of blocked ads and trackers; "Rate it" only opens the store page
- **Where they're based**: a world map of the countries the blocked tracking companies have their head office in (`src/places.js`, land outline from Natural Earth)
- **Time saved** on cookie banners, counted at 5 seconds a banner
- **Weekly summary** (optional): every Monday, a notification with last week's numbers
- **Backup**: save the history, recaps and badges to a file and restore it on another computer, all without a server
- Sends Global Privacy Control, asking every site not to sell or share your data
- Optional switches on the settings page: prevent WebRTC IP leaks, block third-party cookies, turn off link-click pings and page preloading
- One switch in the popup turns everything on or off
- Exemptions: switch Tracewall off for a whole site or for a single page from the popup, and manage the saved list on its own page
- No build framework, no data collection; the only bundled library is Autoconsent

## Install

Most people should install it from the [Chrome Web Store](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo): it updates itself.

**Other browsers**

- **Edge, Brave, Opera, Vivaldi:** install from the Chrome Web Store link above.
- **Firefox (desktop and Android):** waiting for Firefox Add-ons approval. The same code is built with a Firefox manifest by `npm run package` (`dist/tracewall-firefox-<version>.zip`, also attached to each release). To try it now on desktop, open `about:debugging#/runtime/this-firefox`, click **Load Temporary Add-on** and pick `dist/firefox/manifest.json`. See `store/firefox.md`.
- **Safari and iPhone/iPad:** not yet.

### From source

1. Open `chrome://extensions`
2. Turn on **Developer mode** (top right)
3. Click **Load unpacked** and select this folder

The compiled rules are already in `rules/`. To refresh them from the latest filter lists:

```sh
npm run build
```

Then click the reload icon on the extension's card in `chrome://extensions`.

## How it works

An ad blocker does two jobs.

**1. Network blocking.** Most ads are loaded from known ad servers. A filter list such as EasyList is a long text file of patterns like:

```
||doubleclick.net^
/banner/*$script,third-party
@@||example.com/ads.js$script
```

Manifest V3 extensions cannot inspect each request in code. Instead they hand Chrome a set of JSON rules up front through the `declarativeNetRequest` (DNR) API, and Chrome does the matching. `scripts/lib/convert.mjs` translates filter-list syntax into DNR rules:

| Filter | DNR rule |
| --- | --- |
| `\|\|ads.com^` | `{ action: block, condition: { urlFilter: "\|\|ads.com^" } }` |
| `$third-party` | `domainType: "thirdParty"` |
| `$script,image` | `resourceTypes: ["script", "image"]` |
| `$domain=a.com\|~b.com` | `initiatorDomains` / `excludedInitiatorDomains` |
| `@@...` (exception) | `action: allow`, at a higher priority |
| `$csp=...` | `action: modifyHeaders`, appends a `Content-Security-Policy` header |

Tens of thousands of filters are plain `||host^` entries. The compiler merges those into a handful of rules that use `requestDomains`, which takes about 112,000 filters down to about 13,000 rules. Chrome guarantees each extension 30,000.

**2. Cosmetic filtering.** Blocking a request can leave an empty box behind, and some ads are served from the site's own domain. Filter lists also carry CSS selectors for these:

```
##.ad-banner              hide on every site
example.com##.sponsored   hide only on example.com
```

Generic selectors are compiled to `rules/generic.css` and injected into every page. Site-specific ones go into `rules/specific.json`; the content script tells the service worker which site it is on, and the worker injects only the matching selectors.

Cookie banners come from the EasyList Cookie List and are kept apart, in `rules/cookies.json`, `rules/cookies.css` and `rules/cookies-specific.json`, so the **Reject cookie banners** switch turns off both the blocking and the hiding.

Where it can, Tracewall rejects the banner instead of only hiding it, so the site records "no" and stops asking. This uses [Autoconsent](https://github.com/duckduckgo/autoconsent) by DuckDuckGo, copied unchanged into `src/vendor/autoconsent/` with its rules in `rules/autoconsent.json` (update both with `npm run update-autoconsent`). Its script in the page finds the banner and clicks through the reject steps; `src/consent.js` gives it the rules for that site. A few consent tools can only be answered from the page's own code: for those, Tracewall runs one of the small functions that ship inside Autoconsent, never code from the internet. Everything happens on your device. The popup says when a banner was rejected on the current page. Hiding a banner can leave the page unable to scroll, so the build also takes the `:style()` rules from the list's uBlock Origin edition, which restore scrolling on the sites that need it.

**3. Tracking parameters.** Links often carry click identifiers (`?fbclid=...`). One DNR redirect rule in `rules/params.json` removes the parameters listed in `scripts/lib/tracking-params.mjs` from page navigations.

**4. Element picker.** `src/picker.js` is injected when you click **Hide an element** in the popup. It builds a CSS selector for the element you click, and the service worker stores it per site and hides it on every visit.

**5. Block log.** DNR does not report the URLs it blocks, but a blocked request fails with `ERR_BLOCKED_BY_CLIENT`, which the read-only `webRequest` API can observe. `src/blocklog.js` records those per tab and in a local history, stored one key per day and kept for 90 days. A day is capped at 5,000 rows; on a busier day the older rows are combined per site, domain and hour (`src/compact.js`) rather than dropped, so totals and month summaries stay complete. The history never leaves the device, and incognito tabs are not recorded.

**7. Privacy settings.** Global Privacy Control is a static ruleset, `rules/gpc.json`, with one rule that adds `Sec-GPC: 1` to every request, plus `src/gpc.js`, which runs in the page's own JavaScript world and sets `navigator.globalPrivacyControl`. The other switches on the settings page use Chrome's `chrome.privacy` API. That needs the `privacy` permission, which is optional: the settings page asks for it the first time one of those switches is turned on, so installing or updating Tracewall never shows a new warning. The service worker applies the switches while Tracewall is on and clears them, handing control back to Chrome, when it is off.

**6. Tracker owners.** `data/trackers.json` maps well-known tracker domains to the company behind them and a category (advertising, analytics, session replay and so on). The popup and history page use it to label what was blocked. The lookup is offline; nothing is sent anywhere. The list is hand-maintained and covers the most common trackers, so unknown domains show no owner.

## Project layout

```
manifest.json              extension manifest, declares the rulesets
src/background.js          service worker: allowlist + cosmetic injection
src/content.js             asks the worker for site-specific selectors
data/trackers.json         tracker domain -> company and category (edit by hand)
src/trackers.js            looks a domain up in that file
src/blocklog.js            records blocked requests per tab and in history
src/picker.js              element picker
src/history/               history page
src/savings.js             estimated data saved per blocked request type
src/history/follow.js      "Who follows you": companies ranked by how many sites they followed you on
src/optouts.js             Each company's ad settings, data, opt-out and privacy policy links
src/history/share.js       the shareable image and post text for that report
src/recap/                 the monthly and yearly recap: story slides, summaries kept per month
src/share-links.js         share buttons for X, Facebook, LinkedIn, Reddit, WhatsApp, Telegram, Bluesky, Threads
src/options/               settings page: privacy switches, exempt sites and pages
src/gpc.js                 sets navigator.globalPrivacyControl in pages
src/exempt.js              page-address helper shared by popup, options and worker
src/popup/                 toolbar popup
scripts/lib/convert.mjs    filter syntax -> DNR rules and CSS
scripts/lib/tracking-params.mjs   URL parameters to strip
scripts/build-rules.mjs    downloads the lists and writes rules/
scripts/convert.test.mjs   tests for the converter
scripts/package.mjs        builds the zip for the Chrome Web Store
src/theme.css              colours shared by the popup and history page
icons/logo.svg             logo source; the PNG icons are rendered from it (icon16 from logo-16.svg)
store/                     store listing text, screenshots and promo tile
PRIVACY.md                 privacy policy
rules/                     generated output (do not edit by hand)
```

## Limitations

These are the honest gaps compared with a mature blocker such as uBlock Origin. Each one is a good place to contribute.

- **YouTube video ads** are removed by a page script (`src/youtube/ads.js`) that deletes the ad schedule from the video's data before the player reads it, and mutes and skips any ad that plays anyway. YouTube may still hold the video back for about the length of the ad it wanted to show (a short black wait instead of the ad), and it changes often, so expect fixes. **Twitch stream ads** are stitched into the stream itself, so they can't be removed without freezing it: while one plays, `src/twitch/ads.js` mutes the player and covers the ad with a panel showing Twitch's countdown, then restores the sound when the stream is back.
- **Sites that detect ad blockers** are handled by page fixes (`src/scriptlets/engine.js`): small changes made inside a page, before its own scripts run, that switch off one thing an anti-adblock wall, pop-under or ad script needs. Which fix runs where comes from the uBlock filters, AdGuard Base and the regional lists; about 57,000 fixes on 28,000 sites, split into small files so a page loads only its own. Fixes marked "trusted" and a few rare kinds are left out, so some walls may still show.
- **Regex filters** (`/ads[0-9]+/`) are skipped. DNR has `regexFilter`, with size limits.
- **`$redirect` and `$removeparam`** filters are skipped. **`$popup`** filters are handled outside DNR (`src/popups.js`): a new tab or window a page opens is closed if, within its first 10 seconds and through any redirects, it goes to a pop-up ad address. A tab an ad takes over (sent to a pop-up ad address, or sent away just after the page reopened itself in a new tab) is sent back. **Strict pop-up blocking** (a per-site switch in the popup, turned on by itself on a site that opened a known ad pop-up) closes every new tab the site opens unless it goes where the user clicked a link to, stays on the site, or is a sign-in, payment or share window; an invisible link stretched over the page does not count as a click on a link. **Fake download buttons** (`src/fake-downloads.js`, switch in the settings): a "Download" or "Play" button or image link that leaves the site is hidden if it goes to a pop-up ad address, or on a site with strict pop-up blocking on; same-site links, file hosts and direct links to files are never hidden.
- **Procedural cosmetic filters** (`:-abp-has`, `:has-text`, `#?#`) are skipped.
- **Cosmetic exceptions** (`#@#`) are handled bluntly: an excepted generic selector is dropped on every site.
- **Rules update only when the extension does.** MV3 does not allow downloading new rule files at runtime.
- **Firefox** reports blocked requests less precisely than Chrome, so on Firefox only blocked third-party requests are counted in the history.

`npm run build` prints how many filters were skipped per list.

## Contributing

Issues and pull requests are welcome. Fork the repository, make your change on a branch, and open a pull request; only the maintainer can push to this repository. The unit tests run automatically on every pull request and must pass before it can be merged.

```sh
npm test         # run the converter tests
npm run build    # rebuild rules/ from the filter lists
```

To label more trackers, add the domain under its company and category in `data/trackers.json`. `npm test` checks the file. Please add entries from your own knowledge or public company information; the big tracker datasets (Disconnect, DuckDuckGo Tracker Radar, Ghostery) are licensed for non-commercial use only and cannot be copied in.

When you teach the converter a new filter option, add a test for it in `scripts/convert.test.mjs`. To check which rule matches a URL, load the extension unpacked and call `chrome.declarativeNetRequest.testMatchOutcome({ url, type, initiator })` from the service worker console.

Other ideas: a custom-rules editor, more filter lists (regional lists), and a Safari build.

## Publishing

```sh
npm run build      # refresh the rules
npm test
npm run package    # writes dist/tracewall-<version>.zip
```

Upload the zip in the Chrome Web Store developer dashboard. `store/listing.md` has the description, permission justifications and data-usage answers to paste in, and `store/` has the images. Bump `version` in `manifest.json` for every upload.

## Versions and releases

Tracewall's version numbers are release dates: `year.month.day`, such as `2026.12.28`, with `.1`, `.2` added for another release the same day (`2026.12.28.1`). Every change that reaches users gets a new number, and [CHANGELOG.md](CHANGELOG.md) says what changed. Versions up to 1.7.0 used `major.minor.patch`; date versions are higher, so stores accept them as updates.

1. `npm run release -- "What changed"`. It sets today's date as the version and updates `manifest.json`, `package.json` and `CHANGELOG.md` together; a test fails if they ever disagree.
2. Commit on a branch and open a pull request.
3. After merging, tag it: `git tag v2026.12.28 && git push origin v2026.12.28` (with the new version). GitHub then builds the zip and publishes it as a release.
4. Upload that zip in the Chrome Web Store dashboard. Chrome updates installed copies by itself, usually within a few hours.

The installed version is shown in the extension. When Chrome has a newer version ready, an "Update to v…" button appears next to it.

## Filter list updates

Every Monday a GitHub workflow rebuilds the blocking rules from the latest EasyList, EasyPrivacy, EasyList Cookie List and the regional lists and opens a pull request when they changed. It uses no keys or secrets, and nothing is published automatically. To ship new lists: merge that pull request (click **Approve workflows to run** first, so the tests run), start a version with `npm run release -- "Updated filter lists"`, and upload the zip in the Chrome Web Store dashboard. Chrome does not let an extension download new rules by itself, so new lists reach users only with a new version.

## Translations

Tracewall is available in English, Spanish, Portuguese (Brazil), French, German, Italian, Turkish, Russian, Hindi, Indonesian, Japanese, Korean and Chinese (Simplified). The text lives in `_locales/<language>/messages.json`, and each English message has a description for translators. To fix or add a translation, edit or add a language folder (plural forms use `_one`, `_few`, `_many` and `_other` suffixes, following CLDR), then run `npm test`: it checks that every message is present with the same placeholders. Translated store descriptions are in `store/locales/`.

## License

Copyright (C) 2026 Aakash Patel.

GPL-3.0-or-later. See `LICENSE`.

Tracewall is and stays free. Anyone may share or change the code under the GPL, and every changed version must stay free and open too. The name "Tracewall" and its logo are not part of that licence: see [TRADEMARKS.md](TRADEMARKS.md).

The files in `rules/` are derived from EasyList, EasyPrivacy and the EasyList Cookie List, © The EasyList authors, which are dual-licensed under GPL-3.0 and CC BY-SA 3.0, except `rules/autoconsent.json`. `rules/ads.json`, `rules/popups.json` and `rules/specific.json` also include rules from [EasyList China](https://github.com/easylist/easylistchina) and [RU AdList](https://github.com/easylist/ruadlist) (© their authors, same licences as EasyList), the [AdGuard Japanese filter](https://github.com/AdguardTeam/AdguardFilters) (© AdGuard, GPL-3.0) and [List-KR](https://github.com/List-KR/List-KR) (© the List-KR authors, GPL-3.0).

The ad and privacy rules, and the page fixes in `rules/scriptlets/`, also include [uBlock filters](https://github.com/uBlockOrigin/uAssets) (© Raymond Hill and contributors, GPL-3.0) and, for site-specific hiding and page fixes only, the [AdGuard Base filter](https://github.com/AdguardTeam/AdguardFilters) (© AdGuard, GPL-3.0). The page fixes are applied by Tracewall's own engine (`src/scriptlets/engine.js`), which follows those lists' documented rule syntax.

The scam warning (`rules/scams.json`) uses uBlock filters – Badware risks (© Raymond Hill and contributors, GPL-3.0), [URLhaus](https://urlhaus.abuse.ch/) by abuse.ch (CC0) via [urlhaus-filter](https://gitlab.com/malware-filter/urlhaus-filter), and [Phishing Filter](https://gitlab.com/malware-filter/phishing-filter) (© malware-filter, CC BY-SA 4.0), which draws on OpenPhish, PhishTank and IPThreat. Lists can be wrong: the warning has a "Continue anyway" button and a link to report a site.

`src/vendor/autoconsent/` and `rules/autoconsent.json` are DuckDuckGo's [Autoconsent](https://github.com/duckduckgo/autoconsent), © DuckDuckGo, Inc., under the Mozilla Public License 2.0 (`src/vendor/autoconsent/LICENSE`), unmodified. The MPL-2.0 allows them to be combined with GPL-3.0 code.

`data/world-dots.json` is made from [Natural Earth](https://www.naturalearthdata.com/) 1:110m land, which is in the public domain (`scripts/build-world-dots.mjs`).
