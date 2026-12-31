# Questions fréquentes

## Tracewall est-il gratuit ? Où est le piège ?

Il est gratuit et open source (GPL-3.0). Pas de publicité, pas de version payante, pas de programme de « publicités acceptables », pas de compte et aucune collecte de données. Vous pouvez lire chaque ligne du code dans ce dépôt.

## Tracewall collecte-t-il ou envoie-t-il mes données ?

Non. Tout ce qu'il enregistre (ce qui a été bloqué, sur quel site, quand) reste dans votre navigateur et est conservé 90 jours. Il n'y a ni serveurs, ni statistiques d'audience, ni comptes. La seule fonction qui se connecte à Internet est **Passer les sponsors dans les vidéos YouTube**, désactivée tant que vous ne l'activez pas ; elle n'envoie que les 5 premiers caractères d'un hachage de l'identifiant de la vidéo, jamais l'identifiant lui-même. Détails dans [PRIVACY.md](PRIVACY.md).

## Pourquoi Chrome avertit-il qu'il peut « lire et modifier toutes vos données sur tous les sites » ?

Tous les bloqueurs de publicité reçoivent cet avertissement. Ils ont besoin d'accéder à tous les sites pour filtrer les requêtes et masquer les emplacements publicitaires sur les pages que vous visitez. Tracewall ne s'en sert que pour cela, sur votre appareil.

## Un site est cassé ou ne se charge pas. Que faire ?

Cliquez sur l'icône de Tracewall et choisissez **Exclure ce site** (ou **Exclure cette page** pour cette seule adresse). Le site se recharge sans blocage. Vous pouvez gérer la liste dans les **Paramètres**. Si un site populaire ne fonctionne plus, [signalez-le](https://github.com/aakashpatel1995/tracewall/issues/new/choose) pour que les règles puissent être corrigées.

## Une publicité s'affiche encore. Pourquoi ?

Tracewall utilise les listes de filtres communautaires EasyList et EasyPrivacy, mises à jour à chaque version. Certaines publicités sont servies depuis les propres serveurs du site et ne peuvent pas être distinguées du contenu. Utilisez **Masquer un élément…** dans la fenêtre de l'extension pour retirer tout ce que vous ne voulez pas voir, et signalez le site.

## Bloque-t-il les publicités vidéo de YouTube ou de Twitch ?

YouTube : oui. Les publicités avant et pendant les vidéos sont supprimées, et les encarts publicitaires à côté du lecteur sont masqués. Quand YouTube avait prévu une publicité, il retient parfois la vidéo pendant à peu près sa durée : vous verrez alors un court écran noir à la place de la pub. YouTube change souvent : si des pubs reviennent, utilisez **Encore des pubs sur ce site ?** dans la fenêtre de l'extension. Twitch : ses publicités sont intégrées au flux et ne peuvent pas être supprimées, mais Tracewall les coupe et masque le lecteur jusqu'au retour du flux. Tracewall peut aussi passer les **passages sponsorisés** (placements payés lus par le créateur) dans les vidéos YouTube si vous l'activez.

## En quoi Tracewall est-il différent d'uBlock Origin Lite ?

uBlock Origin Lite est un excellent bloqueur, très efficace, entièrement consacré au blocage. Tracewall bloque avec des listes communautaires similaires et ajoute la partie que les bloqueurs cachent d'habitude : quelles entreprises vous pistaient, depuis où, sur quels sites, avec un historique, un rapport « Qui vous suit », des récaps mensuels et annuels, des alertes de prise d'empreinte et des bannières de cookies refusées pour vous. Si vous voulez seulement bloquer, uBlock Origin Lite est un excellent choix.

## Fonctionne-t-il dans d'autres navigateurs, ou sur mon téléphone ?

- **Edge, Brave, Opera et Vivaldi :** installez-le depuis le Chrome Web Store. Dans Edge, ouvrez la page du store et autorisez les extensions provenant d'autres stores.
- **Firefox, sur ordinateur et Android :** [à installer depuis Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 ou plus récent ; Firefox pour Android 142 ou plus récent.
- **Safari, iPhone et iPad :** pas encore. Safari exige une application séparée, et ses extensions ne peuvent pas voir quelles requêtes ont été bloquées, donc l'historique n'y fonctionnerait pas.
- **Android :** utilisez Firefox pour Android (ci-dessus). Chrome sur Android ne prend pas en charge les extensions.

## Comment transférer mon historique sur un autre ordinateur ?

Sur la page de l'historique, utilisez **Enregistrer une sauvegarde**, puis **Restaurer une sauvegarde** sur l'autre ordinateur. Les paramètres ne sont pas inclus.

## Où poser une question ou proposer une fonction ?

Dans les [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Les bugs vont dans les [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
