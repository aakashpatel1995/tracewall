# Frequently asked questions

## Is Tracewall free? What's the catch?

It is free and open source (GPL-3.0). There are no ads, no paid tier, no "acceptable ads" programme, no account and no data collection. You can read every line of the code in this repository.

## Does Tracewall collect or send my data?

No. Everything it records (what was blocked, on which site, when) stays in your browser and is kept for 90 days. There are no servers, analytics or accounts. The only feature that goes online is **Skip sponsors in YouTube videos**, which is off until you switch it on; it sends only the first 5 characters of a hash of the video ID, never the ID itself. Details in [PRIVACY.md](PRIVACY.md).

## Why does Chrome warn that it can "read and change all your data on all websites"?

Every ad blocker gets that warning. It needs access to every site to filter requests and hide ad boxes on the pages you visit. Tracewall uses it only for that, on your device.

## A site is broken or won't load. What do I do?

Click the Tracewall icon and choose **Exempt this site** (or **Exempt this page** for just that address). The site reloads without blocking. You can manage the list in **Settings**. If a popular site breaks, please [report it](https://github.com/aakashpatel1995/tracewall/issues/new/choose) so the rules can be fixed.

## An ad still shows. Why?

Tracewall uses the community EasyList and EasyPrivacy filter lists, updated with each release. Some ads are served from the site's own servers and can't be told apart from content. Use **Hide an element…** in the popup to remove anything you don't want to see, and report the site.

## Does it block YouTube or Twitch video ads?

YouTube: yes. Ads before and during videos are removed, and the ad boxes beside the player are hidden. When YouTube had planned an ad, it sometimes holds the video back for about the ad's length, so you may see a short black wait instead of the ad. YouTube changes often: if ads come back, use **Ads still showing on this site?** in the popup. Twitch: its ads are built into the stream, so they can't be removed, but Tracewall mutes them and covers the player until the stream is back. Tracewall can also skip **sponsor segments** (paid reads by the creator) in YouTube videos if you switch that on.

## How is Tracewall different from uBlock Origin Lite?

uBlock Origin Lite is an excellent, very efficient blocker focused only on blocking. Tracewall blocks with similar community lists and adds the part blockers usually hide: which companies were tracking you, from where, on which sites, with a history, a "Who follows you" report, monthly and yearly recaps, fingerprinting warnings and cookie banners rejected for you. If you only want blocking, uBlock Origin Lite is a great choice.

## Does it work in other browsers, or on my phone?

- **Edge, Brave, Opera and Vivaldi:** install it from the Chrome Web Store. In Edge, open the store page and allow extensions from other stores.
- **Firefox, on computers and Android:** [get it from Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 or newer; Firefox for Android 142 or newer.
- **Safari, iPhone and iPad:** not yet. Safari needs a separate app, and its extensions can't see which requests were blocked, so the history wouldn't work there.
- **Android:** use Firefox for Android (above). Chrome on Android doesn't support extensions.

## How do I move my history to another computer?

On the history page, use **Save a backup**, then **Restore a backup** on the other computer. Settings are not included.

## Where do I ask a question or suggest a feature?

In [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Bugs go to [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
