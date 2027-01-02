# Datenschutzerklärung von Tracewall

Zuletzt aktualisiert: 27. Dezember 2026

Tracewall erhebt, überträgt, verkauft und teilt keinerlei Daten. Es hat keine Server, keine Analysen und keine Konten. Alles, was es speichert, bleibt in deinem Browser auf deinem Gerät.

Diese Erklärung gilt für Tracewall in jedem Browser, in dem es läuft, auch in Chrome und Firefox (auf Computern und Android). Wo Chrome steht, funktioniert Firefox genauso.

## Was auf deinem Gerät gespeichert wird

- **Blockierverlauf.** Für jede blockierte Anfrage: die Uhrzeit, die Website, auf der du warst, und die blockierte Domain. Vollständige URLs werden nicht gespeichert. Der Verlauf wird 90 Tage aufbewahrt, und du kannst ihn jederzeit mit **Verlauf löschen** auf der Verlaufsseite löschen. Das löscht nur, was Tracewall speichert; den Verlauf deines Browsers berührt es nie.
- **Summen.** Wie oft jede Domain blockiert wurde, und eine Schätzung der eingesparten Datenmenge. Außerdem, bei wie vielen YouTube-Videos Werbung entfernt, wie viele Twitch-Werbepausen verdeckt und wie viele Betrugsseiten gestoppt wurden: nur Zahlen, nie welche Videos, Streams oder Seiten.
- **Monatsübersichten.** Wenn ein Monat endet, wird eine kurze Übersicht davon für den Jahresrückblick aufbewahrt: wie viele Anfragen blockiert wurden, zu welchen Tracking-Unternehmen und Kategorien sie gehörten, und an welchen Wochentagen und zu welchen Uhrzeiten. Sie enthält keine Websites, Seiten oder URLs. **Verlauf löschen** löscht auch diese.
- **Abzeichen.** Die erreichten Abzeichen-Level und wann. **Verlauf löschen** behält sie und die Zähler für YouTube, Twitch und Betrugsseiten oben, außer du setzt den Haken bei **Auch Abzeichen und Zähler zurücksetzen**.
- **Sicherungen, nur wenn du eine anlegst.** **Sicherung speichern** auf der Verlaufsseite schreibt deinen Verlauf, die Monatsübersichten, Summen und Abzeichen in eine Datei auf deinem Computer. Tracewall schickt sie nirgendwohin; wo sie landet, entscheidest du. Sie listet die Websites aus deinem Verlauf auf, also behalte sie für dich. **Sicherung wiederherstellen** liest eine solche Datei wieder ein; deine Einstellungen ändert das nie.
- **Deine Einstellungen.** Websites und Seiten, die du vom Blockieren ausgenommen hast, Elemente, die du ausblenden wolltest, und welche Schutzfunktionen eingeschaltet sind.

Inkognito-Tabs landen nie im Verlauf. Mit dem Schalter **Verlauf speichern** auf der Verlaufsseite kannst du die Aufzeichnung jederzeit stoppen. Wenn du die Erweiterung entfernst, werden all diese Daten gelöscht.

## Was dein Gerät verlässt

Nichts, es sei denn, du schaltest **Sponsoren in YouTube-Videos überspringen** ein. Ansonsten stellt Tracewall keine eigenen Netzwerkanfragen. Die Filterregeln und die Liste der Tracker-Unternehmen sind in der Erweiterung enthalten und werden nur über normale Erweiterungs-Updates aktualisiert.

Die Willkommensseite, die sich bei der Installation von Tracewall öffnet, ist Teil der Erweiterung und lädt nichts aus dem Internet. Wenn du Tracewall entfernst, öffnet dein Browser eine Abschiedsseite auf der Website von Tracewall (tracewall.azee.ca), die fragt, was schiefgelaufen ist. Ihre Adresse enthält nur deine Sprache, nichts über dich oder dein Surfen. Die Website hat keine Analysen und keine Cookies; wie bei jeder Website sieht ihr Host (GitHub Pages) deine IP-Adresse.

