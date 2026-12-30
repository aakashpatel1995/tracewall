<!-- ru translation of site/compare.md. When a cell there changes, change it here too; the test checks that every cell cites the same sources. -->

Что каждый блокировщик рекламы говорит о ваших данных **на собственных опубликованных страницах** (политики конфиденциальности, страницы в магазинах и страницы проектов). Каждый ответ ведёт на страницу, откуда он взят, — можно проверить самому.

*Проверено 30 декабря 2026 года. Политики меняются; если заметите устаревшее или неверное, [откройте issue](https://github.com/aakashpatel1995/tracewall/issues), и мы исправим.*

| | Tracewall | uBlock Origin Lite | Ghostery | AdBlock | Adblock Plus | Stands |
|---|---|---|---|---|---|---|
| **Собирает сайты, которые вы посещаете** | Нет [1]* | Нет [2] | Частично: половина контрольной суммы адресов страниц для проверки на фишинг; отчёты о трекерах WhoTracks.Me, которые, по политике, не содержат сведений о пользователе [4] | Нет в перечне данных, которые собирает расширение (перечень "not limited to") [6] | Только в отчётах о проблемах, которые вы сами отправляете [8] | Да: посещённые сайты, страницы результатов поиска и clickstream [10] |
| **Передаёт данные о просмотре третьим лицам для их собственных целей** | Нет [1]* | Не указано; страница в магазине: не продаются [3] | "No other personal data is ever shared with a third party", по политике; данные о доступе получают поставщики услуг [4] | Передаёт обезличенную обобщённую информацию; никогда не продаёт личные данные [6] | Никогда не продаёт личные данные [8] | Да, например для маркетинговой аналитики; по политике личные данные сначала отфильтровываются [10] |
| **Автоматически отправляет статистику использования** | Нет [1] | Нет [2] | Да, простой ежедневный отчёт; больше — только с вашего согласия [4] | Да, анонимные сведения об использовании [6] | Проверка обновлений и загрузка списков [8] | Файлы журналов, включая показанную рекламу и число блокировок [10] |
| **По умолчанию показывает часть рекламы** | Нет [12] | Не указано [2] | Не указано [4] | Да, "Acceptable Ads"; можно отключить [7] | Да, "Acceptable Ads"; крупные компании платят за включение в список; можно отключить [9] | Не указано [10] |
| **Нужна учётная запись** | Нет [1] | Не указано | Не указано | Политика упоминает учётные записи только для Premium и VPN [6] | Политика упоминает учётные записи только для Premium [8] | Политика упоминает учётную запись; обязательна ли она, не указано [10] |
| **Открытый исходный код** | Да, GPL-3.0 [12] | Да, GPL-3.0 [3] | Да, GPL-3.0 [5] | Да, GPL-3.0 [6] | Да [9] | Не указано [10] |
| **Цена** | Бесплатно [12] | Бесплатно; пожертвования не принимает [2] | Принимает пожертвования [4]; бесплатно (в политике не указано) | Бесплатно; Premium и VPN платные [6] | Бесплатно; Premium платный [8] [9] | Бесплатно [11] |

* Необязательный пропуск спонсорских вставок YouTube (по умолчанию выключен) отправляет в SponsorBlock первые 5 символов хеша SHA-256 от ID видео, общие для многих видео; SponsorBlock видит ваш IP-адрес [1].

«Не указано» означает, что мы не нашли ответа на опубликованных страницах компании; это не «да» и не «нет».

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
