<!-- ja translation of site/compare.md. When a cell there changes, change it here too; the test checks that every cell cites the same sources. -->

各広告ブロッカーがあなたのデータについて**自社の公開ページ**（プライバシーポリシー、ストアの掲載ページ、プロジェクトページ）で何と言っているか。すべての回答に出典ページへのリンクがあり、自分で確かめられます。

*2026年12月30日確認。ポリシーは変わります。古い情報や誤りを見つけたら[issue を作成](https://github.com/aakashpatel1995/tracewall/issues)してください。修正します。*

| | Tracewall | uBlock Origin Lite | Ghostery | AdBlock | Adblock Plus | Stands |
|---|---|---|---|---|---|---|
| **訪問したサイトを収集する** | いいえ [1]* | いいえ [2] | 一部：フィッシング確認用にページ URL のチェックサムの半分。WhoTracks.Me のトラッカーレポートは、ポリシーによればユーザーに関する情報を含まない [4] | 拡張機能が収集するデータの一覧にはない（一覧は "not limited to"） [6] | 自分で送る問題報告の中だけ [8] | はい：訪問したサイト、検索結果ページ、クリックストリーム [10] |
| **閲覧データを第三者の独自利用のために提供する** | いいえ [1]* | 記載なし。ストア掲載ページ：販売しない [3] | "No other personal data is ever shared with a third party"（ポリシーより）。アクセスデータはサービス提供者に渡る [4] | 匿名化・集計した情報を共有。個人情報は決して販売しない [6] | 個人情報は決して販売しない [8] | はい（例：市場分析）。ポリシーによれば個人データは先に除外 [10] |
| **利用統計を自動で送信する** | いいえ [1] | いいえ [2] | はい、基本的な日次レポート。同意した場合のみ追加 [4] | はい、匿名の利用情報 [6] | 更新確認とリストのダウンロード [8] | ログファイル（表示された広告とブロック数を含む） [10] |
| **初期設定で一部の広告を表示する** | いいえ [12] | 記載なし [2] | 記載なし [4] | はい、"Acceptable Ads"。オフにできる [7] | はい、"Acceptable Ads"。大企業は掲載に料金を払う。オフにできる [9] | 記載なし [10] |
| **アカウントが必要** | いいえ [1] | 記載なし | 記載なし | ポリシーがアカウントに触れるのは Premium と VPN のみ [6] | ポリシーがアカウントに触れるのは Premium のみ [8] | ポリシーにアカウントの記載あり。必須かは記載なし [10] |
| **ソースコードを公開** | はい、GPL-3.0 [12] | はい、GPL-3.0 [3] | はい、GPL-3.0 [5] | はい、GPL-3.0 [6] | はい [9] | 記載なし [10] |
| **価格** | 無料 [12] | 無料。寄付は受け付けない [2] | 寄付を受け付け [4]。無料（ポリシーに記載なし） | 無料。Premium と VPN は有料 [6] | 無料。Premium は有料 [8] [9] | 無料 [11] |

* オプションの YouTube スポンサースキップ（初期設定はオフ）は、動画 ID の SHA-256 ハッシュの先頭5文字を SponsorBlock に送ります。この5文字は多くの動画で共通です。SponsorBlock には IP アドレスが見えます [1]。

「記載なし」は、その会社の公開ページで答えが見つからなかったという意味で、「はい」でも「いいえ」でもありません。

## Sources

1. Tracewall privacy policy: https://github.com/aakashpatel1995/tracewall/blob/main/PRIVACY.md
2. uBlock Origin Lite privacy policy (edited 22 June 2026): https://github.com/uBlockOrigin/uBOL-home/wiki/Privacy-policy
3. uBlock Origin Lite repository and Chrome Web Store listing: https://github.com/uBlockOrigin/uBOL-home ·
   https://chromewebstore.google.com/detail/ublock-origin-lite/ddkjiahejlhfcafbddmgiahcphecmpfh
4. Ghostery privacy policy, sections B.II, C.I, C.III, C.IV: https://www.ghostery.com/privacy-policy
5. Ghostery extension repository: https://github.com/ghostery/ghostery-extension
6. AdBlock privacy policy (updated 26 March 2026): https://getadblock.com/en/privacy/
7. AdBlock homepage, Acceptable Ads: https://getadblock.com/
8. Adblock Plus privacy policy (updated 12 December 2025): https://adblockplus.org/en/privacy
9. Adblock Plus, Acceptable Ads: https://adblockplus.org/en/acceptable-ads
10. Stands privacy policy, sections 1 and 9: https://www.standsapp.org/privacy-policy/
11. Stands homepage: https://www.standsapp.org/
12. Tracewall source code: https://github.com/aakashpatel1995/tracewall

*Product names belong to their owners and are used only to identify the products compared. No
endorsement is implied.*
