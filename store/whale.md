# Naver Whale Store listing

Whale is built on Chromium and runs the Chrome zip as it is: upload
`dist/tracewall-<version>.zip` (made by `npm run package`) at the Whale Store
developer center (store.whale.naver.com → developer), with a Naver account.
Whale users can also install Tracewall straight from the Chrome Web Store.

Whale has no upload API, so each new version is uploaded by hand.

## Everything to upload
`node scripts/whale-listing.mjs` writes `dist/whale/`:
- `listing-ko.txt`, `listing-en.txt`: name, summary and description (the Chrome
  Web Store texts, with the install warning naming Whale instead of Chrome).
  Korean is the main language; add English as a second language if offered.
- `screenshot-1…5-*.png`: Korean screenshots, 1280×800.
- `icon-128.png`, `promo-440x280.png`.

## Other fields
- Category: 생산성 / 개인정보 보호 (privacy, if offered)
- Homepage: https://tracewall.azee.ca/ko/
- Support: https://github.com/aakashpatel1995/tracewall/issues
- Privacy policy: https://tracewall.azee.ca/ko/privacy/
- Nothing is collected or sent: the same answers as the Chrome Web Store
  data-usage form (store/listing.md, "Data usage disclosures").
