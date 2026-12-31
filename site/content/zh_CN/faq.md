# 常见问题

## Tracewall 免费吗？有什么附加条件？

它免费且开源（GPL-3.0）。没有广告，没有付费版，没有“可接受广告”计划，不需要账户，也不收集数据。你可以在这个仓库里读到每一行代码。

## Tracewall 会收集或发送我的数据吗？

不会。它记录的一切（拦截了什么、在哪个网站、什么时候）都留在你的浏览器里，保留 90 天。没有服务器、分析工具或账户。唯一会联网的功能是 **跳过 YouTube 视频中的赞助片段**，在你开启之前它一直是关闭的；它只发送视频 ID 哈希值的前 5 个字符，绝不发送 ID 本身。详情见 [PRIVACY.md](PRIVACY.md)。

## 为什么 Chrome 警告它可以“读取和更改您在所有网站上的所有数据”？

每个广告拦截器都会收到这个警告。它需要访问每个网站，才能在你访问的页面上过滤请求、隐藏广告框。Tracewall 只把它用于这个目的，并且只在你的设备上。

## 某个网站显示异常或无法加载，怎么办？

点击 Tracewall 图标，选择 **豁免此网站**（如果只针对该地址，选择 **豁免此页面**）。网站会在不拦截的情况下重新加载。你可以在 **设置** 中管理这个列表。如果是常用网站出了问题，请[报告给我们](https://github.com/aakashpatel1995/tracewall/issues/new/choose)，以便修复规则。

## 仍然看到广告，为什么？

Tracewall 使用社区维护的 EasyList 和 EasyPrivacy 过滤列表，每次发布都会更新。有些广告来自网站自己的服务器，无法与正常内容区分开。你可以用弹出窗口中的 **隐藏元素…** 去掉任何你不想看到的东西，并报告该网站。

## 它能拦截 YouTube 或 Twitch 的视频广告吗？

YouTube：可以。视频前和播放中的广告会被移除，播放器旁边的广告框也会被隐藏。如果 YouTube 原本安排了广告，有时会让视频等待大约广告的时长，所以你可能会看到一小段黑屏，而不是广告。YouTube 经常变化：如果广告又出现了，请在弹出窗口中点击 **这个网站上仍有广告？**。Twitch：它的广告直接嵌在直播流里，无法移除，但 Tracewall 会在直播恢复前将其静音并遮住播放器。开启后，Tracewall 还可以跳过 YouTube 视频中的 **赞助片段**（创作者收费植入的口播）。

## Tracewall 和 uBlock Origin Lite 有什么不同？

uBlock Origin Lite 是一款出色、非常高效的拦截器，只专注于拦截。Tracewall 使用类似的社区列表进行拦截，并补上了拦截器通常不展示的部分：哪些公司在追踪你、它们来自哪里、在哪些网站上，并提供记录、“谁在跟踪你”报告、月度和年度回顾、指纹识别警告，以及替你拒绝的 Cookie 横幅。如果你只想要拦截，uBlock Origin Lite 是很好的选择。

## 它能在其他浏览器或手机上使用吗？

- **Edge、Brave、Opera 和 Vivaldi：** 从 Chrome Web Store 安装。在 Edge 中，打开商店页面并允许来自其他商店的扩展程序。
- **Firefox（电脑和 Android）：** [从 Firefox Add-ons 获取](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/)。需要 Firefox 140 或更高版本；Android 版 Firefox 142 或更高版本。
- **Safari、iPhone 和 iPad：** 暂不支持。Safari 需要单独的应用，而且它的扩展程序无法看到哪些请求被拦截，所以记录功能在那里无法使用。
- **Android：** 使用 Firefox for Android（见上文）。Android 版 Chrome 不支持扩展程序。

## 如何把我的记录转移到另一台电脑？

在记录页面使用 **保存备份**，然后在另一台电脑上使用 **恢复备份**。设置不包含在内。

## 在哪里提问或建议新功能？

在 [Discussions](https://github.com/aakashpatel1995/tracewall/discussions) 中。错误报告请提交到 [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose)。
