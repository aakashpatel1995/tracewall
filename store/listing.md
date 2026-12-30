# Chrome Web Store listing

Copy these into the developer dashboard when you submit.

## Name

Tracewall: Ad Blocker & Tracker Blocker

Comes from the extension itself (`extName` in `_locales/*/messages.json`), translated for each language, so it cannot be typed in the dashboard. The short name in the toolbar stays Tracewall.

## Short description (132 characters max)

Free ad blocker for every site: blocks ads, pop-ups, video ads, trackers and cookie banners. Open source and fully private.

## Category

Privacy & Security

## Detailed description

Tracewall is a free, open-source ad blocker for every site. It blocks ads, pop-ups, video ads and trackers before they load, rejects cookie banners for you, and shows you exactly which companies were following you. Nothing leaves your device.

WHAT IT DOES
• Blocks video ads before and during videos, and hides the ad boxes around the player
• Closes pop-up and pop-under ad tabs and windows
• Stops the new tabs, redirects and fake "Download" buttons on video and download sites
• Warns you before you open known scam, phishing and malware sites — and blocks what other pages try to load from them, such as a card skimmer sending your details out
• Hides "turn off your ad blocker" walls, and "Sponsored" stories dressed up as articles
• Blocks ad and tracker requests using the community-maintained EasyList and EasyPrivacy filter lists
• Hides sponsored results on Google search, including ads in the AI Overview
• Clicks "Reject all" on cookie consent banners for you (2,000+ sites and consent tools), and hides the rest, with a switch to turn that off
• Hides the empty boxes that adverts leave behind
• Strips tracking parameters such as utm_source and fbclid from page URLs
• Lets you hide any element on a page with one click
• Lets you exempt a whole site or a single page that will not load with a blocker, or that you want to support, and keeps that list for you
• Sends Global Privacy Control, asking every site not to sell or share your data
• Stops fingerprinting: blocks known tracking companies' scripts that try to recognise your device without cookies, and warns about the rest with a Block button
• Optional switches to prevent WebRTC IP leaks, block third-party cookies, and turn off link-click pings and page preloading
• One switch turns everything off and on
• Pause for 10 minutes — For a sign-in or a robot check that will not go through. Turns back on by itself.
• Skips sponsor segments in YouTube videos, if you switch it on: paid sponsor reads, self-promotion and subscribe reminders, as marked by the SponsorBlock community, with one-click Undo

SEE WHO WAS TRACKING YOU
• The popup lists every domain stopped on the current page, with the company behind it and what it does: advertising, analytics, session replay and more
• "Who follows you" ranks the companies that tried to follow you across the most sites today, this week, this month or over 90 days, and lists the sites. Share it as an image made on your device, showing only counts and company names
• Your recap: a story of your month or year in trackers, as vertical slides you can save or share with one click
• Achievements to unlock, a world map of where the companies following you are based, the time saved on cookie banners, and an optional weekly summary notification
• An estimate of the data saved, on each page and in total
• The history page shows your totals, the companies and domains stopped most often, and recent activity you can search

PRIVATE BY DESIGN
• Nothing leaves your device: no servers, no analytics, no accounts. The one exception is YouTube sponsor skipping, off until you switch it on: it then asks SponsorBlock for segments using only the first characters of a scrambled video ID, never which video you watch
• To show you what was stopped, Tracewall keeps a history of the time, the site you were on and the domain involved. It is stored only in your browser, kept for 90 days, and can be cleared or switched off at any time
• Incognito tabs are never recorded
• Save your history, recaps and badges to a backup file and restore them on another computer. No account or cloud needed

OPEN SOURCE
Tracewall is free software under the GPL-3.0 licence. The code is small and documented, so you can read exactly what it does or contribute.

Filter rules are derived from EasyList, EasyPrivacy and the EasyList Cookie List, © The EasyList authors, licensed under GPL-3.0 / CC BY-SA 3.0.
Cookie banners are rejected with DuckDuckGo's Autoconsent, © DuckDuckGo, Inc., licensed under MPL-2.0.
Sponsor segments come from SponsorBlock (sponsor.ajay.app), licensed under CC BY-NC-SA 4.0.