**Sponsoren in YouTube-Videos überspringen** ist standardmäßig aus. Wenn du es einschaltest, fragt Tracewall die Community-Datenbank von [SponsorBlock](https://sponsor.ajay.app/) nach den Sponsorabschnitten jedes YouTube-Videos, das du öffnest. Die ID des Videos wird dabei nicht gesendet: Tracewall sendet nur die ersten 5 Zeichen eines SHA-256-Hashes davon, die sich viele Videos teilen, und sucht das richtige Video auf deinem Gerät aus der Antwort heraus. Die Anfrage enthält keine Cookies und keinen Referrer. Wie bei jeder Website sieht der SponsorBlock-Server (und Cloudflare, das er nutzt) deine IP-Adresse; siehe die [Datenschutzerklärung von SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). Die Antwort wird eine Stunde lang aufbewahrt, nur im Arbeitsspeicher. Die Zahl der übersprungenen Abschnitte bleibt auf deinem Gerät.

Wenn **Global Privacy Control** eingeschaltet ist (Standard), fügt Chrome den Anfragen, die es ohnehin stellt, das Signal `Sec-GPC: 1` hinzu. Es bittet jede Website, deine Daten nicht zu verkaufen oder weiterzugeben. Das Signal ist für alle gleich und enthält keine Informationen über dich. Du kannst es auf der Einstellungsseite ausschalten.

Wenn **Fingerprinting erkennen** eingeschaltet ist (Standard), achtet Tracewall auf Seiten auf Skripte, die versuchen, dein Gerät ohne Cookies wiederzuerkennen. Es speichert die Website und die Adresse des Skripts im Verlauf auf deinem Gerät, 90 Tage lang wie der restliche Verlauf, und sendet sie nie irgendwohin. Was die Seite sieht, ändert das nicht. Wenn **Fingerprinting-Skripte automatisch blockieren** eingeschaltet ist (Standard), wird ein ertapptes Skript eines bekannten Tracking-Unternehmens oder Fingerprinting-Anbieters danach auf jeder Website blockiert; die Liste der blockierten Skripte bleibt auf deinem Gerät.

Wenn **Cookie-Banner ablehnen** eingeschaltet ist (Standard), klickt Tracewall für dich im Cookie-Banner einer Website auf „Alle ablehnen“. Das ist dieselbe Antwort, die du auch selbst geben könntest: Die Website speichert deine Ablehnung so, wie sie es normalerweise tut. Tracewall merkt sich nur, solange der Tab offen ist, dass auf dieser Seite ein Banner abgelehnt wurde, und zählt auf deinem Gerät mit, wie viele Banner abgelehnt wurden. Beides verlässt dein Gerät nicht.

Wenn **Vor Betrugsseiten warnen** eingeschaltet ist (Standard), stoppt Tracewall Seiten bekannter Betrugs-, Phishing- und Schadsoftware-Websites, bevor sie laden, und zeigt stattdessen eine Warnung. Die Listen dieser Websites sind in der Erweiterung enthalten: Die Prüfung findet auf deinem Gerät statt, nichts wird online nachgeschlagen. Damit die Warnung die Website nennen kann, hält der Browser die Adresse, die ein Tab gerade öffnet, im Sitzungsspeicher, eine pro Tab, ersetzt durch die nächste und gelöscht, wenn der Tab oder der Browser geschlossen wird. **Trotzdem öffnen** lässt diese Website bis zum Neustart des Browsers durch. **Ist diese Seite sicher? Sag es uns** öffnet ein vorausgefülltes GitHub-Issue, das nur die Website nennt; es wird nichts gesendet, solange du es nicht selbst abschickst.

## Berechtigungen

Die optionale Berechtigung **notifications** (Benachrichtigungen) wird nur angefragt, wenn du **Wochenübersicht** auf der Einstellungsseite einschaltest. Tracewall zeigt dann einmal pro Woche eine Benachrichtigung mit deinen eigenen Zahlen aus der Vorwoche, auf deinem Gerät erstellt, und gibt die Berechtigung zurück, wenn du sie ausschaltest.

Die optionale Berechtigung **privacy** (Datenschutz) wird nur angefragt, wenn du eine der Chrome-Datenschutzeinstellungen auf der Einstellungsseite einschaltest (WebRTC-IP-Lecks, Drittanbieter-Cookies, Link-Klick-Pings, Vorabladen von Seiten). Tracewall nutzt sie nur, um diese Einstellungen zu ändern, und gibt die Kontrolle an Chrome zurück, wenn du sie ausschaltest oder Tracewall abschaltest.


Tracewall braucht Zugriff auf die Websites, die du besuchst, damit es Werbe- und Tracker-Anfragen blockieren, Werbeflächen ausblenden und aufzeichnen kann, was es blockiert hat. Dieser Zugriff wird nur für diese Zwecke genutzt, auf deinem Gerät.

## Limited Use

Die Nutzung von Informationen, die Tracewall über Chrome-APIs erhält, entspricht der [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), einschließlich der Limited-Use-Anforderungen. Surfaktivitäten werden nur für die oben beschriebenen Blockier- und Verlaufsfunktionen verwendet, nie an jemanden übertragen (abgesehen vom oben beschriebenen Hash-Präfix der ID eines YouTube-Videos, wenn du das Überspringen von Sponsoren einschaltest), nie von einem Menschen außer dir gelesen und nie verkauft oder für Werbung verwendet.

## Quellcode

Tracewall ist Open Source unter der Lizenz GPL-3.0. Im Projekt-Repository kannst du genau nachlesen, was es tut.

## Kontakt

Fragen oder Bedenken: Eröffne ein Issue im Projekt-Repository.
