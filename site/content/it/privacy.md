# Informativa sulla privacy di Tracewall

Ultimo aggiornamento: 27 dicembre 2026

Tracewall non raccoglie, trasmette, vende né condivide alcun dato. Non ha server, né statistiche, né account. Tutto ciò che salva resta nel tuo browser, sul tuo dispositivo.

Questa informativa vale per Tracewall in ogni browser in cui funziona, compresi Chrome e Firefox (su computer e Android). Dove c'è scritto Chrome, Firefox funziona allo stesso modo.

## Cosa viene salvato sul tuo dispositivo

- **Cronologia dei blocchi.** Per ogni richiesta bloccata: l'ora, il sito su cui ti trovavi e il dominio bloccato. Gli URL completi non vengono salvati. La cronologia viene conservata per 90 giorni e puoi eliminarla in qualsiasi momento con **Cancella la cronologia** nella pagina della cronologia. Elimina solo ciò che conserva Tracewall; la cronologia del browser non viene mai toccata.
- **Totali.** Quante volte è stato bloccato ogni dominio e una stima dei dati risparmiati. Anche quanti video YouTube sono stati liberati dalla pubblicità, quante pause pubblicitarie di Twitch coperte e quanti siti truffa fermati: solo numeri, mai quali video, stream o siti.
- **Riepiloghi mensili.** Alla fine di ogni mese ne viene conservato un breve riepilogo per il riepilogo annuale: quante richieste sono state bloccate, a quali aziende di tracciamento e categorie appartenevano, e in quali giorni della settimana e a che ore. Non contiene siti, pagine né URL. **Cancella la cronologia** elimina anche questi.
- **Badge.** I livelli dei badge raggiunti e quando. **Cancella la cronologia** li mantiene, insieme ai contatori di YouTube, Twitch e siti truffa qui sopra, a meno che tu non selezioni **Azzera anche badge e contatori**.
- **Backup, solo se ne fai uno.** **Salva un backup** nella pagina della cronologia scrive la tua cronologia, i riepiloghi mensili, i totali e i badge in un file sul tuo computer. Tracewall non lo invia da nessuna parte; dove finisce lo decidi tu. Contiene l'elenco dei siti della tua cronologia, quindi tienilo per te. **Ripristina un backup** rilegge un file del genere; non modifica mai le tue impostazioni.
- **Le tue impostazioni.** I siti e le pagine che hai escluso dal blocco, gli elementi che hai scelto di nascondere e quali protezioni sono attive.

Le schede in incognito non vengono mai scritte nella cronologia. Puoi interrompere la registrazione della cronologia in qualsiasi momento con l'interruttore **Conserva la cronologia** nella pagina della cronologia. Rimuovendo l'estensione vengono eliminati tutti questi dati.

## Cosa esce dal tuo dispositivo

Niente, a meno che tu non attivi **Salta gli sponsor nei video di YouTube**. Altrimenti Tracewall non effettua alcuna richiesta di rete propria. Le regole dei filtri e l'elenco delle aziende di tracciamento sono inclusi nell'estensione e vengono aggiornati solo con i normali aggiornamenti dell'estensione.

La pagina di benvenuto che si apre quando installi Tracewall fa parte dell'estensione e non carica nulla da internet. Quando rimuovi Tracewall, il browser apre una pagina di saluto sul sito di Tracewall (tracewall.azee.ca) che chiede cosa non ha funzionato. Il suo indirizzo contiene solo la tua lingua, niente su di te o sulla tua navigazione. Il sito non ha statistiche né cookie; come qualsiasi sito, il suo hosting (GitHub Pages) vede il tuo indirizzo IP.

