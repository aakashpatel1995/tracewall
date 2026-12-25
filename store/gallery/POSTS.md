# Social posts backlog

Posts for X, Threads, Bluesky, Mastodon and LinkedIn. Tick each one when it's posted.

**Rules for every post**
- Show an image or short video of Tracewall itself (`chrome-store/1–6`, or your own screenshot).
- Open with a hook and end with a question.
- No link in the post. Put the store link in your first reply: https://chromewebstore.google.com/detail/tracewall/hlplclffpgjedclekknpmnidcabjiejo?utm_source=x (change `utm_source` to match the network).
- Use at most one hashtag. Answer every reply in the first hour. Post on weekday mornings, 9–11am Eastern.
- Use only real numbers from your own Tracewall. Leave out cookie-banner counts (few banners in Canada), and never show the Recent activity table, because it lists the sites you visited.

Numbers below are from 24–25 Dec 2026, "All time" on the history page. Update them before posting.

---

## Posted

- [x] **Who follows you** (2 days of numbers, "Who follows you" card)
  > I built a blocker that shows which companies follow me around the web.
  > In 2 days: 29 companies tried to follow me across 42 sites.
  > Google was on 21 of them. Half of everything I visited.
  > Which company do you think follows you the most?

## Backlog

- [ ] **X tracks you too** (image: "Who follows you" card)
  > Fun fact from my tracker blocker:
  > X itself tried to track me on 4 other websites in 2 days 👀
  > Google: 21 sites. Meta: 5. Adobe: 5.
  > Posting this on X anyway. Who else is surprised by this list?

- [ ] **Launch update** (image: the popup on a busy news site)
  > Launched my free ad & tracker blocker a few days ago.
  > My own numbers after 2 days: 5,147 tracking requests blocked, 142 tracker domains, ~11.5 MB never downloaded.
  > Nothing leaves my device. No account, no servers, no analytics.
  > What would make you switch from your current blocker?

- [ ] **One news article** (screen recording: open a big news site, then click the Tracewall icon)
  > I opened one news article.
  > [N] requests to [M] companies tried to load before I'd read the headline.
  > Guess how many were the newspaper itself? 👇
  Give the answer in your first reply, with the link.

- [ ] **Fingerprinting explained** (image: `chrome-store/5-fingerprint.png`)
  > Deleting cookies doesn't stop tracking anymore.
  > "Fingerprinting" scripts recognise your device from your screen, fonts and graphics card. No cookie needed.
  > My blocker stops the known ones and warns me about the rest. It caught [N] this week. Did you know this was a thing?

- [ ] **Link cleaner** (image: a link before and after, with ?utm_source / ?fbclid removed)
  > Every link you share on social media carries a tracking tag like ?fbclid=… or ?utm_source=…
  > It tells the company who clicked, from where.
  > My extension strips them automatically. Do you clean links before sharing them?

- [ ] **Poll**
  > What annoys you most online?
  > 🍪 Cookie banners / 📺 Video ads / 👀 Being tracked / 🔍 Sponsored search results
  The next day, follow up: Tracewall handles three of the four. Be honest that it doesn't block YouTube video ads.

- [ ] **For developers** (image: the GitHub repo or a code snippet)
  > When Chrome disabled uBlock Origin, I wanted to see what's still possible with the new extension rules (Manifest V3).
  > Turns out: a lot. ~15,000 blocking rules, cookie banners auto-rejected, all on-device.
  > The full code is open source (GPL-3.0). Devs, what would you add?

- [ ] **Chrome settings that leak** (image: the settings page, Privacy section)
  > 4 Chrome settings that quietly leak data, which most people never change:
  > 1. WebRTC can reveal your real IP address
  > 2. Third-party cookies
  > 3. Link-click "pings"
  > 4. Page preloading
  > My extension turns them off with one switch each. Which did you already know about?

- [ ] **1 January: #MyTrackerRecap** (image: your yearly recap slides; also post to Instagram and TikTok stories)
  > My 2026 in trackers 👇
  > [N] trackers blocked. [Top company] followed me in [X] of 12 months. [MB] of data never downloaded.
  > Made with my own free extension, entirely on my device. Post yours with #MyTrackerRecap

- [ ] **Milestone thank-you**, when it happens (image: a screenshot of your weekly users)
  > [100] people now use something I built alone in my spare time. Thank you 🙏
  > Most requested feature so far: [X]. Building it next.
  > What should come after that?

- [ ] **When 1.3.0 is live: YouTube sponsors** (screen recording: a sponsor segment skipped, with the toast)
  > My ad blocker now skips the sponsor reads inside YouTube videos too.
  > Off by default, one click to undo, uses the SponsorBlock community's data.
  > Do you watch sponsor segments or skip them?

- [ ] **When 1.3.0 is live: backups** (image: the Backup section of the history page)
  > No account, no cloud, so how do you move your data to a new laptop?
  > A file. Save a backup, open it on the other computer. That's it.
  > Would you trust a cloud sync from a privacy tool?

---

## Where each post fits

| Where | Which posts | Notes |
|---|---|---|
| **X** | all | Link in your first reply. Premium helps replies show higher. |
| **Threads** | Who follows you, X tracks you, link cleaner, poll, recap | Same text works. Links are less penalised than on X. |
| **Bluesky** | Who follows you, fingerprinting, for developers, settings that leak | Tech and privacy crowd, friendly to open source. Link allowed in the post. |
| **Mastodon** (fosstodon.org, infosec.exchange) | For developers, fingerprinting, settings that leak, backups | Very privacy-minded. Use #privacy or #FOSS. Lead with "open source, nothing leaves your device". |
| **LinkedIn** | Launch update, for developers, milestone | Write it as a builder's story: why you made it and what you learned. Link in the first comment. |
| **Instagram / TikTok stories** | Recap | The recap slides are already story-sized (1080×1920). |
| **Reddit** | none of these as-is | See `LAUNCH.md`. Only in r/SideProject, r/chrome_extensions or r/opensource, one post each, written for that community, from an account with history. Never in r/privacy. |
| **Hacker News (Show HN)** | for developers, rewritten | One plain, technical post. No hype or emoji. |
| **Indie Hackers, dev.to** | launch update, for developers | As a longer "how I built it" article. |
