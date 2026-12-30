// Copyright (C) 2026 Aakash Patel. Part of Tracewall.
// SPDX-License-Identifier: GPL-3.0-or-later

// Words used only in the translated READMEs (README.<lang>.md, built by
// scripts/build-readmes.mjs). Everything else comes from scripts/site-strings.mjs,
// so the READMEs say the same as the website.
// show: three questions Tracewall answers, each next to its screenshot (2-follow, 1-popup, 4-recap).

export const README = {
  en: {
    installH: 'Install', install: 'Install it from the [Chrome Web Store]({store}): it updates itself. It also works in Brave, Opera, Vivaldi and other Chromium browsers.',
    showH: 'What it shows you',
    show: [
      ['Which companies follow me from site to site?', 'The history page ranks the companies by how many sites they followed you on, over the last 24 hours, 7, 30 or 90 days.'],
      ['What did this page try to load?', 'The popup lists what was blocked on the page, the company behind it, and any script that tried to fingerprint your device.'],
      ['How was my month?', 'A recap of your month or year in trackers, made on your device, that you can share as images.'],
    ],
    communityH: 'Help make it better', community: 'Found a site that breaks, or an ad that gets through? [Open an issue]({issues}). Writing in your own language is fine.',
    more: 'The full feature list, how it works and how to build it are in the [English README](README.md).',
  },
  de: {
    installH: 'Installieren', install: 'Installiere es aus dem [Chrome Web Store]({store}): Es aktualisiert sich selbst. Es läuft auch in Brave, Opera, Vivaldi und anderen Chromium-Browsern.',
    showH: 'Was es dir zeigt',
    show: [
      ['Welche Firmen verfolgen mich von Seite zu Seite?', 'Die Verlaufsseite ordnet die Firmen danach, auf wie vielen Seiten sie dir gefolgt sind, in den letzten 24 Stunden, 7, 30 oder 90 Tagen.'],
      ['Was wollte diese Seite laden?', 'Das Popup zeigt, was auf der Seite blockiert wurde, welche Firma dahintersteht und welches Skript versucht hat, dein Gerät per Fingerprinting zu erkennen.'],
      ['Wie war mein Monat?', 'Ein Rückblick auf deinen Monat oder dein Jahr mit Trackern, auf deinem Gerät erstellt, den du als Bilder teilen kannst.'],
    ],
    communityH: 'Hilf mit', community: 'Eine Seite funktioniert nicht oder eine Werbung kommt durch? [Eröffne ein Issue]({issues}). Du kannst gern auf Deutsch schreiben.',
    more: 'Alle Funktionen, wie es funktioniert und wie man es baut, stehen in der [englischen README](README.md).',
  },
  es: {
    installH: 'Instalar', install: 'Instálalo desde la [Chrome Web Store]({store}): se actualiza solo. También funciona en Brave, Opera, Vivaldi y otros navegadores Chromium.',
    showH: 'Lo que te muestra',
    show: [
      ['¿Qué empresas me siguen de un sitio a otro?', 'La página de historial ordena las empresas por cuántos sitios te siguieron, en las últimas 24 horas, 7, 30 o 90 días.'],
      ['¿Qué intentó cargar esta página?', 'La ventana emergente muestra lo que se bloqueó en la página, la empresa que hay detrás y cualquier script que intentó identificar tu dispositivo por huella digital.'],
      ['¿Cómo fue mi mes?', 'Un resumen de tu mes o tu año en rastreadores, hecho en tu dispositivo, que puedes compartir como imágenes.'],
    ],
    communityH: 'Ayuda a mejorarlo', community: '¿Un sitio se rompe o se cuela un anuncio? [Abre un issue]({issues}). Puedes escribir en español.',
    more: 'La lista completa de funciones, cómo funciona y cómo compilarlo están en el [README en inglés](README.md).',
  },
  fr: {
    installH: 'Installer', install: 'Installez-le depuis le [Chrome Web Store]({store}) : il se met à jour tout seul. Il fonctionne aussi dans Brave, Opera, Vivaldi et les autres navigateurs Chromium.',
    showH: 'Ce qu\'il vous montre',
    show: [
      ['Quelles entreprises me suivent de site en site ?', 'La page d\'historique classe les entreprises selon le nombre de sites où elles vous ont suivi, sur les dernières 24 heures, 7, 30 ou 90 jours.'],
      ['Qu\'est-ce que cette page a essayé de charger ?', 'La fenêtre affiche ce qui a été bloqué sur la page, l\'entreprise derrière, et tout script qui a tenté d\'identifier votre appareil par empreinte.'],
      ['Comment s\'est passé mon mois ?', 'Un récapitulatif de votre mois ou de votre année en traqueurs, créé sur votre appareil, à partager en images.'],
    ],
    communityH: 'Aidez à l\'améliorer', community: 'Un site ne marche plus ou une publicité passe ? [Ouvrez un ticket]({issues}). Vous pouvez écrire en français.',
    more: 'La liste complète des fonctions, son fonctionnement et la compilation sont dans le [README en anglais](README.md).',
  },
  hi: {
    installH: 'इंस्टॉल करें', install: '[Chrome वेब स्टोर]({store}) से इंस्टॉल करें: यह अपने आप अपडेट होता है। यह Brave, Opera, Vivaldi और दूसरे Chromium ब्राउज़र में भी चलता है।',
    showH: 'यह आपको क्या दिखाता है',
    show: [
      ['कौन-सी कंपनियाँ एक साइट से दूसरी साइट तक मेरा पीछा करती हैं?', 'हिस्ट्री पेज कंपनियों को इस हिसाब से क्रम में दिखाता है कि उन्होंने पिछले 24 घंटे, 7, 30 या 90 दिनों में कितनी साइटों पर आपका पीछा किया।'],
      ['इस पेज ने क्या लोड करने की कोशिश की?', 'पॉपअप दिखाता है कि पेज पर क्या ब्लॉक हुआ, उसके पीछे कौन-सी कंपनी है, और किस स्क्रिप्ट ने आपके डिवाइस की फ़िंगरप्रिंटिंग की कोशिश की।'],
      ['मेरा महीना कैसा रहा?', 'ट्रैकरों के साथ आपके महीने या साल का सारांश, आपके डिवाइस पर बना, जिसे आप तस्वीरों के रूप में शेयर कर सकते हैं।'],
    ],
    communityH: 'इसे बेहतर बनाने में मदद करें', community: 'कोई साइट टूट गई या कोई विज्ञापन निकल आया? [एक issue खोलें]({issues})। हिंदी में लिखना ठीक है।',
    more: 'सभी सुविधाएँ, यह कैसे काम करता है और इसे कैसे बनाएँ, यह सब [अंग्रेज़ी README](README.md) में है।',
  },
  id: {
    installH: 'Pasang', install: 'Pasang dari [Chrome Web Store]({store}): akan memperbarui dirinya sendiri. Juga berjalan di Brave, Opera, Vivaldi, dan browser Chromium lainnya.',
    showH: 'Yang ditunjukkannya',
    show: [
      ['Perusahaan mana yang mengikuti saya dari situs ke situs?', 'Halaman riwayat mengurutkan perusahaan menurut berapa banyak situs tempat mereka mengikuti Anda, dalam 24 jam, 7, 30, atau 90 hari terakhir.'],
      ['Apa yang coba dimuat halaman ini?', 'Popup menampilkan apa yang diblokir di halaman, perusahaan di baliknya, dan skrip yang mencoba mengenali perangkat Anda lewat fingerprinting.'],
      ['Bagaimana bulan saya?', 'Ringkasan bulan atau tahun Anda bersama pelacak, dibuat di perangkat Anda, yang bisa dibagikan sebagai gambar.'],
    ],
    communityH: 'Bantu membuatnya lebih baik', community: 'Ada situs yang rusak atau iklan yang lolos? [Buka issue]({issues}). Boleh menulis dalam bahasa Indonesia.',
    more: 'Daftar fitur lengkap, cara kerjanya, dan cara membangunnya ada di [README bahasa Inggris](README.md).',
  },
  it: {
    installH: 'Installa', install: 'Installalo dal [Chrome Web Store]({store}): si aggiorna da solo. Funziona anche in Brave, Opera, Vivaldi e negli altri browser Chromium.',
    showH: 'Cosa ti mostra',
    show: [
      ['Quali aziende mi seguono da un sito all\'altro?', 'La pagina della cronologia ordina le aziende per numero di siti in cui ti hanno seguito, nelle ultime 24 ore, 7, 30 o 90 giorni.'],
      ['Cosa ha cercato di caricare questa pagina?', 'Il popup mostra cosa è stato bloccato sulla pagina, l\'azienda dietro e ogni script che ha provato a riconoscere il tuo dispositivo tramite fingerprinting.'],
      ['Com\'è andato il mio mese?', 'Un riepilogo del tuo mese o anno tra i tracker, creato sul tuo dispositivo, da condividere come immagini.'],
    ],
    communityH: 'Aiuta a migliorarlo', community: 'Un sito non funziona o passa una pubblicità? [Apri una issue]({issues}). Puoi scrivere in italiano.',
    more: 'L\'elenco completo delle funzioni, come funziona e come compilarlo sono nel [README in inglese](README.md).',
  },
  ja: {
    installH: 'インストール', install: '[Chrome ウェブストア]({store})からインストールしてください。自動で更新されます。Brave、Opera、Vivaldi などの Chromium ブラウザでも動きます。',
    showH: 'わかること',
    show: [
      ['どの企業がサイトをまたいで追いかけてくる？', '履歴ページで、過去24時間・7日・30日・90日にあなたを追いかけたサイト数の多い順に企業が並びます。'],
      ['このページは何を読み込もうとした？', 'ポップアップに、ページでブロックしたもの、その背後の企業、端末のフィンガープリントを取ろうとしたスクリプトが表示されます。'],
      ['今月はどうだった？', 'あなたの1か月や1年のトラッカーまとめを端末上で作り、画像として共有できます。'],
    ],
    communityH: '改善にご協力ください', community: '壊れるサイトや、すり抜ける広告を見つけたら [issue を作成]({issues}) してください。日本語で大丈夫です。',
    more: '全機能、しくみ、ビルド方法は[英語の README](README.md) にあります。',
  },
  ko: {
    installH: '설치', install: '[Chrome 웹 스토어]({store})에서 설치하세요. 자동으로 업데이트됩니다. Brave, Opera, Vivaldi 등 다른 Chromium 브라우저에서도 작동합니다.',
    showH: '알 수 있는 것',
    show: [
      ['어떤 회사가 사이트를 옮겨 다니며 나를 따라다닐까?', '기록 페이지에서 지난 24시간, 7일, 30일, 90일 동안 나를 따라다닌 사이트 수가 많은 순서로 회사를 보여 줍니다.'],
      ['이 페이지는 무엇을 불러오려고 했을까?', '팝업에서 페이지에서 차단한 것, 그 뒤에 있는 회사, 기기 핑거프린팅을 시도한 스크립트를 볼 수 있습니다.'],
      ['이번 달은 어땠을까?', '한 달이나 한 해의 트래커 요약을 기기에서 만들어 이미지로 공유할 수 있습니다.'],
    ],
    communityH: '함께 개선해 주세요', community: '깨지는 사이트나 걸러지지 않는 광고를 발견하면 [이슈를 남겨 주세요]({issues}). 한국어로 써도 됩니다.',
    more: '전체 기능, 작동 방식, 빌드 방법은 [영어 README](README.md)에 있습니다.',
  },
  pt_BR: {
    installH: 'Instalar', install: 'Instale pela [Chrome Web Store]({store}): ele se atualiza sozinho. Também funciona no Brave, Opera, Vivaldi e outros navegadores Chromium.',
    showH: 'O que ele mostra',
    show: [
      ['Quais empresas me seguem de site em site?', 'A página de histórico ordena as empresas por quantos sites elas seguiram você, nas últimas 24 horas, 7, 30 ou 90 dias.'],
      ['O que esta página tentou carregar?', 'O pop-up mostra o que foi bloqueado na página, a empresa por trás e qualquer script que tentou identificar seu dispositivo por impressão digital.'],
      ['Como foi o meu mês?', 'Um resumo do seu mês ou ano com rastreadores, feito no seu dispositivo, para compartilhar como imagens.'],
    ],
    communityH: 'Ajude a melhorar', community: 'Algum site quebrou ou um anúncio passou? [Abra uma issue]({issues}). Pode escrever em português.',
    more: 'A lista completa de recursos, como funciona e como compilar estão no [README em inglês](README.md).',
  },
  ru: {
    installH: 'Установка', install: 'Установите из [Chrome Web Store]({store}): обновляется само. Работает также в Brave, Opera, Vivaldi и других браузерах на Chromium.',
    showH: 'Что он показывает',
    show: [
      ['Какие компании следят за мной от сайта к сайту?', 'На странице истории компании упорядочены по числу сайтов, на которых они за вами следили, за последние 24 часа, 7, 30 или 90 дней.'],
      ['Что эта страница пыталась загрузить?', 'Во всплывающем окне видно, что заблокировано на странице, какая компания за этим стоит и какой скрипт пытался снять отпечаток вашего устройства.'],
      ['Каким был мой месяц?', 'Итоги вашего месяца или года с трекерами, созданные на устройстве, которыми можно поделиться в виде картинок.'],
    ],
    communityH: 'Помогите сделать лучше', community: 'Сайт сломался или реклама проскочила? [Откройте issue]({issues}). Можно писать по-русски.',
    more: 'Полный список возможностей, устройство и сборка — в [README на английском](README.md).',
  },
  tr: {
    installH: 'Yükle', install: '[Chrome Web Mağazası]({store}) üzerinden yükleyin: kendini günceller. Brave, Opera, Vivaldi ve diğer Chromium tarayıcılarda da çalışır.',
    showH: 'Size gösterdikleri',
    show: [
      ['Hangi şirketler beni siteden siteye takip ediyor?', 'Geçmiş sayfası şirketleri son 24 saat, 7, 30 ya da 90 günde sizi kaç sitede takip ettiklerine göre sıralar.'],
      ['Bu sayfa neyi yüklemeye çalıştı?', 'Açılır pencere sayfada neyin engellendiğini, arkasındaki şirketi ve cihazınızın parmak izini almaya çalışan betikleri gösterir.'],
      ['Ayım nasıl geçti?', 'Ayınızın ya da yılınızın izleyici özeti, cihazınızda hazırlanır ve görsel olarak paylaşılabilir.'],
    ],
    communityH: 'Daha iyi olmasına yardım edin', community: 'Bozulan bir site ya da geçen bir reklam mı buldunuz? [Bir issue açın]({issues}). Türkçe yazabilirsiniz.',
    more: 'Tüm özellikler, nasıl çalıştığı ve nasıl derleneceği [İngilizce README](README.md) içinde.',
  },
  zh_CN: {
    installH: '安装', install: '从 [Chrome 网上应用店]({store}) 安装，会自动更新。也可在 Brave、Opera、Vivaldi 等 Chromium 浏览器中使用。',
    showH: '它能告诉你什么',
    show: [
      ['哪些公司在不同网站间跟踪我？', '历史页面按公司在过去 24 小时、7 天、30 天或 90 天里跟踪你的网站数量排序。'],
      ['这个页面想加载什么？', '弹出窗口列出页面上被拦截的内容、背后的公司，以及试图给你的设备做指纹识别的脚本。'],
      ['我这个月怎么样？', '在你的设备上生成本月或本年的追踪器回顾，可以作为图片分享。'],
    ],
    communityH: '一起改进', community: '发现网站显示异常或广告漏网？[提交 issue]({issues})，用中文写就可以。',
    more: '完整功能列表、工作原理和构建方法见[英文 README](README.md)。',
  },
};
