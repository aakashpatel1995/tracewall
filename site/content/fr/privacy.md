# Politique de confidentialité de Tracewall

Dernière mise à jour : 27 décembre 2026

Tracewall ne collecte, ne transmet, ne vend et ne partage aucune donnée. Il n'a ni serveurs, ni statistiques d'audience, ni comptes. Tout ce qu'il enregistre reste dans votre navigateur, sur votre appareil.

Cette politique s'applique à Tracewall dans tous les navigateurs où il fonctionne, y compris Chrome et Firefox (sur ordinateur et Android). Là où il est écrit Chrome, Firefox fonctionne de la même façon.

## Ce qui est enregistré sur votre appareil

- **Historique des blocages.** Pour chaque requête bloquée : l'heure, le site sur lequel vous étiez et le domaine bloqué. Les URL complètes ne sont pas enregistrées. L'historique est conservé 90 jours et vous pouvez le supprimer à tout moment avec **Effacer l'historique** sur la page de l'historique. Cela ne supprime que ce que Tracewall garde ; l'historique de votre navigateur n'est jamais touché.
- **Totaux.** Le nombre de fois où chaque domaine a été bloqué, et une estimation des données économisées. Aussi combien de vidéos YouTube ont été débarrassées de leurs pubs, de coupures pub Twitch masquées et de sites d’arnaque arrêtés : des nombres seulement, jamais quelles vidéos, quels streams ou quels sites.
- **Résumés mensuels.** À la fin de chaque mois, un court résumé est conservé pour le récap annuel : combien de requêtes ont été bloquées, à quelles entreprises de pistage et catégories elles appartenaient, et quels jours de la semaine et à quelles heures. Il ne contient ni sites, ni pages, ni URL. **Effacer l'historique** les supprime aussi.
- **Badges.** Les niveaux de badges atteints et leur date. **Effacer l'historique** les conserve, ainsi que les compteurs YouTube, Twitch et sites frauduleux ci-dessus, sauf si vous cochez **Réinitialiser aussi les badges et compteurs**.
- **Sauvegardes, seulement si vous en faites une.** **Enregistrer une sauvegarde** sur la page de l'historique écrit votre historique, vos résumés mensuels, vos totaux et vos badges dans un fichier sur votre ordinateur. Tracewall ne l'envoie nulle part ; c'est vous qui décidez où il va. Il contient la liste des sites de votre historique, gardez-le donc pour vous. **Restaurer une sauvegarde** relit un tel fichier ; cela ne modifie jamais vos paramètres.
- **Vos paramètres.** Les sites et pages que vous avez exclus du blocage, les éléments que vous avez choisi de masquer et les protections activées.

Les onglets de navigation privée ne sont jamais enregistrés dans l'historique. Vous pouvez arrêter l'enregistrement de l'historique à tout moment avec l'interrupteur **Conserver l'historique** sur la page de l'historique. Désinstaller l'extension supprime toutes ces données.

## Ce qui quitte votre appareil

Rien, sauf si vous activez **Passer les sponsors dans les vidéos YouTube**. Sinon, Tracewall n'effectue aucune requête réseau de lui-même. Les règles de filtrage et la liste des entreprises de pistage sont fournies avec l'extension et ne sont mises à jour que par les mises à jour normales de l'extension.

La page de bienvenue qui s'ouvre à l'installation de Tracewall fait partie de l'extension et ne charge rien depuis Internet. Quand vous désinstallez Tracewall, votre navigateur ouvre une page d'au revoir sur le site de Tracewall (tracewall.azee.ca) qui vous demande ce qui n'a pas marché. Son adresse ne contient que votre langue, rien sur vous ni sur votre navigation. Le site n'a ni statistiques d'audience ni cookies ; comme pour tout site web, son hébergeur (GitHub Pages) voit votre adresse IP.

