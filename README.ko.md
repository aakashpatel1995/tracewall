<!-- Built by scripts/build-readmes.mjs from scripts/site-strings.mjs and scripts/readme-strings.mjs. Edit those, not this file. -->

# Tracewall

[English](README.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · **한국어** · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [简体中文](README.zh-CN.md)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/hlplclffpgjedclekknpmnidcabjiejo?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ko) [![Firefox Add-ons](https://img.shields.io/amo/v/tracewall-adblocker?label=Firefox%20Add-ons)](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github) [![GitHub stars](https://img.shields.io/github/stars/aakashpatel1995/tracewall?style=flat)](https://github.com/aakashpatel1995/tracewall/stargazers) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE) [![13 languages](https://img.shields.io/badge/languages-13-ceff1a)](https://tracewall.azee.ca/ko/)

**웹에서 어떤 회사가 나를 따라다녔는지 보여 주고, 모든 정보를 기기에만 보관하는 무료 오픈소스 광고 및 트래커 차단기입니다.**

**[Chrome에 추가 (무료)](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ko)** · **[Firefox에 추가](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github)** · [tracewall.azee.ca](https://tracewall.azee.ca/ko/) · [자주 묻는 질문](https://tracewall.azee.ca/ko/faq/) · [개인정보처리방침](https://tracewall.azee.ca/ko/privacy/) · [문제 신고](https://github.com/aakashpatel1995/tracewall/issues)

계정 **없음** · 분석 **없음** · 서버 **없음** · **GPL-3.0** 오픈소스 · **13**개 언어

## 알 수 있는 것

### 어떤 회사가 사이트를 옮겨 다니며 나를 따라다닐까?

기록 페이지에서 지난 24시간, 7일, 30일, 90일 동안 나를 따라다닌 사이트 수가 많은 순서로 회사를 보여 줍니다.

<img src="store/gallery/locales/ko/2-follow.png" width="100%" alt="나를 따라다니는 회사: 가장 많은 사이트에서 나를 따라다닌 회사">

### 이 페이지는 무엇을 불러오려고 했을까?

팝업에서 페이지에서 차단한 것, 그 뒤에 있는 회사, 기기 핑거프린팅을 시도한 스크립트를 볼 수 있습니다.

<img src="store/gallery/locales/ko/1-popup.png" width="100%" alt="팝업: 이 페이지에서 차단된 항목과 핑거프린팅을 시도한 곳">

### 이번 달은 어땠을까?

한 달이나 한 해의 트래커 요약을 기기에서 만들어 이미지로 공유할 수 있습니다.

<img src="store/gallery/locales/ko/4-recap.png" width="100%" alt="공유할 수 있는 월간·연간 요약">

## 주요 기능

모든 기능이 브라우저 안에서 작동합니다. Tracewall에는 서버가 없어서 방문 기록을 보낼 곳이 없습니다.

- **광고와 트래커 차단**: EasyList, EasyPrivacy, EasyList Cookie List의 네트워크 규칙 22,269개와 남은 광고 자리를 숨기는 규칙 101,996개.
- **나를 따라다니는 회사**: 가장 많은 사이트에서 나를 따라다닌 회사, 그 회사가 있던 사이트, 본사 위치 지도.
- **쿠키 배너 거부**: 알고 있는 배너에서는 "모두 거부"를 대신 누르고, 나머지는 숨깁니다.
- **핑거프린팅 감지**: 스크립트가 쿠키 없이 기기를 식별하려 하면 경고하고, 알려진 트래커는 자동으로 차단합니다.
- **Google 스폰서 결과 숨기기**: Google 검색에 섞인 광고와 스폰서 상품을 숨깁니다.
- **YouTube 스폰서 건너뛰기**: 선택 사항: SponsorBlock 커뮤니티 데이터로 동영상의 스폰서 구간을 건너뜁니다. 동영상 ID의 짧은 해시만 전송됩니다.
- **요약과 배지**: 월간·연간 스토리 슬라이드와 198단계의 배지 26개. 모두 이미지로 공유할 수 있습니다.
- **사기 사이트 경고**: 알려진 사기·피싱 사이트 약 20,000곳 중 하나를 열기 전에 막아 줍니다. 확인은 기기 안에서 이루어집니다.

## 광고를 차단하는 곳

이 사이트들에서 테스트했고, 매일 새 버전으로 계속 관리해요. 그 밖의 사이트에서도 같은 목록이 흔한 광고 네트워크를 차단해요.

- **YouTube**: 영상 전과 중간의 동영상 광고, 그리고 플레이어 주변의 광고 상자.
- **YouTube Music**: 노래 사이의 광고.
- **Twitch**: 방송 광고는 방송이 돌아올 때까지 음소거하고 가려요.
- **Facebook**: 피드, 오른쪽 열, Marketplace의 스폰서 게시물.
- **Google 검색**: 스폰서 검색 결과와 상품, AI 개요의 광고.
- **동영상·다운로드 사이트**: 팝업 탭, 리디렉션, 가짜 "다운로드" 버튼.
- **중국·러시아·일본·한국 사이트**: 지역 광고 목록으로 bilibili, Sina, NetEase, Sohu, 네이버, 다음, Dzen, Mail.ru 같은 사이트를 지원해요.
- **그 밖의 모든 사이트**: 전용 숨김 규칙이 있는 사이트 36,349곳, 그리고 모든 사이트에 EasyList 규칙.

## 설치

[Chrome 웹 스토어](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ko)에서 설치하세요. 자동으로 업데이트됩니다. Brave, Opera, Vivaldi 등 다른 Chromium 브라우저에서도 작동합니다.

## 함께 개선해 주세요

깨지는 사이트나 걸러지지 않는 광고를 발견하면 [이슈를 남겨 주세요](https://github.com/aakashpatel1995/tracewall/issues). 한국어로 써도 됩니다.

전체 기능, 작동 방식, 빌드 방법은 [영어 README](README.md)에 있습니다.

---

Tracewall은 GPL-3.0 자유 소프트웨어입니다. 필터 목록은 EasyList 작성자들이 만들었습니다. 제품명과 회사명은 각 소유자의 것이며 식별 목적으로만 사용됩니다. 이 페이지는 쿠키와 분석 도구를 사용하지 않습니다.
