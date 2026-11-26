# AI Video Factory

[English](README.md) · [Türkçe](README-TR.md) · **Italiano**

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![Release](https://img.shields.io/github/v/release/ersinkoc/AI-Video-Factory)](https://github.com/ersinkoc/AI-Video-Factory/releases)

![AI Video Factory 0.6.0 — 64 stili, una sola fabbrica di video.](docs/assets/ai-video-factory-0.6.0-styles.png)

Trasforma un argomento in un video YouTube narrato e animato. Gli agenti Claude scrivono la storia e la sceneggiatura, pianificano le inquadrature, disegnano la grafica vettoriale e revisionano il risultato. I fornitori media forniscono voce, immagini e clip; Remotion renderizza il montaggio finale. La stessa fabbrica monta Short verticali dai tuoi filmati o da un video YouTube e crea film di motion graphics da un brief. Lo Studio web rende visibile il processo e lascia a te le approvazioni.

[Documentazione](docs/README.md) · [Per iniziare](docs/GETTING_STARTED.md) · [Guida allo Studio](docs/STUDIO.md) · [Guida alla CLI](docs/CLI.md) · [Changelog](CHANGELOG.md)

## Cosa puoi creare

- **Quattro modalità visive:** animazione vettoriale con rig, immagini fisse in movimento, un mix di immagini fisse e clip IA, oppure clip interamente generate.
- **64 pacchetti di stile:** tavolozze, regole di disegno e texture coerenti, con personaggi, presentatori e impostazioni di serie riutilizzabili.
- **Video narrati in più lingue, italiano compreso:** sottotitoli sincronizzati, sincronizzazione labiale, musica ed effetti sonori. Lo Studio è disponibile in inglese, turco e italiano.
- **Un pacchetto di pubblicazione:** video, sottotitoli `.srt`, titolo, descrizione, capitoli, tag, miniatura e uno Short verticale dagli episodi orizzontali.
- **Short dai tuoi filmati:** carica video e foto, scegli una durata (15–180 s) e l'IA monta uno Short 9:16 con narrazione o con il parlato originale, sottotitoli, testi a schermo, musica ed effetti sonori.
- **Film di motion graphics:** da un brief, i colori del marchio e un logo, un film di tipografia cinetica, grafici, diagrammi, montaggi di schede, campi di particelle e oggetti 3D montati a tempo su una colonna sonora sintetizzata; niente persone, niente disegni, narrazione facoltativa, 16:9 o 9:16.
- **Short da un video YouTube:** un tuo video lungo viene analizzato scena per scena in un registro delle scene, tagli e candidati Short ordinati; quelli che scegli diventano Short verticali.
- **Un server MCP:** crea, rivedi, approva e produci episodi da Claude Code, Claude Desktop o qualsiasi client MCP, senza aprire lo Studio ([server MCP](#server-mcp)).
- **Qualsiasi modello tramite ACP:** oltre a Claude, ogni agente può girare su un agente Agent Client Protocol come Antigravity (`agy`), con i suoi modelli Gemini, Claude o GPT-OSS, scelti per agente nella pagina Modelli. Un film di motion graphics senza narrazione i cui agenti girano tutti così non costa nulla.
- **Revisione durante tutta la produzione:** approvazioni di sceneggiatura e concept, anteprime delle inquadrature e controlli dei disegni. Prima del render ogni fotogramma viene verificato con una checklist e deve ottenere 8/10; le scene sotto la soglia vengono ripianificate e, finché una resta sotto, il render attende la tua approvazione. Ricrea le inquadrature scelte con una nota e riproduci un episodio nel browser senza renderizzarlo.
- **Produzione riprendibile e attenta ai costi:** avanzamento salvato per fase, cache delle generazioni, fornitori di riserva e stime prima delle chiamate a pagamento.

Cosa richiede ogni tipo, i passi che attraversa e cosa consegna sono in [Tipi di episodio](#tipi-di-episodio). Il budget dell'episodio pone un tetto alle API a pagamento di immagini, voce e video. L'uso degli agenti Claude è tracciato a parte e può superare quel tetto. Vedi [Funzionalità di produzione](docs/FEATURES.md) per i dettagli.

## Supporto all'italiano

- **Studio in italiano:** scegli **it** nel selettore di lingua in alto (oppure lascia che lo Studio segua la lingua del browser). Tutta l'interfaccia, i log delle attività, gli errori e le stime dei costi sono tradotti; numeri e date seguono il formato italiano.
- **Episodi narrati in italiano:** scegli *Italiano (it)* come lingua nel modulo (è la lingua predefinita quando lo Studio è in italiano) o usa `--lang it` nella CLI. Sceneggiatura, testi a schermo, pacchetto di pubblicazione e sottotitoli sono in italiano.
- **Pronuncia corretta:** prima della sintesi vocale il codice legge in italiano numeri e sigle: anni e importi ("1492", "1,5 milioni", "10 milioni di dollari"), sovrani e papi ("Enrico VIII" → "ottavo", "Elisabetta II" → "seconda"), secoli ("XIX secolo"), date ("1° gennaio"), percentuali, frazioni, orari, "a.C."/"d.C." e abbreviazioni ("ecc.", "dott.", "ad es."). Un lessico integrato dice come si pronunciano in italiano termini stranieri e sigle (C++ → "ci più più", iPhone → "aifon", IBM → "i bi emme"), anche dopo un articolo eliso ("l'iPhone", "dell'IBM"); i sottotitoli mostrano sempre la forma scritta.
- **Sincronizzazione labiale:** le vocali accentate (à, è, é, ì, ò, ù) danno la forma della bocca giusta e contano come sillabe per i gesti di enfasi.
- **Mappe e crediti:** i nomi dei paesi sulle mappe e le righe delle fonti nella descrizione sono in italiano.
- **CLI in italiano:** imposta `YS_LOCALE=it` (per esempio nel file `.env`) e aiuto, log, errori e riepiloghi della CLI sono in italiano.

## Server MCP

Per usare la fabbrica senza lo Studio, ad esempio da Claude Code o Claude Desktop, registra il server MCP del progetto (sostituisci `/percorso/AI-Video-Factory` con il percorso assoluto della tua copia):

```sh
claude mcp add ai-video-factory -e YS_LOCALE=it -- node /percorso/AI-Video-Factory/node_modules/tsx/dist/cli.mjs /percorso/AI-Video-Factory/apps/mcp/src/index.ts
```

Gli strumenti: `list_episodes`, `show_episode`, `get_script`, `get_activity`, `estimate_episode`, `create_episode`, `edit_narration`, `approve_episode`, `replan_shots`, `run_episode` (avvia la produzione in background fino alla prossima approvazione; può spendere denaro entro il budget) e `stop_run`. Gli episodi creati così si fermano a ogni approvazione; con `YS_LOCALE=it` i log e gli errori sono in italiano e i nuovi episodi sono narrati in italiano. Configurazione per Claude Desktop e dettagli nella [guida al server MCP](docs/MCP.md) (in inglese).

## Avvio rapido

Ti servono **Node.js 24+**, **pnpm 11**, **FFmpeg** e un'installazione di Claude Code con accesso effettuato oppure una `ANTHROPIC_API_KEY`. Aggiungi le chiavi dei fornitori media per i servizi di voce, immagini e video che vuoi usare. Docker è facoltativo.

```sh
git clone https://github.com/ersinkoc/AI-Video-Factory.git
cd AI-Video-Factory
pnpm install
cp .env.example .env
```

In PowerShell, usa `Copy-Item .env.example .env` per l'ultimo passo. Inserisci le tue chiavi in `.env`; i fornitori con chiave vuota restano disattivati. Poi avvia lo Studio:

```sh
pnpm studio
```

Apri **<http://localhost:3100>**, crea un episodio e controllane sceneggiatura e concept prima della produzione. Per una riproduzione fluida degli episodi nel browser, usa `pnpm studio:build` seguito da `pnpm studio:start`.

Per controllare la configurazione o provare un render locale senza chiamate API a pagamento:

```sh
pnpm ys doctor
pnpm ys render-demo
```

La demo si ferma per l'approvazione dell'anteprima; segui i [passi della demo](docs/CLI.md#local-render-demo) per completare il render.

Risorse, registro dei costi ed episodi sono salvati di default in `.data`. Lo Studio non ha login e ascolta su `127.0.0.1`; limita l'accesso di rete alle persone di cui ti fidi. Vedi [Per iniziare](docs/GETTING_STARTED.md) per la configurazione e [Accesso allo Studio](docs/STUDIO.md#start-and-access) per la rete.

## Tipi di episodio

Nello Studio, **Nuovo episodio** ha quattro schede: **Episodio da un argomento**, **Short dai tuoi filmati**, **Da YouTube** e **Film di motion graphics**. Ognuna richiede input diversi e produce qualcosa di diverso. Dopo la descrizione di ciascuna scheda trovi l'equivalente nella CLI. Quando `episode new` stampa l'ID dell'episodio, eseguilo con `pnpm ys episode run <id>` e controllalo con `pnpm ys episode show <id>`.

### Episodio da un argomento

Un video narrato e illustrato su qualsiasi argomento, 16:9 o 9:16.

**Fornisci**
- **Argomento:** l'unico campo obbligatorio.
- **Serie:** facoltativa. Scegliendo una serie esistente si copiano le impostazioni del suo ultimo episodio e i suoi personaggi vengono proposti per primi.
- **Modalità visiva:**
  - *Disegno vettoriale:* Claude disegna personaggi, luoghi e oggetti in SVG e il codice li anima. Nessuna API di immagini o video.
  - *Immagini vive + effetti:* immagini generate con movimenti di camera.
  - *Misto:* immagini fisse più una quota di clip video IA.
  - *Completamente animato:* una clip IA per ogni inquadratura.
- **Stile:**
  - **Pacchetto di stile:** *Automatico*, uno dei 64 pacchetti o *Personalizzato*.
  - **Suggerimento di stile:** testo libero facoltativo.
  - **Stile di linea:** contorno marcato, piatto senza contorno, disegnato a mano o inchiostro. Solo in modalità vettoriale.
  - **Personaggi dalla banca dei personaggi:** un presentatore e fino a cinque membri del cast. Solo in modalità vettoriale.
- **Lingua e voce:**
  - **Lingua:** turco, inglese, italiano, spagnolo, portoghese brasiliano, tedesco, francese, arabo, hindi, giapponese o indonesiano.
  - **Voce del narratore.**
- **Durata:** 1–20 minuti nel modulo, 3 di default.
- **Costo:**
  - **Livello di qualità:** economy, standard o premium.
  - **Tetto di budget:** in dollari, per le API a pagamento di immagini, voce e video.
- **Interruttori:**
  - Verticale 9:16.
  - Sottotitoli impressi.
  - Controllo dei fotogrammi.
  - Controllo di realismo, che disegna le cose reali da riferimenti online.
  - Musica di sottofondo ed effetti sonori.
  - Uno Short verticale da un episodio orizzontale.
  - Solo in modalità vettoriale:
    - vista laterale quando camminano;
    - controcampo delle stanze usate spesso;
    - arredo del set, che aggiunge mobili alle stanze vuote.

**Passi** (✋ indica dove la produzione ti aspetta)
1. Viene scelto uno stile. Gli agenti documentano la storia e scrivono la sceneggiatura.
2. ✋ **Approva la sceneggiatura.** Puoi modificare la narrazione prima di approvare.
3. Viene scelto il cast e si disegna il concept: personaggi, luoghi e oggetti. Ogni disegno passa un controllo qualità.
4. ✋ **Approva il concept.** Puoi respingere disegni o cambiare personaggi.
5. La produzione procede in ordine:
   1. narrazione e tempi delle parole;
   2. piani delle inquadrature;
   3. disegni o fotogrammi chiave;
   4. clip;
   5. timeline, musica ed effetti sonori.
6. Un controllo dei fotogrammi della bozza valuta ogni inquadratura con una checklist. Le scene sotto 8/10 vengono ripianificate, fino a tre giri.
7. ✋ **Approva l'anteprima.** Guardala nel browser senza renderizzare, oppure ricrea le inquadrature scelte con una nota.
8. Render, pacchetto di pubblicazione, Short e revisione finale.

**Ottieni**
- l'MP4;
- i sottotitoli `.srt`;
- una miniatura 1280×720;
- un pacchetto `<id>.youtube.txt` con titolo, descrizione, capitoli, tag e hashtag;
- da un episodio orizzontale, un `<id>.short.mp4` 9:16;
- un rapporto di revisione per ogni inquadratura.

**Costo**
- Agenti Claude.
- Narrazione (TTS).
- Un'API di immagini nelle modalità immagini fisse, mista e animata.
- Un'API video nelle modalità mista e animata.

La modalità vettoriale non usa API di immagini o video. Lo Studio mostra una stima prima di iniziare.

**Dalla CLI**

```sh
pnpm ys episode new --topic "Perché furono vietati i caffè ottomani" --lang it --minutes 3 --motion vector --budget 5 --manual
```

| Opzione | Valori |
| --- | --- |
| `--motion` | `vector`, `still`, `mixed` o `animated`. Senza, la modalità è `still`, oppure `mixed` quando `--clips` è sopra 0. |
| `--clips` | La quota di clip IA, 0–1. |
| `--tier` | Default `economy`. |
| `--budget` | Default 10. |
| `--lang` | Default `tr`; `it` per la narrazione in italiano. |
| `--minutes` | Default 3. |
| `--voice` | La voce del narratore. |
| `--style` | Il suggerimento di stile. |
| `--style-pack` | `auto`, `custom` o l'ID di un pacchetto. |
| `--line` | Lo stile di linea. |
| `--presenter` | Un ID della banca dei personaggi. |
| `--with` | ID della banca dei personaggi, separati da virgole. |
| `--series` | Il nome della serie. |
| `--vertical` | Crea un episodio 9:16. |
| `--no-captions`, `--no-qa`, `--no-realism`, `--no-reverse-views`, `--no-set-dressing` | Disattivano l'interruttore corrispondente. |
| `--side-views` | Attiva la vista laterale quando camminano. |
| `--manual` | Fermati a ogni approvazione. |

Senza `--manual` la CLI approva da sola sceneggiatura e concept. Il render attende comunque finché una scena è sotto la soglia del controllo dei fotogrammi.

### Short dai tuoi filmati

Uno Short verticale (1080×1920) montato dai tuoi video e dalle tue foto.

**Fornisci**
- **File:** fino a 20 video e immagini (mp4, mov, webm, mkv, m4v, jpg, jpeg, png, webp). Vengono caricati appena li scegli.
- **Brief:** facoltativo.
- **Testi a schermo:** fino a 8 righe di 60 caratteri.
- **Durata:** 15–180 secondi, 30 di default.
- **Lingua, voce e budget.**
- **Interruttori:**
  - *Narrazione IA:* se disattivata resta solo il suono originale.
  - *Trascrivi il parlato:* il parlato originale diventa sottotitoli e aiuta il montaggio.
  - Sottotitoli impressi.
  - Musica di sottofondo ed effetti sonori.

**Passi**
1. Ogni file viene analizzato: fotogrammi da ogni video e, se la trascrizione è attiva, una trascrizione con i tempi delle parole.
2. L'agente montatore guarda i fotogrammi e la trascrizione e scrive il montaggio:
   - battute da una a quattro parti, ognuna con l'intervallo della sorgente, il fuoco del ritaglio, l'inquadratura e il suono;
   - narrazione facoltativa;
   - i tuoi testi a schermo.
3. ✋ **Approva il montaggio.** Nella scheda Sceneggiatura puoi cambiare:
   - l'ordine di battute e parti, rimuovendone qualcuna;
   - i punti di entrata e uscita;
   - il fuoco del ritaglio e l'inquadratura;
   - suono, atmosfera e testi.
4. Poi:
   1. narrazione;
   2. tempi adattati alla durata obiettivo;
   3. tagli 9:16 con un controllo dell'inquadratura che ricentra i soggetti tagliati;
   4. musica ed effetti sonori.
5. ✋ **Approva l'anteprima.**
6. Render e pacchetto di pubblicazione.

**Ottieni**
- l'MP4 verticale;
- i sottotitoli `.srt`;
- una copertina presa dallo Short stesso;
- il pacchetto `<id>.youtube.txt`.

**Costo**
- Agenti Claude.
- Narrazione (TTS), solo se attiva.
- Trascrizione del parlato, solo se attiva: ElevenLabs Scribe a circa $0,40 l'ora, oppure gratis con un whisper.cpp locale (`YS_WHISPER`, `YS_WHISPER_MODEL`).

**Dalla CLI**

```sh
pnpm ys episode new --footage viaggio.mp4 --footage alba.jpg --sec 30 --overlay "La mattina più bella di sempre" --lang it --manual
```

- Ripeti `--footage` per ogni file e `--overlay` per ogni testo.
- `--topic` è il brief.
- `--no-narration`, `--no-transcribe`, `--no-captions` e `--no-qa` disattivano l'interruttore corrispondente.
- `--budget` ha default 5.

### Da YouTube

L'analisi di un video lungo di tua proprietà, che poi trasformi in Short verticali. Richiede [yt-dlp](https://github.com/yt-dlp/yt-dlp).

**Fornisci**
- **Indirizzo YouTube:** confermi di avere i diritti sul video.
- **Nota:** facoltativa.
- **Candidati:** 1–12, 6 di default.
- **Short più breve e più lungo:** 15–180 secondi, 20 e 60 di default.
- **Lingua e budget:** la lingua vale per il rapporto e i testi.
- **Interruttori:**
  - *Riconoscimento vocale:* usato solo quando il video non ha sottotitoli.
  - Sottotitoli impressi, musica di sottofondo ed effetti sonori per gli Short.

Sono accettati video fino a 90 minuti (`YS_YOUTUBE_MAX_MIN`).

**Passi**
1. Il video viene scaricato fino a 1080p e conservato in libreria, così una seconda analisi o gli Short lo riusano.
2. La trascrizione si prende dai sottotitoli del video: prima quelli scritti a mano nella lingua parlata. Il riconoscimento vocale entra in gioco solo se non ce ne sono.
3. Si trovano i tagli di scena e i silenzi, e si prendono fotogrammi da ogni scena.
4. Un agente analista percorre il video in finestre di circa sei minuti, su fogli di provini e trascrizione. Un agente curatore ordina poi i candidati Short.
5. I bordi dei candidati vengono agganciati ai confini delle parole e mantenuti entro i tuoi limiti di durata.

Non ci sono approvazioni né render: il risultato è un rapporto.

**Ottieni**

La scheda **Analisi** dell'episodio mostra:
- i candidati Short ordinati con il loro aggancio, un punteggio e i link a quei momenti su YouTube;
- un registro delle scene con energia e qualità;
- le parti da tagliare e il perché.

Scegli i candidati e premi **Crea Short dai selezionati**. Ognuno diventa un episodio "Short dai tuoi filmati":
- il parlato originale impresso come sottotitoli;
- l'aggancio come testo a schermo;
- la propria approvazione prima del render.

**Costo**
- Agenti Claude per l'analista e il curatore.
- Trascrizione del parlato, solo quando il video non ha sottotitoli.

**Dalla CLI**

```sh
pnpm ys episode new --youtube https://www.youtube.com/watch?v=<id> --count 6 --min 20 --max 60 --lang it
pnpm ys episode run <id>
pnpm ys episode shorts <id> --candidates c1,c3
```

- `episode new --youtube` accetta anche `--no-transcribe` e `--no-captions`.
- `episode shorts` accetta `--review`, per modificare ogni Short nello Studio prima della produzione, e `--no-music`.

### Film di motion graphics

Un breve film di marca o divulgativo senza persone né disegni, fatto di tipografia, dati e forme che si muovono a tempo.

**Fornisci**
- **Brief:** l'unica fonte dei numeri del film. Un numero di un grafico o di una scheda che non è nel brief porta il bollino "dati illustrativi".
- **Durata:** 10–180 secondi, 30 di default.
- **Formato:** 16:9 o 9:16.
- **Lingua e budget.**
- **Colori del marchio:** fino a sei codici esadecimali.
- **Logo e screenshot:** fino a 12 immagini.
- **Narrazione:** disattivata di default. Se attiva, scegli una voce; i sottotitoli la seguono.
- **Interruttori:** musica di sottofondo ed effetti sonori.

**Di cosa è fatto un film**
- **Tipografia cinetica:** slam, salita, parola per parola o schede di capitolo con pillole di evidenziazione.
- **Dati:**
  - barre e linee disegnate da zero;
  - contatori che salgono;
  - note che indicano un valore.
- **Diagrammi di sistema:** i connettori si disegnano e i pacchetti li percorrono.
- **Schede:** griglie di schede e montaggi a tutto schermo tagliati a tempo.
- **Campi di particelle.**
- **Semplici oggetti 3D**, che possono portare il tuo logo.
- **Ritmo:**
  - un solo tempo, 88–140 BPM, con un foglio ritmico di sezioni aggancio, crescendo, stop, picco e risoluzione;
  - transizioni a tempo;
  - una colonna sonora sintetizzata ed effetti sonori agganciati all'immagine.

**Passi**
1. Un agente regista scrive l'intero film come dati in una sola chiamata. Il suo codice non viene mai eseguito.
2. Il codice controlla il ritmo (un aggancio entro 3 secondi, nessun vuoto lungo, abbastanza tagli) e il tempo di lettura di ogni testo, e rimanda le osservazioni al regista una volta.
3. ✋ **Approva la sceneggiatura.** La scheda Sceneggiatura mostra il foglio ritmico, le scene ed eventuali osservazioni. *Rifai con una nota* chiede al regista una nuova versione.
4. I tempi si adattano alla narrazione quando c'è. Poi si creano timeline, colonna sonora ed effetti sonori.
5. Ogni scena riceve un fotogramma di anteprima e un controllo dei fotogrammi le dà un punteggio su 10. Senza narrazione, le scene sotto 8/10 tornano al regista una volta. La revisione viene mantenuta solo se i fotogrammi migliorano e il ritmo non peggiora.
6. ✋ **Approva l'anteprima.**
7. Render, pacchetto di pubblicazione e, da un film 16:9, uno Short verticale.

**Ottieni**
- l'MP4, 1920×1080 o 1080×1920;
- una copertina presa dal film;
- il pacchetto `<id>.youtube.txt`;
- i sottotitoli `.srt` con la narrazione;
- da un film 16:9, uno Short 9:16.

**Costo**
- Una chiamata al regista e il controllo dei fotogrammi: Claude, oppure gratis tramite ACP.
- Narrazione (TTS), solo se attiva.

Un film senza narrazione i cui agenti girano su un agente ACP come `agy` non costa nulla.

**Dalla CLI**

```sh
pnpm ys episode new --film --topic "Relay riduce i deploy da 40 a 12 minuti" --sec 30 --color "#2563eb" --asset logo.png --lang it
pnpm ys episode run <id>
```

- `--vertical` crea un film 9:16.
- Ripeti `--color` e `--asset` quanto serve.
- `--narration` attiva la narrazione; `--voice` sceglie la voce.
- `--no-captions` e `--no-qa` disattivano l'interruttore corrispondente.
- `--budget` ha default 5.

### Modelli

Ogni agente qui sopra può girare su Claude o su un agente ACP, scelto per agente nella pagina **Modelli** dello Studio. La [guida alla CLI](docs/CLI.md) tratta approvazioni, nuovi tentativi, esecuzioni per fase con `--until`/`--from`/`--only` e il riuso dei personaggi.

## Documentazione

| Voglio… | Guida |
| --- | --- |
| Installare, configurare o aggiornare | [Per iniziare](docs/GETTING_STARTED.md) |
| Creare e rivedere episodi nel browser | [Studio](docs/STUDIO.md) |
| Eseguire la produzione dal terminale | [CLI](docs/CLI.md) |
| Gestire la produzione da Claude Code o Claude Desktop | [Server MCP](docs/MCP.md) |
| Esplorare stili, animazione e comportamento della produzione | [Funzionalità di produzione](docs/FEATURES.md) |
| Trovare gli strumenti di modifica, fonti e revisione qualità | [Indice della documentazione](docs/README.md) |
| Lavorare sul codice o sui rilasci | [Sviluppo](docs/DEVELOPMENT.md) |

Le guide in `docs/` sono in inglese. Le decisioni di architettura e il lavoro pianificato sono nel [piano del progetto](docs/PROJE_PLANI.md) (in turco). La cronologia dei rilasci è nel [changelog](CHANGELOG.md).

## Sponsor

[**WrongStack**](https://wrongstack.com) — un agente di programmazione IA open source con memoria persistente del progetto. [Sito](https://wrongstack.com) · [GitHub](https://github.com/WrongStack/WrongStack)

## Licenza

[MIT](LICENSE) © 2026 Ersin KOÇ. Componenti di terze parti, media generati e risorse di riferimento mantengono i propri termini; vedi la [licenza di Remotion](https://github.com/remotion-dev/remotion/blob/main/LICENSE.md), i termini dei tuoi fornitori media e la licenza della fonte di ogni risorsa.