**Passer les sponsors dans les vidéos YouTube** est désactivé par défaut. Quand vous l'activez, Tracewall demande à la base de données communautaire [SponsorBlock](https://sponsor.ajay.app/) les passages sponsorisés de chaque vidéo YouTube que vous ouvrez. Il n'envoie pas l'identifiant de la vidéo : il envoie seulement les 5 premiers caractères d'un hachage SHA-256 de celui-ci, que partagent de nombreuses vidéos, et retrouve la bonne vidéo dans la réponse, sur votre appareil. La requête ne contient ni cookies ni référent. Comme pour tout site web, le serveur de SponsorBlock (et Cloudflare, qu'il utilise) voit votre adresse IP ; voir la [politique de confidentialité de SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). La réponse est conservée une heure, en mémoire uniquement. Le nombre de passages sautés reste sur votre appareil.

Quand **Global Privacy Control** est activé (par défaut), Chrome ajoute le signal `Sec-GPC: 1` aux requêtes qu'il effectue déjà, ce qui demande à chaque site de ne pas vendre ni partager vos données. Le signal est le même pour tout le monde et ne contient aucune information sur vous. Vous pouvez le désactiver sur la page des paramètres.

Quand **Repérer les empreintes** est activé (par défaut), Tracewall surveille les pages pour repérer les scripts qui tentent de reconnaître votre appareil sans cookies. Il note le site et l'adresse du script dans l'historique sur votre appareil, conservés 90 jours comme le reste de l'historique, et ne les envoie jamais nulle part. Cela ne change pas ce que voit la page. Quand **Bloquer automatiquement les scripts d’empreinte** est activé (par défaut), un script repéré qui provient d'une entreprise de pistage connue ou d'un fournisseur de prise d'empreinte est ensuite bloqué sur tous les sites ; la liste des scripts bloqués reste sur votre appareil.

Quand **Refuser les bannières de cookies** est activé (par défaut), Tracewall clique pour vous sur « Tout refuser » dans la bannière de consentement aux cookies d'un site. C'est la même réponse que vous pourriez donner vous-même : le site enregistre votre refus comme il le ferait normalement. Tracewall garde seulement une note, tant que l'onglet est ouvert, indiquant qu'une bannière a été refusée sur cette page, ainsi qu'un compteur des bannières refusées sur votre appareil. Ni l'un ni l'autre ne quitte votre appareil.

Quand **M'avertir des sites d'arnaque** est activé (par défaut), Tracewall arrête les pages de sites connus d'arnaque, d'hameçonnage et de logiciels malveillants avant leur chargement et affiche un avertissement à la place. Les listes de ces sites sont fournies avec l'extension : la vérification se fait sur votre appareil et rien n'est recherché en ligne. Pour que l'avertissement puisse nommer le site, l'adresse que chaque onglet ouvre est gardée dans la mémoire de session du navigateur, une par onglet, remplacée par la suivante et effacée à la fermeture de l'onglet ou du navigateur. **Continuer quand même** laisse passer ce site jusqu'au redémarrage du navigateur. **Ce site est sûr ? Dites-le-nous** ouvre un ticket GitHub prérempli qui ne nomme que le site ; rien n'est envoyé tant que vous ne le soumettez pas vous-même.

## Autorisations

L'autorisation facultative **notifications** n'est demandée que si vous activez **Résumé hebdomadaire** sur la page des paramètres. Tracewall affiche alors une notification par semaine avec vos propres chiffres de la semaine précédente, calculés sur votre appareil, et rend l'autorisation quand vous le désactivez.

L'autorisation facultative **privacy** (confidentialité) n'est demandée que si vous activez l'un des paramètres de confidentialité de Chrome sur la page des paramètres (fuites d'IP via WebRTC, cookies tiers, pings lors des clics sur des liens, préchargement des pages). Tracewall s'en sert uniquement pour modifier ces paramètres, et rend la main à Chrome quand vous les désactivez ou désactivez Tracewall.


Tracewall a besoin d'accéder aux sites que vous visitez pour bloquer les requêtes publicitaires et de pistage, masquer les emplacements publicitaires et enregistrer ce qu'il a bloqué. Cet accès ne sert qu'à cela, sur votre appareil.

## Limited Use

L'utilisation par Tracewall des informations reçues des API de Chrome respecte la [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), y compris les exigences de Limited Use. L'activité de navigation sert uniquement à fournir les fonctions de blocage et d'historique décrites ci-dessus, n'est jamais transmise à qui que ce soit (hormis le préfixe du hachage de l'identifiant d'une vidéo YouTube décrit ci-dessus, quand vous activez le saut des sponsors), n'est jamais lue par un humain autre que vous, et n'est jamais vendue ni utilisée à des fins publicitaires.

## Code source

Tracewall est open source, sous licence GPL-3.0. Vous pouvez lire exactement ce qu'il fait dans le dépôt du projet.

## Contact

Questions ou inquiétudes : ouvrez une issue dans le dépôt du projet.
