<!-- Built by scripts/build-readmes.mjs from scripts/site-strings.mjs and scripts/readme-strings.mjs. Edit those, not this file. -->

# Tracewall

[English](README.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Italiano](README.it.md) · **日本語** · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · [简体中文](README.zh-CN.md)

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/hlplclffpgjedclekknpmnidcabjiejo?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ja) [![Firefox Add-ons](https://img.shields.io/amo/v/tracewall-adblocker?label=Firefox%20Add-ons)](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github) [![GitHub stars](https://img.shields.io/github/stars/aakashpatel1995/tracewall?style=flat)](https://github.com/aakashpatel1995/tracewall/stargazers) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE) [![13 languages](https://img.shields.io/badge/languages-13-ceff1a)](https://tracewall.azee.ca/ja/)

**無料・オープンソースの広告／トラッカーブロッカー。どの企業がウェブ上であなたを追いかけていたかを表示し、すべてを端末内に保存します。**

**[Chrome に追加（無料）](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ja)** · **[Firefox に追加](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github)** · [tracewall.azee.ca](https://tracewall.azee.ca/ja/) · [よくある質問](https://tracewall.azee.ca/ja/faq/) · [プライバシーポリシー](https://tracewall.azee.ca/ja/privacy/) · [問題を報告](https://github.com/aakashpatel1995/tracewall/issues)

アカウント**不要** · 解析**なし** · サーバー**なし** · **GPL-3.0** オープンソース · **13** 言語

## わかること

### どの企業がサイトをまたいで追いかけてくる？

履歴ページで、過去24時間・7日・30日・90日にあなたを追いかけたサイト数の多い順に企業が並びます。

<img src="store/gallery/locales/ja/2-follow.png" width="100%" alt="あなたを追う企業：最も多くのサイトであなたを追いかけた企業">

### このページは何を読み込もうとした？

ポップアップに、ページでブロックしたもの、その背後の企業、端末のフィンガープリントを取ろうとしたスクリプトが表示されます。

<img src="store/gallery/locales/ja/1-popup.png" width="100%" alt="ポップアップ：このページでブロックしたものと、フィンガープリントを試みた相手">

### 今月はどうだった？

あなたの1か月や1年のトラッカーまとめを端末上で作り、画像として共有できます。

<img src="store/gallery/locales/ja/4-recap.png" width="100%" alt="共有できる月間・年間のまとめ">

## できること

すべてブラウザー内で動作します。Tracewall にはサーバーがないため、閲覧データの送信先もありません。

- **広告とトラッカーをブロック**: EasyList、EasyPrivacy、EasyList Cookie List の 22,269 件のネットワークルールに加え、残った広告枠を隠す 101,996 件のルール。
- **あなたを追う企業**: 最も多くのサイトであなたを追いかけた企業、その企業がいたサイト、本社所在地の地図。
- **Cookie バナーを拒否**: 知っているバナーでは「すべて拒否」を代わりにクリックし、それ以外は非表示にします。
- **フィンガープリントを検出**: スクリプトが Cookie なしで端末を識別しようとすると警告し、既知のトラッカーは自動でブロックします。
- **Google のスポンサー結果を非表示**: Google 検索に混ざった広告（スポンサー商品を含む）を隠します。
- **YouTube のスポンサー区間をスキップ**: オプション：SponsorBlock のコミュニティデータで動画のスポンサー区間を飛ばします。送信されるのは動画 ID の短いハッシュだけです。
- **まとめとバッジ**: 月間・年間のストーリー形式のまとめと、198 段階の 26 種類のバッジ。どれも画像で共有できます。
- **詐欺サイトを警告**: 既知の詐欺・フィッシングサイト約 20,000 件を開く前に止めます。確認はお使いの端末内で行います。

## 広告をブロックする場所

これらのサイトでテスト済みで、毎日の新バージョンで対応を続けています。それ以外のサイトでも、同じリストが一般的な広告ネットワークをブロックします。

- **YouTube**: 動画の前や途中の広告と、プレーヤー周りの広告枠。
- **YouTube Music**: 曲と曲の間の広告。
- **Twitch**: 配信の広告は、配信が戻るまでミュートして隠します。
- **Facebook**: フィード、右側の列、Marketplace のスポンサー投稿。
- **Google 検索**: スポンサーの検索結果と商品、AI による概要の広告。
- **動画・ダウンロードサイト**: 勝手に開くタブ、リダイレクト、偽の「ダウンロード」ボタン。
- **中国・ロシア・日本・韓国のサイト**: 地域の広告リストで、bilibili、Sina、NetEase、Sohu、Naver、Daum、Dzen、Mail.ru などに対応。
- **その他のすべてのサイト**: 専用の非表示ルールがある 36,349 のサイトと、すべてのサイトで EasyList のルール。

## インストール

[Chrome ウェブストア](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=ja)からインストールしてください。自動で更新されます。Brave、Opera、Vivaldi などの Chromium ブラウザでも動きます。

## 改善にご協力ください

壊れるサイトや、すり抜ける広告を見つけたら [issue を作成](https://github.com/aakashpatel1995/tracewall/issues) してください。日本語で大丈夫です。

全機能、しくみ、ビルド方法は[英語の README](README.md) にあります。

---

Tracewall は GPL-3.0 のフリーソフトウェアです。フィルターリストは EasyList の作者によるものです。製品名・企業名は各所有者に帰属し、識別のためにのみ使用しています。このページは Cookie も解析も使いません。
