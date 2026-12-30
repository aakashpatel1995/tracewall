# How Tracewall compares

<!-- Published on the home page (#compare). Every cell below comes from the company's own published pages, linked in
"Sources". Before changing it: open every link, confirm each cell still matches, and update "Checked on".
Translations: site/content/<lang>/compare.md; change them with this file. Recheck every 3 months. Keep the wording neutral: say what a policy states, never what we think of it. -->

What each ad blocker says about your data, **in its own published pages** (privacy policies, store listings and project pages). Every answer links to the
page it comes from, so you can check it yourself.

*Checked on 30 December 2026. Policies change; if you spot something out of date or wrong,
[open an issue](https://github.com/aakashpatel1995/tracewall/issues) and we will fix it.*

| | Tracewall | uBlock Origin Lite | Ghostery | AdBlock | Adblock Plus | Stands |
|---|---|---|---|---|---|---|
| **Collects the websites you visit** | No [1]* | No [2] | In part: half a checksum of page URLs for phishing checks; WhoTracks.Me tracker reports that, per policy, exclude information about the user [4] | Not in the listed data its extension collects (list is "not limited to") [6] | Only in issue reports you choose to send [8] | Yes: websites visited, search result pages and clickstream [10] |
| **Gives browsing data to third parties for their own use** | No [1]* | Not stated; store listing: not sold [3] | "No other personal data is ever shared with a third party", per policy; access data goes to service providers [4] | Shares anonymized, aggregated information; never sells personal information [6] | Never sells personal information [8] | Yes, for example for market analytics; personal data filtered out first, per policy [10] |
| **Sends usage statistics automatically** | No [1] | No [2] | Yes, a basic daily report; more only if you opt in [4] | Yes, anonymous usage information [6] | Update checks and list downloads [8] | Log files, including ads shown and counts blocked [10] |
| **Shows some ads by default** | No [12] | Not stated [2] | Not stated [4] | Yes, "Acceptable Ads"; can be switched off [7] | Yes, "Acceptable Ads"; large companies pay a fee to be listed; can be switched off [9] | Not stated [10] |
| **Account needed** | No [1] | Not stated | Not stated | Policy names accounts only for Premium and VPN [6] | Policy names accounts only for Premium [8] | Policy mentions an account; not stated whether required [10] |
| **Source code public** | Yes, GPL-3.0 [12] | Yes, GPL-3.0 [3] | Yes, GPL-3.0 [5] | Yes, GPL-3.0 [6] | Yes [9] | Not stated [10] |
| **Price** | Free [12] | Free; accepts no donations [2] | Donations accepted [4]; free (not stated in policy) | Free; Premium and VPN paid [6] | Free; Premium paid [8] [9] | Free [11] |

* Optional YouTube sponsor skipping, off by default, sends the first 5 characters of a SHA-256 hash of the video ID to SponsorBlock, which many videos share; SponsorBlock sees your IP address [1].

"Not stated" means we did not find an answer in that company's published pages; it does not mean yes or no.

## How Tracewall handles your data

Tracewall has no servers, no account and no analytics. What it blocked, its history and your
settings stay in your browser, and none of it is sent anywhere. The one feature that goes online is optional YouTube sponsor skipping (off by default), which sends only a 5-character hash prefix of the video ID to SponsorBlock. The code is open source, so anyone
can check. See the [privacy policy](https://github.com/aakashpatel1995/tracewall/blob/main/PRIVACY.md).

## Sources

1. Tracewall privacy policy: https://github.com/aakashpatel1995/tracewall/blob/main/PRIVACY.md
2. uBlock Origin Lite privacy policy (edited 22 June 2026): https://github.com/uBlockOrigin/uBOL-home/wiki/Privacy-policy
3. uBlock Origin Lite repository and Chrome Web Store listing: https://github.com/uBlockOrigin/uBOL-home ·
   https://chromewebstore.google.com/detail/ublock-origin-lite/ddkjiahejlhfcafbddmgiahcphecmpfh
4. Ghostery privacy policy, sections B.II, C.I, C.III, C.IV: https://www.ghostery.com/privacy-policy
5. Ghostery extension repository: https://github.com/ghostery/ghostery-extension
6. AdBlock privacy policy (updated 26 March 2026): https://getadblock.com/en/privacy/
7. AdBlock homepage, Acceptable Ads: https://getadblock.com/
8. Adblock Plus privacy policy (updated 12 December 2025): https://adblockplus.org/en/privacy
9. Adblock Plus, Acceptable Ads: https://adblockplus.org/en/acceptable-ads
10. Stands privacy policy, sections 1 and 9: https://www.standsapp.org/privacy-policy/
11. Stands homepage: https://www.standsapp.org/
12. Tracewall source code: https://github.com/aakashpatel1995/tracewall

*Product names belong to their owners and are used only to identify the products compared. No
endorsement is implied.*
