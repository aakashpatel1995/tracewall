# Changelog

What changed in each version. Newest first.

## 2027.1.1 (2027-01-01)

- Pause for 10 minutes: when a sign-in or robot check won't go through, Tracewall switches off everywhere, reloads the page and turns itself back on. It keeps the timer through browser restarts and updates.
- Robot checks (Cloudflare, hCaptcha, reCAPTCHA and others) are left alone, so they pass more often.
- Switching Tracewall off or exempting a site is now instant (it took up to 30 seconds).
- Scam list: anything other pages load from known scam and malware sites, such as a card skimmer sending your details out, is blocked too.
- New badges for YouTube videos without ads, Twitch ad breaks covered and scam sites stopped, with a volt badge on the icon when you earn one.
- Every release is now tested in a real browser before it reaches the store.

## 2026.12.30 (2026-12-30)

- Google search no longer shows its "unusual traffic" robot check: Tracewall's fingerprint watcher now looks exactly like the browser's own functions to sites that check them.
- Scam warning: before a page on a known scam, phishing or malware site opens, Tracewall shows a warning with "Go back" and "Continue anyway". About 20,000 sites from uBlock filters (Badware risks), URLhaus and Phishing Filter, checked on your device. Switch under Settings > Safety.
- Page fixes: "turn off your ad blocker" walls, pop-unders and stubborn ads are switched off from inside the page on about 28,000 sites, using uBlock filters and AdGuard Base with Tracewall's own engine. uBlock filters' blocking rules are added too.
- Twitch stream ads are muted and covered until the stream is back.
- Fake "Download" and "Play" buttons on video and download sites are hidden (switch under Settings > Ads).
- Regional filter lists for Chinese, Russian, Japanese and Korean sites.
- Pop-ups: a badge and history for closed pop-ups, a close-and-report button, and more sign-in and payment windows allowed in strict mode.

## 2026.12.29.2 (2026-12-29)

- Pop-up and pop-under ads: new tabs and windows that pages open to ad addresses are closed (about 2,700 pop-up filters from EasyList). Exempt sites keep their pop-ups.
- Clearer store summary in all 13 languages.

## 2026.12.29.1 (2026-12-29)