ABOUT THE PERMISSION WARNING
When you install Tracewall, Chrome warns that it can "read and change all your data on all websites". Any extension of this kind needs that access to filter requests and hide advert containers on the pages you visit. Tracewall uses it only for that, on your device.

KNOWN LIMITS
Tracewall cannot remove adverts inside Twitch streams; it mutes and covers them until the stream is back. On YouTube the video may wait for about the length of a removed advert, and some sites may still detect that Tracewall is in use.

## Single purpose

Tracewall protects the user's privacy while browsing: it blocks advertisements, trackers and cookie consent banners, sends Global Privacy Control, and shows the user what was blocked. If the user switches it on, it also skips paid sponsor segments in YouTube videos, which are adverts too.

## Permission justifications

- **declarativeNetRequest**: applies the bundled filter rules that block ad and tracker requests and strip tracking parameters from URLs, and adds the Global Privacy Control header (Sec-GPC: 1) to requests.
- **Host permission (all sites)**: ads and trackers appear on any website, so the rules, the hiding of ad containers, and the exemptions must work on every site the user visits. It also lets the optional YouTube sponsor skipping (off by default) fetch segment data from sponsor.ajay.app.
- **scripting**: injects the CSS that hides ad containers, the element picker when the user clicks "Hide an element", and, only when the user switches it on, the script that skips sponsor segments on YouTube.
- **storage**: saves the user's settings (exempt sites and pages, hidden elements) and the local block history.
- **unlimitedStorage**: allows 90 days of block history to be kept on the device without hitting the default 10 MB limit.
- **webRequest**: observes (read-only) which requests failed because they were blocked, so the popup and history page can list them. It is not used to modify requests.
- **webNavigation**: detects when a tab loads a new page, so the per-page blocked list resets.
- **alarms**: switches Tracewall back on when a "Pause for 10 minutes" from the popup ends, even if the browser was restarted meanwhile.
- **notifications** (optional, requested only when the user turns on "Weekly summary" on the settings page): shows one notification a week with the user's own numbers from the previous week, made on the device. Given back when the switch is turned off.
- **privacy** (optional, requested only when the user turns on a switch on the settings page): changes the Chrome privacy settings the user chose, namely WebRTC IP handling, third-party cookies, hyperlink auditing and network prediction. Control is handed back to Chrome when the switch or the extension is turned off.

## Remote code

No. All code and rules are bundled in the package. The optional sponsor skipping downloads only data (segment start and end times as JSON) from sponsor.ajay.app, never code.

## Data usage disclosures

The dashboard asks what user data the extension collects. Tracewall keeps browsing activity (which sites had requests blocked) on the device only. Since 1.3.0 there is one transmission, and only when the user switches on YouTube sponsor skipping (off by default): the first 5 characters of a SHA-256 hash of each YouTube video's ID go to sponsor.ajay.app, with no cookies and no referrer.

- Tick **Web history**: with sponsor skipping on, a hash prefix derived from the videos the user opens leaves the device. Being upfront here is safer than a rejection or takedown later. The listing and PRIVACY.md explain that it is opt-in and that the full ID is never sent.
- In the justification box, paste: "Only if the user turns on YouTube sponsor skipping (off by default): the first 5 characters of a SHA-256 hash of the YouTube video ID are sent to the SponsorBlock API (sponsor.ajay.app) to look up sponsor segments. No cookies, no referrer, no video ID, nothing stored. All other browsing data stays on the device."
- Certify all three statements: not sold to third parties, not used for unrelated purposes, not used for creditworthiness or lending.

## Privacy policy URL

Host `PRIVACY.md` at a public URL (for example the file's page in your public repository) and paste that URL. The policy includes the Limited Use statement Google requires.

## Images in this folder

Established blockers show 4 or 5 screenshots; two is the minimum that looks complete. Add more of your own if you can (for example the element picker in use, or dark mode).

- `screenshot-1.png` (1280×800): the popup
- `screenshot-2.png` (1280×800): the history page
- `promo-small.png` (440×280): small promo tile
- `marquee.png` (1400×560): marquee promo tile, used only if Google features the extension
- Store icon: use `icons/icon128.png`
