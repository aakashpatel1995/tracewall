# Häufige Fragen

## Ist Tracewall kostenlos? Wo ist der Haken?

Es ist kostenlos und Open Source (GPL-3.0). Es gibt keine Werbung, keine Bezahlversion, kein Programm für „akzeptable Werbung“, kein Konto und keine Datenerhebung. Du kannst jede Codezeile in diesem Repository lesen.

## Sammelt oder sendet Tracewall meine Daten?

Nein. Alles, was es aufzeichnet (was blockiert wurde, auf welcher Website, wann), bleibt in deinem Browser und wird 90 Tage aufbewahrt. Es gibt keine Server, Analysen oder Konten. Die einzige Funktion, die online geht, ist **Sponsoren in YouTube-Videos überspringen**, und die ist aus, bis du sie einschaltest; sie sendet nur die ersten 5 Zeichen eines Hashes der Video-ID, nie die ID selbst. Details in [PRIVACY.md](PRIVACY.md).

## Warum warnt Chrome, dass es „alle deine Daten auf allen Websites lesen und ändern“ kann?

Jeder Werbeblocker bekommt diese Warnung. Er braucht Zugriff auf jede Website, um Anfragen zu filtern und Werbeflächen auf den Seiten auszublenden, die du besuchst. Tracewall nutzt ihn nur dafür, auf deinem Gerät.

## Eine Website funktioniert nicht oder lädt nicht. Was tun?

Klicke auf das Tracewall-Symbol und wähle **Website ausnehmen** (oder **Seite ausnehmen** nur für diese Adresse). Die Website lädt dann ohne Blockieren neu. Die Liste kannst du in den **Einstellungen** verwalten. Wenn eine beliebte Website kaputtgeht, [melde sie bitte](https://github.com/aakashpatel1995/tracewall/issues/new/choose), damit die Regeln korrigiert werden können.

## Es wird immer noch Werbung angezeigt. Warum?

Tracewall nutzt die Community-Filterlisten EasyList und EasyPrivacy, die mit jeder Version aktualisiert werden. Manche Werbung kommt von den eigenen Servern der Website und lässt sich nicht vom Inhalt unterscheiden. Mit **Element ausblenden…** im Popup entfernst du alles, was du nicht sehen willst. Und melde uns die Website.

## Blockiert es Videowerbung auf YouTube oder Twitch?

YouTube: ja. Werbung vor und während Videos wird entfernt, und die Werbeflächen neben dem Player werden ausgeblendet. Wenn YouTube eine Werbung eingeplant hatte, hält es das Video manchmal etwa so lange zurück, wie die Werbung gedauert hätte. Statt der Werbung siehst du dann kurz ein schwarzes Bild. YouTube ändert sich oft: Wenn wieder Werbung auftaucht, nutze **Siehst du hier noch Werbung?** im Popup. Twitch: Dort ist die Werbung in den Stream eingebaut und lässt sich nicht entfernen, aber Tracewall schaltet sie stumm und verdeckt den Player, bis der Stream weitergeht. Tracewall kann außerdem **Sponsorabschnitte** (bezahlte Einspieler der Creator) in YouTube-Videos überspringen, wenn du das einschaltest.

## Was unterscheidet Tracewall von uBlock Origin Lite?

uBlock Origin Lite ist ein ausgezeichneter, sehr effizienter Blocker, der sich nur aufs Blockieren konzentriert. Tracewall blockiert mit ähnlichen Community-Listen und ergänzt den Teil, den Blocker meist verstecken: welche Unternehmen dich verfolgt haben, von wo aus, auf welchen Websites, mit Verlauf, einem Bericht „Wer dir folgt“, Monats- und Jahresrückblicken, Fingerprinting-Warnungen und Cookie-Bannern, die für dich abgelehnt werden. Wenn du nur blockieren willst, ist uBlock Origin Lite eine sehr gute Wahl.

## Funktioniert es in anderen Browsern oder auf dem Handy?

- **Edge, Brave, Opera und Vivaldi:** Installiere es aus dem Chrome Web Store. In Edge öffnest du die Store-Seite und erlaubst Erweiterungen aus anderen Stores.
- **Firefox, auf Computern und Android:** [bei Firefox Add-ons holen](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 oder neuer; Firefox für Android 142 oder neuer.
- **Safari, iPhone und iPad:** noch nicht. Safari braucht eine eigene App, und seine Erweiterungen sehen nicht, welche Anfragen blockiert wurden, sodass der Verlauf dort nicht funktionieren würde.
- **Android:** Nutze Firefox für Android (siehe oben). Chrome auf Android unterstützt keine Erweiterungen.

## Wie bringe ich meinen Verlauf auf einen anderen Computer?

Nutze auf der Verlaufsseite **Sicherung speichern** und dann auf dem anderen Computer **Sicherung wiederherstellen**. Einstellungen sind nicht enthalten.

## Wo stelle ich eine Frage oder schlage eine Funktion vor?

In den [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). Fehler gehören in die [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