- YouTube: after a removed ad, videos often start sooner (the player's built-in wait is skipped where YouTube uses it).

## 2026.12.29 (2026-12-29)

- YouTube: ads before and during videos are removed, and the ad boxes beside the player are hidden. YouTube may hold a video back for about the length of an ad it planned (a short black wait instead of the ad).
- Anti-adblock walls ("turn off your ad blocker") are hidden and the page scrolls again, in 13 languages. Ad-recovery services that bring ads back are blocked.
- "Sponsored" story cards dressed as articles on news sites are hidden. Shopping results with prices are left alone.
- Sites that strip the hiding stylesheet (like weather.com) get it back, and AdChoices badges are hidden.
- New in the popup: "Ads still showing on this site?" opens a short report with only the site's name. Nothing is sent unless you submit it.
- Version numbers are now the release date (year.month.day).

## 1.7.0 (2026-12-28)

- What you can do: open a company in "Who follows you" for links to turn off its personalized ads and see or delete your data in your account (Google, Meta, Amazon, Microsoft, LinkedIn, X, Reddit and more), its own opt-out page, and its privacy policy. About 100 companies, links checked by hand, in all 13 languages. Rows now show an arrow and fit on phone screens.

## 1.6.0 (2026-12-27)

- Clean black-and-volt look across the extension: popup, history, settings, recap story slides and share cards. Black text on every volt button. Brighter grey text and calmer warning boxes. The recap can be read by screen readers and respects reduce motion. Off switches and keyboard focus are easier to see. New store screenshots in 13 languages, with the welcome page and settings added.

## 1.5.2 (2026-12-27)

- New logo and icons: the Tracewall wall in volt and black

## 1.5.1 (2026-12-27)

- New clean look for the welcome page and website: black, white and volt, with more space

## 1.5.0 (2026-12-27)

- Welcome page: opens once after install, with how to pin Tracewall and get started
- Goodbye page: if you remove Tracewall, a page in your language asks what went wrong (it carries nothing but the language)
- Website: new ink-and-volt look; privacy policy and FAQ pages in all 13 languages
- Turkish: the recap banner reads naturally for a single week

## 1.4.1 (2026-12-27)

- Firefox for Android: the popup fills the phone screen, and its links (settings, history, recap) open properly.
- All pages now size themselves for phone screens.

## 1.4.0 (2026-12-27)

- Now on Firefox: the same Tracewall for Firefox on computers, from Firefox Add-ons.
- On Firefox, the blocked list counts only requests to other companies, because Firefox reports a blocked request the same way as one a site cancels itself.
- The settings page note about the privacy switches now names the first switch it covers instead of counting them.
- Korean: the name now says 트래커, like the description.

## 1.3.0 (2026-12-26)

- Skip sponsor segments in YouTube videos, off by default: paid sponsor reads, self-promotion and subscribe reminders marked by the SponsorBlock community, with one-click Undo. Only a 5-character hash prefix of the video ID is sent, never the ID.
- Share a newly unlocked achievement straight from the popup.
- Report a problem on the settings page opens a prefilled GitHub issue with your Tracewall, Chrome and system versions. Nothing is sent until you submit it.
- The store name is now "Tracewall: Ad Blocker & Tracker Blocker", in 13 languages.
- Busy days keep every block: older rows are merged by site and hour instead of dropped.
- Save your history, recaps and badges to a backup file and restore them on another computer. Settings are not included.
- Fixed "Extension context invalidated" errors in pages left open while Tracewall updates.

## 1.2.0 (2026-12-25)

- Sends Global Privacy Control, asking every site not to sell or share your data. On by default; switch it off on the settings page.
- New settings page switches: prevent WebRTC IP leaks, block third-party cookies, turn off link-click pings and page preloading. Chrome asks for the privacy permission only when one is turned on.
- The popup's "Exempt list" link is now "Settings".
- "Who follows you" on the history page: the companies that tried to follow you across the most sites in the last 24 hours, 7, 30 or 90 days, and the sites they were on.
- An estimate of the data saved by blocking, in the popup for the current page and on the history page in total. It counts each blocked request at a typical, deliberately low size for its type.
- A Share button on "Who follows you": an image of the report and a ready-to-post text, made on this device. It shows only counts and company names, never the sites you visited.
- Your recap: story slides of your month or year in trackers, from the history page and a "Your December recap" banner in the popup. In January the banner says "Your 2026 recap is ready", and in the first week of a month it offers the month just finished, until opened. Download them for stories or share to X, Facebook, LinkedIn, Reddit, WhatsApp, Telegram, Bluesky and Threads. Each finished month is kept as a short summary of counts and company names, without sites, so the yearly recap works after the 90 days of history.
- Share buttons for those networks in the "Who follows you" Share dialog too.
- Rejects cookie banners for you: on 2,000+ sites and consent tools Tracewall clicks "Reject all" (using DuckDuckGo's open-source Autoconsent), so the site stops asking. Banners it can't reject are still hidden. The switch is now called "Reject cookie banners", and the popup says when a banner was rejected on the page.
- History page: the period buttons (24 hours, 7, 30, 90 days, all time) now sit at the top and every section follows them: the totals, most blocked companies and domains, who follows you, fingerprinting, the map, time saved and recent activity. Before, they only changed "Who follows you".
- Hides sponsored results on Google search: the ad blocks above and below the results, sponsored products, and ads inside the AI Overview. Works on 60 Google country domains and follows the "Block ads" switch.
- Spots fingerprinting: scripts that try to recognise your device without cookies, by drawing hidden text, rendering sound, testing fonts, or reading the graphics card and device details. The popup warns "1 script tried to fingerprint this device", and the history page lists them. Scripts of known tracking companies and fingerprinting vendors are blocked automatically, others from the popup's Block button; scripts that protect sign-in, payment or maps, and a site's own code, are never blocked automatically. Undo any block from the popup or the settings.
- Achievements on the history page: 22 badges with 165 levels, from "Tracker smasher" and "Banner buster" to "Google blocker" and "Fingerprint finder", each shareable as an image. The popup tells you when you reach a new one.
- "Where they're based": a world map of the countries the companies following you have their head office in, on the history page and as a new recap slide.
- Time saved on cookie banners, on the history page and as a recap slide.
- Weekly summary: switch it on in the settings for a Monday notification with last week's numbers. Chrome asks for the notifications permission only then.
- Available in 13 languages: English, Spanish, Portuguese (Brazil), French, German, Italian, Turkish, Russian, Hindi, Indonesian, Japanese, Korean and Chinese (Simplified). Chrome picks the language from your browser settings.

## 1.1.0 (2026-12-25)

- Hides cookie consent banners using the EasyList Cookie List, with a "Hide cookie banners" switch in the popup. Pages that a banner left unable to scroll are fixed where the list knows how.
- A one-time "Rate it" link in the popup, a few days after install. It only opens the Chrome Web Store page; nothing is sent.

## 1.0.1 (2026-12-18)

- The popup shows the installed version, and an "Update" button when a newer one is ready.
- Added a trademark note and copyright notices. The licence is unchanged (GPL-3.0-or-later).
- Releases now follow a fixed procedure (see README).

## 1.0.0 (2026-12-18)

- First release: ad and tracker blocking, element picker, block history with tracker owners, on/off switch, exempt sites and pages.
