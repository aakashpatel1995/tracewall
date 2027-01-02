# Tracewall privacy policy

Last updated: 27 December 2026

Tracewall does not collect, transmit, sell or share any data. It has no servers, no analytics and no accounts. Everything it stores stays in your browser on your device.

This policy covers Tracewall in every browser it runs in, including Chrome and Firefox (on computers and Android). Where it says Chrome, Firefox works the same way.

## What is stored on your device

- **Block history.** For each blocked request: the time, the site you were on, and the domain that was blocked. Full URLs are not stored. History is kept for 90 days and you can delete it at any time with **Clear history** on the history page. This deletes only what Tracewall keeps; it never touches your browser's own history.
- **Totals.** How many times each domain has been blocked, and an estimate of the data saved. Also how many YouTube videos had their ads removed, Twitch ad breaks were covered and scam sites were stopped: counts only, never which videos, streams or sites.
- **Monthly summaries.** When a month ends, a short summary of it is kept for the yearly recap: how many requests were blocked, which tracking companies and categories they belonged to, and on which weekdays and hours. It contains no sites, pages or URLs. **Clear history** deletes these too.
- **Badges.** The badge levels you have reached and when. **Clear history** keeps them, and the YouTube, Twitch and scam-site counts above, unless you tick **Also reset badges and counts**.
- **Backups, only if you make one.** **Save a backup** on the history page writes your history, monthly summaries, totals and badges to a file on your computer. Tracewall does not send it anywhere; where it goes is up to you. It lists the sites in your history, so keep it private. **Restore a backup** reads such a file back in; it never changes your settings.
- **Your settings.** Sites and pages you exempted from blocking, elements you chose to hide, and which protections are switched on.

Incognito tabs are never written to history. You can stop history being recorded at any time with the **Keep history** switch on the history page. Removing the extension deletes all of this data.

## What leaves your device

Nothing, unless you switch on **Skip sponsors in YouTube videos**. Otherwise Tracewall makes no network requests of its own. The filter rules and the list of tracker companies are bundled with the extension and updated only through normal extension updates.

The welcome page that opens when you install Tracewall is part of the extension and loads nothing from the internet. When you remove Tracewall, your browser opens a goodbye page on Tracewall's website (tracewall.azee.ca) that asks what went wrong. Its address contains only your language, nothing about you or your browsing. The website has no analytics and no cookies; like any website, its host (GitHub Pages) sees your IP address.

**Skip sponsors in YouTube videos** is off by default. When you switch it on, Tracewall asks the [SponsorBlock](https://sponsor.ajay.app/) community database for the sponsor segments of each YouTube video you open. It does not send the video's ID: it sends only the first 5 characters of a SHA-256 hash of it, which many videos share, and picks the right video out of the answer on your device. The request carries no cookies and no referrer. Like any website, the SponsorBlock server (and Cloudflare, which it uses) sees your IP address; see the [SponsorBlock privacy policy](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). The answer is kept for an hour, in memory only. The count of skipped segments stays on your device.

With **Global Privacy Control** switched on (the default), Chrome adds the signal `Sec-GPC: 1` to the requests it already makes, which asks each site not to sell or share your data. The signal is the same for everyone and carries no information about you. You can switch it off on the settings page.

With **Spot fingerprinting** switched on (the default), Tracewall watches pages for scripts that try to recognise your device without cookies. It records the site and the script's address in the history on your device, kept for 90 days like the rest of the history, and never sends it anywhere. It does not change what the page sees. With **Block fingerprinting scripts automatically** switched on (the default), a script from a known tracking company or fingerprinting vendor that is caught is then blocked on every site; the list of blocked scripts stays on your device.

With **Reject cookie banners** switched on (the default), Tracewall clicks "Reject all" on a site's cookie consent banner for you. That is the same answer you could give by hand: the site stores your refusal the way it normally would. Tracewall keeps only a note, for as long as the tab is open, that a banner was rejected on that page, and a running count of rejected banners on your device. Neither leaves your device.

With **Warn me about scam sites** switched on (the default), Tracewall stops pages on known scam, phishing and malware sites before they load and shows a warning instead. The lists of those sites come with the extension, so the check happens on your device and nothing is looked up online. So that the warning can name the site, the address each tab is opening is held in the browser's session memory, one per tab, replaced by the next and gone when the tab or the browser closes. **Continue anyway** lets that site through until the browser restarts. **Is this site safe? Tell us** opens a pre-filled GitHub issue that names only the site; nothing is sent unless you submit it yourself.

## Permissions

The optional **notifications** permission is requested only if you switch on **Weekly summary** on the settings page. Tracewall then shows one notification a week with your own numbers from the previous week, made on your device, and gives the permission back when you switch it off.

The optional **privacy** permission is requested only if you switch on one of the Chrome privacy settings on the settings page (WebRTC IP leaks, third-party cookies, link-click pings, page preloading). Tracewall uses it only to change those settings, and gives control back to Chrome when you switch them off or turn Tracewall off.


Tracewall needs access to the sites you visit so it can block ad and tracker requests, hide ad containers, and record what it blocked. That access is used only for those purposes, on your device.

## Limited Use

Tracewall's use of information received from Chrome APIs adheres to the [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), including the Limited Use requirements. Browsing activity is used only to provide the blocking and history features described above, is never transferred to anyone (apart from the hash prefix of a YouTube video's ID described above, when you switch on sponsor skipping), is never read by a human other than you, and is never sold or used for advertising.

## Source code

Tracewall is open source under the GPL-3.0 licence. You can read exactly what it does in the project repository.

## Contact

Questions or concerns: open an issue in the project repository.
