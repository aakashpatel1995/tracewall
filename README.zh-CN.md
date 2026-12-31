<!-- Built by scripts/build-readmes.mjs from scripts/site-strings.mjs and scripts/readme-strings.mjs. Edit those, not this file. -->

# Tracewall

[English](README.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Français](README.fr.md) · [हिन्दी](README.hi.md) · [Bahasa Indonesia](README.id.md) · [Italiano](README.it.md) · [日本語](README.ja.md) · [한국어](README.ko.md) · [Português (Brasil)](README.pt-BR.md) · [Русский](README.ru.md) · [Türkçe](README.tr.md) · **简体中文**

[![Chrome Web Store](https://img.shields.io/chrome-web-store/v/hlplclffpgjedclekknpmnidcabjiejo?label=Chrome%20Web%20Store)](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=zh-CN) [![Firefox Add-ons](https://img.shields.io/amo/v/tracewall-adblocker?label=Firefox%20Add-ons)](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github) [![GitHub stars](https://img.shields.io/github/stars/aakashpatel1995/tracewall?style=flat)](https://github.com/aakashpatel1995/tracewall/stargazers) [![License: GPL-3.0](https://img.shields.io/badge/license-GPL--3.0-blue)](LICENSE) [![13 languages](https://img.shields.io/badge/languages-13-ceff1a)](https://tracewall.azee.ca/zh-cn/)

**一款免费开源的广告与跟踪器拦截工具，告诉你哪些公司在网上跟踪了你，而且所有数据只保存在你的设备上。**

**[添加到 Chrome（免费）](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=zh-CN)** · **[添加到 Firefox](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/?utm_source=github)** · [tracewall.azee.ca](https://tracewall.azee.ca/zh-cn/) · [常见问题](https://tracewall.azee.ca/zh-cn/faq/) · [隐私政策](https://tracewall.azee.ca/zh-cn/privacy/) · [报告问题](https://github.com/aakashpatel1995/tracewall/issues)

**无需**账号 · **没有**统计分析 · **没有**服务器 · **GPL-3.0** 开源 · **13** 种语言

## 它能告诉你什么

### 哪些公司在不同网站间跟踪我？

历史页面按公司在过去 24 小时、7 天、30 天或 90 天里跟踪你的网站数量排序。

<img src="store/gallery/locales/zh_CN/2-follow.png" width="100%" alt="谁在跟踪你：在最多网站上跟踪你的公司">

### 这个页面想加载什么？

弹出窗口列出页面上被拦截的内容、背后的公司，以及试图给你的设备做指纹识别的脚本。

<img src="store/gallery/locales/zh_CN/1-popup.png" width="100%" alt="弹出窗口：本页拦截了什么，以及谁试图获取你的设备指纹">

### 我这个月怎么样？

在你的设备上生成本月或本年的追踪器回顾，可以作为图片分享。

<img src="store/gallery/locales/zh_CN/4-recap.png" width="100%" alt="可分享的月度和年度回顾">

## 功能介绍

一切都在你的浏览器中运行。Tracewall 没有服务器，你的浏览记录无处可发。

- **拦截广告和跟踪器**: 来自 EasyList、EasyPrivacy 和 EasyList Cookie List 的 22,269 条网络规则，另有 101,996 条隐藏残留广告位的规则。
- **谁在跟踪你**: 在最多网站上跟踪你的公司、它们出现在哪些网站，以及总部所在地地图。
- **拒绝 Cookie 横幅**: 遇到已知横幅时替你点击"全部拒绝"，其余的直接隐藏。
- **识别指纹追踪**: 当脚本试图在没有 Cookie 的情况下识别你的设备时发出警告，并自动拦截已知跟踪器。
- **隐藏 Google 赞助结果**: 隐藏混在 Google 搜索中的广告，包括赞助商品。
- **跳过 YouTube 赞助片段**: 可选：借助 SponsorBlock 社区数据跳过视频中的赞助片段。只会发送视频 ID 的一小段哈希。
- **回顾与徽章**: 月度和年度故事式回顾，以及 26 枚共 198 个等级的徽章，都可以分享为图片。
- **诈骗网站警告**: 在你打开约 20,000 个已知诈骗和钓鱼网站之一前拦下你。检查在你的设备上完成。

## 在哪里拦截广告

已在这些网站上测试，并且每天发布新版本保持有效。在其他网站上，同样的列表会拦截常见的广告网络。

- **YouTube**: 视频播放前和播放中的广告，以及播放器周围的广告框。
- **YouTube Music**: 歌曲之间的广告。
- **Twitch**: 直播广告会被静音并遮挡，直到直播恢复。
- **Facebook**: 动态、右侧栏和 Marketplace 中的赞助帖子。
- **Google 搜索**: 赞助结果和商品，以及 AI 概览中的广告。
- **视频和下载网站**: 弹出标签页、跳转和虚假的“下载”按钮。
- **中文、俄语、日语和韩语网站**: 地区广告列表，适用于 bilibili、新浪、网易、搜狐、Naver、Daum、Dzen 和 Mail.ru 等网站。
- **其他所有网站**: 36,349 个网站有专门的隐藏规则，所有网站都使用 EasyList 规则。

## 安装

从 [Chrome 网上应用店](https://chromewebstore.google.com/detail/hlplclffpgjedclekknpmnidcabjiejo?utm_source=github&hl=zh-CN) 安装，会自动更新。也可在 Brave、Opera、Vivaldi 等 Chromium 浏览器中使用。

## 一起改进

发现网站显示异常或广告漏网？[提交 issue](https://github.com/aakashpatel1995/tracewall/issues)，用中文写就可以。

完整功能列表、工作原理和构建方法见[英文 README](README.md)。

---

Tracewall 是基于 GPL-3.0 的自由软件。过滤列表由 EasyList 作者提供。产品和公司名称归其所有者所有，仅用于标识。本页不使用 Cookie，也不做任何统计分析。
