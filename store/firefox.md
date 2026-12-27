# Firefox Add-ons (AMO) listing

Upload `dist/tracewall-firefox-<version>.zip` (made by `npm run package`) at
https://addons.mozilla.org/developers/ → **Submit a New Add-on** → **On this site**.

The Firefox build is the same code as the Chrome one with a Firefox manifest
(`firefoxManifest()` in `scripts/package.mjs`). Firefox for Android is not
enabled yet: it needs testing on a phone first.

## Name
Tracewall: Ad Blocker & Tracker Blocker

## Summary (250 characters max)
Blocks ads and trackers, shows who was tracking you, and keeps your history on your device. Free and open source.

## Description
Use the English detailed description in `listing.md`, with two changes for Firefox:
- Leave out "block third-party cookies" from the optional switches: Firefox already isolates third-party cookies (Total Cookie Protection), so Tracewall hides that switch.
- Leave out the "ABOUT THE PERMISSION WARNING" paragraph's Chrome wording, or change "Chrome" to "Firefox": Firefox warns that it can "access your data for all websites".

## Categories
**Privacy & Security**

## Tags
ad blocker, privacy, anti-tracking, tracker, cookie banners

## Support and homepage
- Homepage: https://aakashpatel1995.github.io/tracewall/
- Support site: https://github.com/aakashpatel1995/tracewall/issues
- Privacy policy: paste PRIVACY.md (AMO asks for the text, or a link)

## License
GNU General Public License v3.0

## Data collection (the form at upload)
None. The manifest declares `data_collection_permissions: { required: ["none"] }`.
YouTube sponsor skipping (off by default) sends the first 5 characters of a hash of the video ID to SponsorBlock to look up segments; nothing is stored or collected.

## Source code question
"Do you need to submit source code?" **Yes** is the safe answer, because one file is a bundled library:
- `src/vendor/autoconsent/` is DuckDuckGo's Autoconsent (MPL-2.0), built from its npm package by `scripts/update-autoconsent.mjs`, with one patched line (marked "Tracewall:").
- `rules/*.json` are generated from the EasyList filter lists by `npm run build` (data, not code).
Upload a zip of the repository at the release tag (GitHub: Code → Download ZIP, or the tag's "Source code (zip)").

## Notes to reviewer (paste)
Tracewall is an open-source (GPL-3.0) ad and tracker blocker: https://github.com/aakashpatel1995/tracewall

- No code is minified. src/vendor/autoconsent/ is DuckDuckGo's Autoconsent (MPL-2.0) from npm, rebuilt by scripts/update-autoconsent.mjs with one marked patched line. rules/*.json are declarativeNetRequest rules generated from EasyList/EasyPrivacy by `npm run build`.
- The linter's "coin miner" warning comes from rules/privacy.json: those are rules that BLOCK coin-miner domains. Tracewall runs no miner.
- The only network request Tracewall makes itself is the optional, off-by-default YouTube sponsor skipping: it sends the first 5 characters of a SHA-256 hash of the video ID to sponsor.ajay.app (SponsorBlock). Nothing else leaves the device; history is kept in storage.local.
- declarativeNetRequest.setExtensionActionOptions and runtime.requestUpdateCheck are Chrome-only and are called only if present.
- To test: install, open any news site (for example theverge.com), click the toolbar icon to see what was blocked; the history page is under "View full history".
