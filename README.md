# Piattaforma agenti: supervisione delle risposte AI

Una piattaforma in cui gli operatori dell'assistenza clienti controllano, correggono e approvano le risposte preparate da un agente AI, prima che arrivino ai clienti.

**[Apri il prototipo](https://effyb8.github.io/supervisione-agente-ai/)** · **[Leggi il caso studio completo (PDF)](docs/caso-studio.pdf)**

Progetto personale di esplorazione. L'azienda (Energia Demo) e i dati sono inventati, e l'AI è simulata.

![Schermata Le mie richieste](docs/schermata-lista.png)

## Il problema

Un fornitore di energia riceve ogni giorno molte email dai clienti. Un agente AI le legge, assegna categoria e priorità, le manda all'operatore giusto e prepara una bozza di risposta.

Una risposta sbagliata dell'AI arriva dritta al cliente: una promessa che non si può mantenere, un'informazione errata, un tono fuori luogo. Controllare tutto a mano, però, toglie il vantaggio di avere l'agente.

L'obiettivo è far capire subito all'operatore il carico di lavoro, fargli approvare in fretta le risposte sicure e concentrare l'attenzione dove l'agente non è sicuro. Ogni correzione deve aiutare l'agente a migliorare.

## Il prodotto

Non è un help desk completo: è una piattaforma per lavorare con gli agenti AI, collegata ai sistemi che l'azienda usa già (casella dell'assistenza, CRM clienti).

| Ruolo | Cosa fa |
| --- | --- |
| Agente AI | Legge l'email, assegna categoria e priorità, la manda all'operatore in base alle regole, prepara una bozza con fonti e livello di sicurezza |
| **Operatore** (ruolo progettato) | Controlla le bozze e decide: approva, modifica, rifiuta, riassegna, segnala un errore |
| Amministratore | Configura l'agente, approva le correzioni da ricordare, gestisce le segnalazioni |

## Il flusso dell'operatore

1. Apre **Le mie richieste**: quattro numeri (In scadenza, Da verificare, Da approvare, Non gestite/Errori) filtrano la lista.
2. Apre una richiesta, oppure usa **Lavora in sequenza** per passare da una all'altra dopo ogni invio.
3. Nel dettaglio legge l'email e la bozza, con le fonti e il livello di sicurezza.
4. Decide in base allo stato della bozza:
   - **Pronta**: approva e invia
   - **Da verificare**: controlla la frase evidenziata, modifica o rifiuta
   - **Non gestita** o **Errore**: risponde a mano, o fa ripetere l'analisi
   - **Categoria sbagliata**: riassegna e segnala l'errore

![Dettaglio di una richiesta da verificare](docs/schermata-dettaglio.png)

## Scelte di design

- **La frase incerta è evidenziata nel testo.** L'operatore non deve rileggere tutta la bozza per capire dove sta il dubbio. Le frasi supportate hanno il numero della loro fonte, che rimanda all'elenco "Perché questa risposta".
- **La sicurezza si legge con colore, icona ed etichetta, più il motivo.** Il colore da solo non è accessibile, e il motivo dice dove guardare.
- **Si riassegna correggendo la categoria, non scegliendo un collega.** Le regole mandano la richiesta all'operatore giusto senza scavalcare il sistema, e la correzione diventa un dato per migliorare l'agente.
- **Riassegnare e segnalare vanno insieme.** Riassegnare risolve il problema adesso, segnalare lo risolve per il futuro.
- **L'approvazione in blocco vale solo per le bozze Pronte**, per non inviare risposte AI senza leggerle.
- **L'agente ricorda una correzione solo se l'operatore lo chiede**, e la regola passa dall'approvazione dell'amministratore. La domanda compare solo quando la bozza è stata modificata.
- **Le notifiche chiudono il ciclo del feedback**: l'operatore vede quando una segnalazione è risolta o una sua correzione diventa una regola.
- **Lavora in sequenza** è ispirato al Play mode di Zendesk: con molte richieste al giorno, tornare ogni volta alla lista fa perdere tempo.

## Design system

L'interfaccia usa i componenti e i token di **[Carbon Design System](https://carbondesignsystem.com)** (IBM), scelto perché è pensato per prodotti aziendali densi di dati ed è attento all'accessibilità.

Ho aggiunto una sola estensione: il tag **"Da verificare"**. Carbon non ha un tag giallo, e serviva uno stato di attenzione distinto da Pronta (verde) ed Errore (rosso). Usa il colore di avviso di Carbon, con un contrasto accessibile.

Per i bottoni ho seguito la regola di Carbon sull'ordine (secondario, poi primario) e li ho messi in basso a destra, dove finisce il percorso di lettura.

## Come ho lavorato

- Ho guardato le demo di Zendesk per capire come mostra le bozze dell'AI agli operatori.
- Ho definito ruoli, flusso, stati e casi limite, e preso le decisioni di design.
- Ho generato il codice con Claude a partire da quelle decisioni, poi l'ho rivisto e verificato schermata per schermata.

## Struttura del progetto

```
index.html          struttura della pagina
styles.css          layout ed estensioni a Carbon
script.js           dati di esempio e comportamento
vendor/carbon.css   Carbon Design System (@carbon/styles, licenza Apache 2.0)
docs/               caso studio in PDF e immagini per questo README
```

## Prossimi passi

- Annulla invio per qualche secondo dopo l'invio
- Anteprima modificabile della regola prima di "Sì, ricorda"
- Storia del cliente nel dettaglio della richiesta
- Riscrittura con l'AI accanto a Modifica ("Più breve", "Più formale")
- Riepilogo prima dell'approvazione in blocco
- Viste di supervisore e amministratore
