# Domande frequenti

## Tracewall è gratuito? Dov'è la fregatura?

È gratuito e open source (GPL-3.0). Niente pubblicità, niente versione a pagamento, nessun programma di «pubblicità accettabile», nessun account e nessuna raccolta di dati. Puoi leggere ogni riga del codice in questo repository.

## Tracewall raccoglie o invia i miei dati?

No. Tutto ciò che registra (cosa è stato bloccato, su quale sito, quando) resta nel tuo browser e viene conservato per 90 giorni. Non ci sono server, statistiche né account. L'unica funzione che va online è **Salta gli sponsor nei video di YouTube**, che resta disattivata finché non la attivi; invia solo i primi 5 caratteri di un hash dell'ID del video, mai l'ID stesso. Dettagli in [PRIVACY.md](PRIVACY.md).

## Perché Chrome avvisa che può «leggere e modificare tutti i tuoi dati su tutti i siti web»?

Ogni ad blocker riceve questo avviso. Ha bisogno di accedere a ogni sito per filtrare le richieste e nascondere gli spazi pubblicitari nelle pagine che visiti. Tracewall lo usa solo per questo, sul tuo dispositivo.

## Un sito non funziona o non si carica. Cosa faccio?

Fai clic sull'icona di Tracewall e scegli **Escludi questo sito** (oppure **Escludi questa pagina** solo per quell'indirizzo). Il sito si ricarica senza blocchi. Puoi gestire l'elenco nelle **Impostazioni**. Se un sito popolare non funziona, [segnalalo](https://github.com/aakashpatel1995/tracewall/issues/new/choose) così le regole possono essere corrette.

## Vedo ancora una pubblicità. Perché?

Tracewall usa gli elenchi di filtri della community EasyList ed EasyPrivacy, aggiornati a ogni versione. Alcune pubblicità arrivano dai server del sito stesso e non si possono distinguere dai contenuti. Usa **Nascondi un elemento…** nel popup per togliere tutto ciò che non vuoi vedere, e segnala il sito.

## Blocca le pubblicità nei video di YouTube o Twitch?

YouTube: sì. Le pubblicità prima e durante i video vengono rimosse e i riquadri pubblicitari accanto al player vengono nascosti. Quando YouTube aveva previsto una pubblicità, a volte trattiene il video più o meno per la sua durata: al posto della pubblicità potresti vedere una breve attesa con lo schermo nero. YouTube cambia spesso: se le pubblicità tornano, usa **Vedi ancora pubblicità su questo sito?** nel popup. Twitch: le sue pubblicità sono dentro lo stream e non si possono rimuovere, ma Tracewall le silenzia e copre il player finché lo stream non riprende. Tracewall può anche saltare i **segmenti sponsorizzati** (spazi pagati letti dal creator) nei video di YouTube, se lo attivi.

## In cosa è diverso Tracewall da uBlock Origin Lite?

uBlock Origin Lite è un ottimo blocker, molto efficiente, dedicato solo al blocco. Tracewall blocca con elenchi della community simili e aggiunge la parte che i blocker di solito nascondono: quali aziende ti tracciavano, da dove, su quali siti, con una cronologia, un report «Chi ti segue», riepiloghi mensili e annuali, avvisi sulle impronte digitali e banner dei cookie rifiutati per te. Se vuoi solo bloccare, uBlock Origin Lite è un'ottima scelta.

## Funziona in altri browser o sul telefono?

- **Edge, Brave, Opera e Vivaldi:** installalo dal Chrome Web Store. In Edge, apri la pagina dello store e consenti le estensioni da altri store.
- **Firefox, su computer e Android:** [scaricalo da Firefox Add-ons](https://addons.mozilla.org/firefox/addon/tracewall-adblocker/). Firefox 140 o successivo; Firefox per Android 142 o successivo.
- **Safari, iPhone e iPad:** non ancora. Safari richiede un'app separata, e le sue estensioni non possono vedere quali richieste sono state bloccate, quindi lì la cronologia non funzionerebbe.
- **Android:** usa Firefox per Android (sopra). Chrome su Android non supporta le estensioni.

## Come sposto la mia cronologia su un altro computer?

Nella pagina della cronologia usa **Salva un backup**, poi **Ripristina un backup** sull'altro computer. Le impostazioni non sono incluse.

## Dove faccio una domanda o propongo una funzione?

Nelle [Discussions](https://github.com/aakashpatel1995/tracewall/discussions). I bug vanno nelle [Issues](https://github.com/aakashpatel1995/tracewall/issues/new/choose).
