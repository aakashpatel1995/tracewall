// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// What you can do about a company that followed you: links to its own pages,
// keyed by the company names in data/trackers.json. Hand-checked; a link only
// opens when the user clicks it, so nothing is sent anywhere before that.
//
//   ads:    your account's ad settings (turn off personalized ads). These follow
//           your account to your phone and other browsers.
//   data:   see, download or delete what the company keeps about you.
//   optout: the company's own opt-out page, for people without an account.
//   policy: its privacy policy.
//
// Industry-wide cookie opt-outs (NAI, DAA, Your Online Choices) are left out on
// purpose: they set cookies through ad servers Tracewall blocks, and only cover
// this one browser, which Tracewall already protects.

export const OPTOUTS = {
  Google: {
    ads: 'https://myadcenter.google.com/',
    data: 'https://myactivity.google.com/',
    policy: 'https://policies.google.com/privacy',
  },
  Meta: {
    ads: 'https://accountscenter.facebook.com/ad_preferences',
    data: 'https://accountscenter.facebook.com/info_and_permissions',
    policy: 'https://www.facebook.com/privacy/policy/',
  },
  Amazon: {
    ads: 'https://www.amazon.com/adprefs',
    policy: 'https://www.amazon.com/gp/help/customer/display.html?nodeId=GX7NJQ4ZB8MHFRNJ',
  },
  Microsoft: {
    ads: 'https://account.microsoft.com/privacy/ad-settings',
    data: 'https://account.microsoft.com/privacy',
    policy: 'https://www.microsoft.com/privacy/privacystatement',
  },
  'LinkedIn (Microsoft)': {
    ads: 'https://www.linkedin.com/mypreferences/d/categories/ads',
    data: 'https://www.linkedin.com/mypreferences/d/download-my-data',
    policy: 'https://www.linkedin.com/legal/privacy-policy',
  },
  'X (Twitter)': {
    ads: 'https://x.com/settings/privacy_and_safety',
    data: 'https://x.com/settings/download_your_data',
    policy: 'https://x.com/en/privacy',
  },
  'TikTok (ByteDance)': { policy: 'https://www.tiktok.com/legal/page/us/privacy-policy/en' },
  Snap: {
    data: 'https://accounts.snapchat.com/v2/download-my-data',
    policy: 'https://values.snap.com/privacy/privacy-policy',
  },
  Pinterest: {
    ads: 'https://www.pinterest.com/settings/privacy',
    policy: 'https://policy.pinterest.com/privacy-policy',
  },
  Reddit: {
    ads: 'https://www.reddit.com/settings/privacy',
    data: 'https://www.reddit.com/settings/data-request',
    policy: 'https://www.reddit.com/policies/privacy-policy',
  },
  Yahoo: {
    ads: 'https://legal.yahoo.com/us/en/yahoo/privacy/adinfo/index.html',
    policy: 'https://legal.yahoo.com/us/en/yahoo/privacy/index.html',
  },
  Adobe: { optout: 'https://www.adobe.com/privacy/opt-out.html', policy: 'https://www.adobe.com/privacy/policy.html' },
  Oracle: { policy: 'https://www.oracle.com/legal/privacy/' },
  Yandex: { policy: 'https://yandex.com/legal/confidential/' },
  Baidu: { policy: 'https://www.baidu.com/duty/' },
  Criteo: {
    optout: 'https://www.criteo.com/privacy/disable-criteo-services-on-internet-browsers/',
    policy: 'https://www.criteo.com/privacy/',
  },
  Taboola: { policy: 'https://policies.taboola.com/privacy-policy/' },
  Outbrain: { policy: 'https://www.outbrain.com/privacy/' },
  'The Trade Desk': { policy: 'https://www.thetradedesk.com/legal/privacy' },
  Magnite: { policy: 'https://www.magnite.com/legal/advertising-platform-privacy-policy/' },
  PubMatic: { policy: 'https://pubmatic.com/legal/privacy-policy/' },
  OpenX: { policy: 'https://www.openx.com/privacy-center/openx-ad-exchange-privacy-policy/' },
  'Index Exchange': { policy: 'https://www.indexexchange.com/privacy/' },
  Quantcast: { policy: 'https://legal.quantcast.com/' },
  LiveRamp: { optout: 'https://optout.liveramp.com/opt_out', policy: 'https://liveramp.com/privacy/service-privacy-policy' },
  LiveIntent: { policy: 'https://www.liveintent.com/privacy-policy/' },
  Lotame: { policy: 'https://www.lotame.com/privacy/' },
  'Media.net': { policy: 'https://www.media.net/privacy-policy/' },
  Sovrn: { policy: 'https://www.sovrn.com/privacy-policy/' },
  Sharethrough: { policy: 'https://privacy-center.sharethrough.com/en/' },
  TripleLift: { policy: 'https://triplelift.com/privacy/' },
  GumGum: { policy: 'https://gumgum.com/terms-and-policies/privacy-policy' },
  Teads: { policy: 'https://privacy-policy.teads.com/' },
  'Equativ (Smart AdServer)': { policy: 'https://privacy.equativ.com/' },
  'Improve Digital': { policy: 'https://improvedigital.com/platform-privacy-policy/' },
  ID5: { policy: 'https://id5.io/trust/platform-privacy-policy' },
  '33Across': { policy: 'https://www.33across.com/privacy-policy/' },
  'Integral Ad Science': { policy: 'https://integralads.com/ias-privacy-data-management/policies/privacy-policy/' },
  DoubleVerify: { policy: 'https://doubleverify.com/privacy-notice' },
  Yieldmo: { policy: 'https://yieldmo.com/privacy-policy/' },
  BidSwitch: { policy: 'https://www.bidswitch.com/privacy-policy/' },
  Adform: { policy: 'https://site.adform.com/privacy-center/overview/' },
  Ezoic: { policy: 'https://www.ezoic.com/privacy-policy' },
  Mediavine: { policy: 'https://www.mediavine.com/legal-and-privacy-center/' },
  'Raptive (AdThrive)': { policy: 'https://raptive.com/privacy-policy/' },
  AppLovin: { policy: 'https://legal.applovin.com/privacy/' },
  Unity: { policy: 'https://unity.com/legal/privacy-policy' },
  InMobi: { policy: 'https://advertising.inmobi.com/privacy-policy' },
  Awin: { policy: 'https://www.awin.com/gb/privacy' },
  'CJ (Publicis)': { policy: 'https://www.cj.com/legal/privacy' },
  Rakuten: { policy: 'https://rakutenadvertising.com/legal-notices/services-privacy-policy/' },
  Comscore: { policy: 'https://www.comscore.com/privacy-policy' },
  Nielsen: {
    optout: 'https://www.nielsen.com/legal/privacy-principles/digital-measurement-privacy-statement/',
    policy: 'https://www.nielsen.com/legal/privacy-statement/',
  },
  Mixpanel: { policy: 'https://mixpanel.com/legal/privacy-policy/' },
  Amplitude: { policy: 'https://amplitude.com/privacy' },
  'Segment (Twilio)': { policy: 'https://www.twilio.com/en-us/legal/privacy' },
  Heap: { policy: 'https://contentsquare.com/privacy-policy/' },
  Chartbeat: { policy: 'https://chartbeat.com/privacy/' },
  'Parse.ly': { policy: 'https://wpvip.com/privacy/' },
  'New Relic': { policy: 'https://newrelic.com/termsandconditions/services-notices' },
  Optimizely: { policy: 'https://www.optimizely.com/legal/privacy-notice' },
  'VWO (Wingify)': { policy: 'https://wingify.com/privacy-policy/' },
  Matomo: { policy: 'https://matomo.org/privacy-policy/' },
  Plausible: { policy: 'https://plausible.io/privacy' },
  StatCounter: { policy: 'https://statcounter.com/about/legal/' },
  Cloudflare: { policy: 'https://www.cloudflare.com/privacypolicy/' },
  Branch: { policy: 'https://legal.branch.io/saas/privacy-policy/' },
  AppsFlyer: { policy: 'https://www.appsflyer.com/legal/services-privacy-policy/' },
  Adjust: { policy: 'https://www.adjust.com/terms/privacy-policy/' },
  Hotjar: { policy: 'https://www.hotjar.com/legal/policies/privacy/' },
  FullStory: { optout: 'https://www.fullstory.com/optout/', policy: 'https://www.fullstory.com/legal/privacy-policy/' },
  LogRocket: { policy: 'https://logrocket.com/privacy' },
  Mouseflow: { optout: 'https://mouseflow.com/opt-out/', policy: 'https://mouseflow.com/legal/privacy-policy/' },
  'Crazy Egg': { optout: 'https://www.crazyegg.com/opt-out', policy: 'https://www.crazyegg.com/privacy' },
  'Lucky Orange': { policy: 'https://www.luckyorange.com/legal/privacy-policy' },
  Contentsquare: { policy: 'https://contentsquare.com/privacy-policy/' },
  Inspectlet: { policy: 'https://www.inspectlet.com/legal' },
  HubSpot: { policy: 'https://legal.hubspot.com/privacy-policy' },
  Salesforce: { policy: 'https://www.salesforce.com/company/legal/privacy/' },
  'Mailchimp (Intuit)': { policy: 'https://www.intuit.com/privacy/statement/' },
  Klaviyo: { policy: 'https://www.klaviyo.com/legal/privacy-notice' },
  Braze: { policy: 'https://www.braze.com/company/legal/privacy' },
  ActiveCampaign: { policy: 'https://www.activecampaign.com/legal/privacy-policy' },
  Disqus: { optout: 'https://disqus.com/data-sharing-settings/', policy: 'https://help.disqus.com/en/articles/1717103-disqus-privacy-policy' },
  ShareThis: { optout: 'https://sharethis.com/privacy/#opt-out', policy: 'https://sharethis.com/privacy/' },
  AddToAny: { policy: 'https://www.addtoany.com/privacy' },
  OneTrust: { policy: 'https://www.onetrust.com/privacy/' },
  'Usercentrics (Cookiebot)': { policy: 'https://usercentrics.com/privacy-policy/' },
  Sourcepoint: { policy: 'https://sourcepoint.com/privacy-policy/' },
  TrustArc: { policy: 'https://trustarc.com/privacy-policy/' },
  Didomi: { policy: 'https://www.didomi.io/privacy-policy' },
  Blockthrough: { policy: 'https://blockthrough.com/privacy-policy/' },
  Admiral: { policy: 'https://www.getadmiral.com/privacy-page' },
  Sentry: { policy: 'https://sentry.io/privacy/' },
};

/** The links for a company, in the order they're shown: [kind, url][]. */
export function optOutLinks(company) {
  const entry = OPTOUTS[company];
  if (!entry) return [];
  return ['ads', 'data', 'optout', 'policy'].filter((k) => entry[k]).map((k) => [k, entry[k]]);
}