**Salta gli sponsor nei video di YouTube** è disattivato per impostazione predefinita. Quando lo attivi, Tracewall chiede al database della community [SponsorBlock](https://sponsor.ajay.app/) i segmenti sponsorizzati di ogni video di YouTube che apri. Non invia l'ID del video: invia solo i primi 5 caratteri di un hash SHA-256 dell'ID, condivisi da molti video, e individua il video giusto nella risposta sul tuo dispositivo. La richiesta non contiene cookie né referrer. Come qualsiasi sito, il server di SponsorBlock (e Cloudflare, che utilizza) vede il tuo indirizzo IP; vedi l'[informativa sulla privacy di SponsorBlock](https://gist.github.com/ajayyy/aa9f8ded2b573d4f73a3ffa0ef74f796). La risposta viene conservata per un'ora, solo in memoria. Il conteggio dei segmenti saltati resta sul tuo dispositivo.

Con **Global Privacy Control** attivo (impostazione predefinita), Chrome aggiunge il segnale `Sec-GPC: 1` alle richieste che fa già, chiedendo a ogni sito di non vendere né condividere i tuoi dati. Il segnale è uguale per tutti e non contiene informazioni su di te. Puoi disattivarlo nella pagina delle impostazioni.

Con **Rileva le impronte digitali** attivo (impostazione predefinita), Tracewall controlla le pagine alla ricerca di script che cercano di riconoscere il tuo dispositivo senza cookie. Registra il sito e l'indirizzo dello script nella cronologia sul tuo dispositivo, conservata per 90 giorni come il resto della cronologia, e non li invia mai da nessuna parte. Non cambia ciò che vede la pagina. Con **Blocca automaticamente gli script di impronta digitale** attivo (impostazione predefinita), uno script individuato che proviene da un'azienda di tracciamento nota o da un fornitore di impronte digitali viene poi bloccato su tutti i siti; l'elenco degli script bloccati resta sul tuo dispositivo.

Con **Rifiuta i banner dei cookie** attivo (impostazione predefinita), Tracewall fa clic per te su «Rifiuta tutto» nel banner di consenso ai cookie di un sito. È la stessa risposta che potresti dare tu a mano: il sito salva il tuo rifiuto come farebbe normalmente. Tracewall tiene solo una nota, finché la scheda resta aperta, che su quella pagina è stato rifiutato un banner, e un conteggio dei banner rifiutati sul tuo dispositivo. Nessuno dei due esce dal tuo dispositivo.

Con **Avvisami dei siti truffa** attivo (impostazione predefinita), Tracewall ferma le pagine di siti noti di truffe, phishing e malware prima che si carichino e mostra invece un avviso. Gli elenchi di questi siti sono inclusi nell'estensione, quindi il controllo avviene sul tuo dispositivo e niente viene cercato online. Perché l'avviso possa nominare il sito, l'indirizzo che ogni scheda sta aprendo viene tenuto nella memoria di sessione del browser, uno per scheda, sostituito dal successivo e cancellato quando la scheda o il browser si chiude. **Continua comunque** lascia passare quel sito finché non riavvii il browser. **Il sito è sicuro? Faccelo sapere** apre una segnalazione GitHub precompilata che nomina solo il sito; non viene inviato nulla se non la invii tu.

## Autorizzazioni

L'autorizzazione facoltativa **notifications** (notifiche) viene richiesta solo se attivi **Riepilogo settimanale** nella pagina delle impostazioni. Tracewall mostra allora una notifica a settimana con i tuoi numeri della settimana precedente, calcolati sul tuo dispositivo, e restituisce l'autorizzazione quando lo disattivi.

L'autorizzazione facoltativa **privacy** viene richiesta solo se attivi una delle impostazioni di privacy di Chrome nella pagina delle impostazioni (fughe di IP tramite WebRTC, cookie di terze parti, ping al clic sui link, precaricamento delle pagine). Tracewall la usa solo per modificare queste impostazioni, e restituisce il controllo a Chrome quando le disattivi o spegni Tracewall.


Tracewall ha bisogno di accedere ai siti che visiti per bloccare le richieste di pubblicità e tracker, nascondere gli spazi pubblicitari e registrare ciò che ha bloccato. Questo accesso viene usato solo per questi scopi, sul tuo dispositivo.

## Limited Use

L'uso da parte di Tracewall delle informazioni ricevute dalle API di Chrome rispetta la [Chrome Web Store User Data Policy](https://developer.chrome.com/docs/webstore/program-policies/user-data-faq), inclusi i requisiti di Limited Use. L'attività di navigazione viene usata solo per fornire le funzioni di blocco e di cronologia descritte sopra, non viene mai trasferita a nessuno (a parte il prefisso dell'hash dell'ID di un video di YouTube descritto sopra, quando attivi il salto degli sponsor), non viene mai letta da nessuna persona tranne te, e non viene mai venduta né usata per la pubblicità.

## Codice sorgente

Tracewall è open source con licenza GPL-3.0. Puoi leggere esattamente cosa fa nel repository del progetto.

## Contatti

Domande o dubbi: apri una issue nel repository del progetto.
