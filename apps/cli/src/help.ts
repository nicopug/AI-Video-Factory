import type { MessageLocale } from "@ys/core";

/** CLI yardım metni, dile göre (YS_LOCALE). Türkçesi önceki yardımla birebir aynıdır. */
export const HELP: Record<MessageLocale, string> = {
  tr: `AI Video Factory CLI

Kullanım: pnpm ys <komut> [seçenekler]

Komutlar:
  providers                         Etkin ve atlanan sağlayıcıları listeler
  doctor [--json] [--check-local]    Yerel araçları ve ayarları inceler; üretim yapmaz
  plan   --cap <yetenek>            Para harcamadan router sıralamasını gösterir
  image  --prompt "..." [--ref yol]...
  video  --image yol --prompt "..." [--last yol] [--duration 5]
  tts    --text "..." [--voice id] [--lang tr]
  sfx    --prompt "..." [--duration 3]
  music  --prompt "..." [--duration 60]
  cost   [--episode id]             Maliyet defteri özeti
  version                           Çalışan sürüm
  styles                            Hazır stil paketleri
  styles samples [paket...]         Yeni bölüm formunun stil önizlemeleri: bölümlerden alınır, eksikler çizilir
                                    (Claude + kapı, paket başına ~$0.2–0.3; tamamlanmış paket atlanır)
  library [--backfill]              Kütüphanedeki karakterler; --backfill eski bölümlerden kimlik yazar (ücretsiz)
  bank [list]                       Karakter bankası (bölümlerde ve bankada çizilen onaylı karakterler)
  bank add --name "..." --desc "..." --pack <paket> [--line ...] [--role "sunucu"] [--reference "..."]
                                    Konudan bağımsız karakter çizer ve kapıdan geçirir (Claude, ~$0.15–0.35)
  bank mascot <kimlik> --series "Seri" [--remove]   Serinin maskotu: serinin her bölümüne kendiliğinden girer

  episode new --topic "..." [--lang tr] [--minutes 3] [--tier economy] [--budget 10]
              [--clips 0.2] [--style "..."] [--voice id] [--vertical]
  episode new --footage a.mp4 --footage b.jpg [--sec 30] [--topic "kısa bilgi"] [--overlay "yazı"]...
              [--no-narration] [--no-transcribe] [--no-qa: kadraj denetimi kapalı] [--voice id] [--lang tr]
                                    Kendi videonla resimlerinden dikey Short (15–180 sn): AI kurgu, anlatım,
                                    konuşma dökümü (ElevenLabs Scribe), altyazı, ekran yazıları, müzik, efekt
  episode new --youtube <adres> [--count 6] [--min 20] [--max 60] [--lang tr] [--no-transcribe]
                                    YouTube videosunu indirir (yt-dlp), sahne sahne analiz eder; kesilecek yerler ve
                                    Short adayları (episode run <id> ile çalışır; model: Stüdyo → Modeller, ACP de olur)
  episode new --film --topic "brif" [--sec 30] [--vertical] [--color "#ff4f1f"]... [--asset logo.png]... [--narration]
              [--voice id] [--lang tr] [--no-qa: kare denetimi kapalı]
                                    Hareketli grafik filmi (10–180 sn): insan figürü ve çizim yok; kinetik yazı, veri,
                                    diyagram, kart montajı, parçacık alanı, 3D nesne; vuruşa oturan müzik ve efekt
                                    (yönetmen ajanı tek çağrı; anlatım yalnız --narration ile, TTS ücretli)
  episode shorts <id> --candidates c1,c2 [--review: kurguyu Stüdyo'da düzenleyip onayla] [--no-music]
                                    Analizin adaylarından dikey Short bölümleri (incelemesizse hemen üretilir)
  episode run <id> [--until <aşama>] [--from <aşama>] [--only <aşama>]
              aşamalar: style story script voice shots keyframes clips timeline render
  episode show <id>
  episode rewrite-script <id>       kaynaklarla yalnız senaryoyu yeniden yaz (Claude kullanımı)
  episode approve <id> script|concept|preview
  episode select <id> <varlık>=<sıra>      örn. c1=2 (konsept adayı seç)
  episode preview <id>              seçilen referanslarla deneme kareleri
  episode audit <id>                mevcut videoyu ücretsiz denetle (yeniden render yok)
    episode audit-voice <id>          mevcut konuşma kayıtlarını müzikten bağımsız denetle
  episode compare-style <id>        mevcut videoyu kaydedilmiş referansla karşılaştır
              new için: [--motion animated|mixed|still|vector] [--manual: onaylarda dur] [--no-qa: kare kontrolü kapalı] [--no-realism: gerçeklik denetimi kapalı] [--side-views: yürüyen karakterlere yan görünüş] [--no-reverse-views: odalara ters açı çizilmez] [--no-set-dressing: odalara set eşyası konmaz] [--no-captions: altyazı videoya gömülmez, yalnız .srt] [--line outline|flat|sketch|ink]
              [--series "Seri adı"] [--style-pack auto|custom|<paket>]  (paketler: pnpm ys styles)
              [--presenter <banka kimliği>] [--with <kimlik,kimlik>]  bankadan sunucu/karakter (vektör; bölüm onların stiline geçer)
  render-demo                       API'siz yerel Remotion testi (FFmpeg görselleri)
  lessons [--curate]                Orkestratörün ders defteri; --curate benzer kuralları birleştirir (Claude çağırır, ~$0.01)

Ortak seçenekler:
  --tier ultra|economy|standard|premium   (varsayılan: economy)
  --quality draft|standard|hero           (varsayılan: standard)
  --aspect 16:9|9:16|1:1
  --episode <id>  --budget <usd>  --no-cache  --no-local
  --provider <id>                         Sadece bu sağlayıcıyı kullan
`,
  en: `AI Video Factory CLI

Usage: pnpm ys <command> [options]

Commands:
  providers                         Lists enabled and skipped providers
  doctor [--json] [--check-local]    Inspects local tools and settings; produces nothing
  plan   --cap <capability>         Shows the router ranking without spending money
  image  --prompt "..." [--ref path]...
  video  --image path --prompt "..." [--last path] [--duration 5]
  tts    --text "..." [--voice id] [--lang en]
  sfx    --prompt "..." [--duration 3]
  music  --prompt "..." [--duration 60]
  cost   [--episode id]             Cost ledger summary
  version                           Running version
  styles                            Ready-made style packs
  styles samples [pack...]          Style previews for the new-episode form: taken from episodes, missing ones drawn
                                    (Claude + gate, ~$0.2–0.3 per pack; complete packs are skipped)
  library [--backfill]              Characters in the library; --backfill writes identities from old episodes (free)
  bank [list]                       Character bank (approved characters drawn in episodes and in the bank)
  bank add --name "..." --desc "..." --pack <pack> [--line ...] [--role "presenter"] [--reference "..."]
                                    Draws a character independent of a topic and runs it through the gate (Claude, ~$0.15–0.35)
  bank mascot <id> --series "Series" [--remove]   Series mascot: joins every episode of the series automatically

  episode new --topic "..." [--lang en] [--minutes 3] [--tier economy] [--budget 10]
              [--clips 0.2] [--style "..."] [--voice id] [--vertical]
  episode new --footage a.mp4 --footage b.jpg [--sec 30] [--topic "short brief"] [--overlay "text"]...
              [--no-narration] [--no-transcribe] [--no-qa: framing check off] [--voice id] [--lang en]
                                    Vertical Short (15–180 s) from your own videos and images: AI edit, narration,
                                    speech transcript (ElevenLabs Scribe), captions, on-screen texts, music, effects
  episode new --youtube <url> [--count 6] [--min 20] [--max 60] [--lang en] [--no-transcribe]
                                    Downloads the YouTube video (yt-dlp) and analyses it scene by scene; what to cut and
                                    Short candidates (runs with episode run <id>; model: Studio → Models, ACP works too)
  episode new --film --topic "brief" [--sec 30] [--vertical] [--color "#ff4f1f"]... [--asset logo.png]... [--narration]
              [--voice id] [--lang en] [--no-qa: frame check off]
                                    Motion-graphics film (10–180 s): no human figures or drawings; kinetic type, data,
                                    diagrams, card montage, particle fields, 3D objects; music and effects on the beat
                                    (one director agent call; narration only with --narration, TTS is paid)
  episode shorts <id> --candidates c1,c2 [--review: edit and approve the cut in the Studio] [--no-music]
                                    Vertical Short episodes from the analysis' candidates (produced at once without review)
  episode run <id> [--until <stage>] [--from <stage>] [--only <stage>]
              stages: style story script voice shots keyframes clips timeline render
  episode show <id>
  episode rewrite-script <id>       rewrite only the script with the sources (Claude usage)
  episode approve <id> script|concept|preview
  episode select <id> <asset>=<index>      e.g. c1=2 (pick a concept candidate)
  episode preview <id>              trial frames with the chosen references
  episode audit <id>                audit the existing video for free (no new render)
    episode audit-voice <id>          audit the existing voice recordings independently of the music
  episode compare-style <id>        compare the existing video with the saved reference
              for new: [--motion animated|mixed|still|vector] [--manual: stop at approvals] [--no-qa: frame check off] [--no-realism: reality check off] [--side-views: side view for walking characters] [--no-reverse-views: no reverse angles for rooms] [--no-set-dressing: no set pieces in rooms] [--no-captions: subtitles not burned in, .srt only] [--line outline|flat|sketch|ink]
              [--series "Series name"] [--style-pack auto|custom|<pack>]  (packs: pnpm ys styles)
              [--presenter <bank id>] [--with <id,id>]  presenter/characters from the bank (vector; the episode takes their style)
  render-demo                       Local Remotion test without APIs (FFmpeg visuals)
  lessons [--curate]                The orchestrator's lesson ledger; --curate merges similar rules (calls Claude, ~$0.01)

Common options:
  --tier ultra|economy|standard|premium   (default: economy)
  --quality draft|standard|hero           (default: standard)
  --aspect 16:9|9:16|1:1
  --episode <id>  --budget <usd>  --no-cache  --no-local
  --provider <id>                         Use only this provider

Language: YS_LOCALE=tr|en|it sets the language of this CLI's output (default tr); --lang sets the episode language.
`,
  it: `AI Video Factory CLI

Uso: pnpm ys <comando> [opzioni]

Comandi:
  providers                         Elenca i fornitori attivi e quelli saltati
  doctor [--json] [--check-local]    Esamina strumenti e impostazioni locali; non produce nulla
  plan   --cap <capacità>           Mostra la classifica del router senza spendere denaro
  image  --prompt "..." [--ref percorso]...
  video  --image percorso --prompt "..." [--last percorso] [--duration 5]
  tts    --text "..." [--voice id] [--lang it]
  sfx    --prompt "..." [--duration 3]
  music  --prompt "..." [--duration 60]
  cost   [--episode id]             Riepilogo del registro dei costi
  version                           Versione in esecuzione
  styles                            Pacchetti di stile già pronti
  styles samples [pacchetto...]     Anteprime di stile del modulo per nuovi episodi: prese dagli episodi, le mancanti
                                    vengono disegnate (Claude + controllo, ~$0,2–0,3 per pacchetto; quelli completi saltati)
  library [--backfill]              Personaggi della libreria; --backfill scrive le identità dai vecchi episodi (gratis)
  bank [list]                       Banca dei personaggi (personaggi approvati disegnati negli episodi e nella banca)
  bank add --name "..." --desc "..." --pack <pacchetto> [--line ...] [--role "presentatore"] [--reference "..."]
                                    Disegna un personaggio indipendente da un argomento e lo fa passare dal controllo
                                    (Claude, ~$0,15–0,35)
  bank mascot <id> --series "Serie" [--remove]   Mascotte della serie: entra da sola in ogni episodio della serie

  episode new --topic "..." [--lang it] [--minutes 3] [--tier economy] [--budget 10]
              [--clips 0.2] [--style "..."] [--voice id] [--vertical]
  episode new --footage a.mp4 --footage b.jpg [--sec 30] [--topic "breve brief"] [--overlay "testo"]...
              [--no-narration] [--no-transcribe] [--no-qa: controllo dell'inquadratura disattivato] [--voice id] [--lang it]
                                    Short verticale (15–180 s) dai tuoi video e immagini: montaggio IA, narrazione,
                                    trascrizione del parlato (ElevenLabs Scribe), sottotitoli, testi a schermo, musica, effetti
  episode new --youtube <indirizzo> [--count 6] [--min 20] [--max 60] [--lang it] [--no-transcribe]
                                    Scarica il video YouTube (yt-dlp) e lo analizza scena per scena; cosa tagliare e
                                    candidati Short (si esegue con episode run <id>; modello: Studio → Modelli, anche ACP)
  episode new --film --topic "brief" [--sec 30] [--vertical] [--color "#ff4f1f"]... [--asset logo.png]... [--narration]
              [--voice id] [--lang it] [--no-qa: controllo dei fotogrammi disattivato]
                                    Film di motion graphics (10–180 s): niente figure umane né disegni; tipografia
                                    cinetica, dati, diagrammi, montaggio di schede, campi di particelle, oggetti 3D;
                                    musica ed effetti a tempo (una chiamata all'agente regista; narrazione solo con
                                    --narration, il TTS è a pagamento)
  episode shorts <id> --candidates c1,c2 [--review: modifica e approva il montaggio nello Studio] [--no-music]
                                    Episodi Short verticali dai candidati dell'analisi (senza revisione partono subito)
  episode run <id> [--until <fase>] [--from <fase>] [--only <fase>]
              fasi: style story script voice shots keyframes clips timeline render
  episode show <id>
  episode rewrite-script <id>       riscrive solo la sceneggiatura con le fonti (uso di Claude)
  episode approve <id> script|concept|preview
  episode select <id> <risorsa>=<indice>   es. c1=2 (sceglie un candidato del concept)
  episode preview <id>              fotogrammi di prova con i riferimenti scelti
  episode audit <id>                verifica gratis il video esistente (nessun nuovo render)
    episode audit-voice <id>          verifica le registrazioni vocali esistenti indipendentemente dalla musica
  episode compare-style <id>        confronta il video esistente con il riferimento salvato
              per new: [--motion animated|mixed|still|vector] [--manual: fermati alle approvazioni] [--no-qa: controllo dei fotogrammi disattivato] [--no-realism: controllo di realismo disattivato] [--side-views: vista laterale per i personaggi che camminano] [--no-reverse-views: niente controcampi delle stanze] [--no-set-dressing: niente arredi nelle stanze] [--no-captions: sottotitoli non impressi, solo .srt] [--line outline|flat|sketch|ink]
              [--series "Nome della serie"] [--style-pack auto|custom|<pacchetto>]  (pacchetti: pnpm ys styles)
              [--presenter <id della banca>] [--with <id,id>]  presentatore/personaggi dalla banca (vettoriale; l'episodio prende il loro stile)
  render-demo                       Test locale di Remotion senza API (immagini FFmpeg)
  lessons [--curate]                Registro delle lezioni dell'orchestratore; --curate unisce le regole simili (chiama Claude, ~$0,01)

Opzioni comuni:
  --tier ultra|economy|standard|premium   (predefinito: economy)
  --quality draft|standard|hero           (predefinito: standard)
  --aspect 16:9|9:16|1:1
  --episode <id>  --budget <usd>  --no-cache  --no-local
  --provider <id>                         Usa solo questo fornitore

Lingua: YS_LOCALE=tr|en|it imposta la lingua dell'output di questa CLI (predefinita tr); --lang imposta la lingua
dell'episodio (it per un episodio narrato in italiano).
`,
};
