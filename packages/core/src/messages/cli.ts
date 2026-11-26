/**
 * Komut satırı (apps/cli) çıktıları (bkz. ./index.ts). CLI YS_LOCALE ile seçilen dilde yazar (tr, en, it; yoksa Türkçe);
 * Türkçe metinler eski çıktıyla birebir aynıdır. Hizalama boşlukları şablonun parçasıdır.
 */
export const CLI_MESSAGES = {
  // ---- ortak hatalar
  "cli.err.id": { tr: "bölüm kimliği gerekli", en: "episode id required", it: "serve l'id dell'episodio" },
  "cli.err.stage": { tr: "Geçersiz aşama: {stage} ({stages})", en: "Invalid stage: {stage} ({stages})", it: "Fase non valida: {stage} ({stages})" },
  "cli.err.topic": { tr: "--topic gerekli", en: "--topic required", it: "--topic obbligatorio" },
  "cli.err.filmTopic": { tr: "--topic gerekli (filmin brifi)", en: "--topic required (the film's brief)", it: "--topic obbligatorio (il brief del film)" },
  "cli.err.clips": { tr: "--clips 0 ile 1 arasında olmalı", en: "--clips must be between 0 and 1", it: "--clips deve essere tra 0 e 1" },
  "cli.err.motion": { tr: "--motion animated|mixed|still|vector", en: "--motion animated|mixed|still|vector", it: "--motion animated|mixed|still|vector" },
  "cli.err.stylePack": { tr: "--style-pack auto|custom|{packs}", en: "--style-pack auto|custom|{packs}", it: "--style-pack auto|custom|{packs}" },
  "cli.err.positive": { tr: "{flag} pozitif bir sayı olmalı (ör. 2.5)", en: "{flag} must be a positive number (e.g. 2.5)", it: "{flag} deve essere un numero positivo (es. 2.5)" },
  "cli.err.voiceAudit": {
    tr: "Konuşma denetimi tamamlanamadı; rapordaki atlanan ve başarısız kontrolleri inceleyin.",
    en: "The voice audit did not complete; review the skipped and failed checks in the report.",
    it: "La verifica vocale non è stata completata; esamina nel rapporto i controlli saltati e non riusciti.",
  },
  "cli.err.styleComparison": {
    tr: "Stil karşılaştırması tamamlanamadı; rapor ayrıntılarına bakın.",
    en: "The style comparison did not complete; see the report details.",
    it: "Il confronto di stile non è stato completato; vedi i dettagli del rapporto.",
  },
  "cli.err.audit": {
    tr: "Video denetimi tamamlanamadı; bölümdeki denetim ayrıntılarına bakın.",
    en: "The video audit did not complete; see the audit details in the episode.",
    it: "La verifica del video non è stata completata; vedi i dettagli della verifica nell'episodio.",
  },
  "cli.err.unknownCommand": { tr: "Bilinmeyen komut: {command}\n\n{help}", en: "Unknown command: {command}\n\n{help}", it: "Comando sconosciuto: {command}\n\n{help}" },
  "cli.err.fileType": { tr: "Desteklenmeyen dosya türü: {path}", en: "Unsupported file type: {path}", it: "Tipo di file non supportato: {path}" },
  "cli.err.image": { tr: "--image gerekli", en: "--image required", it: "--image obbligatorio" },
  "cli.err.text": { tr: "--text gerekli", en: "--text required", it: "--text obbligatorio" },
  "cli.err.budgetEpisode": { tr: "--budget için --episode <id> de gerekli", en: "--budget also requires --episode <id>", it: "--budget richiede anche --episode <id>" },
  "cli.err.ledgerEpisode": { tr: "--episode gerekli (LEDGER=db)", en: "--episode required (LEDGER=db)", it: "--episode obbligatorio (LEDGER=db)" },

  // ---- kullanım satırları
  "cli.usage.episode": { tr: "Kullanım: episode new|run|show|preview|approve|select|audit|shorts", en: "Usage: episode new|run|show|preview|approve|select|audit|shorts", it: "Uso: episode new|run|show|preview|approve|select|audit|shorts" },
  "cli.usage.shorts": {
    tr: "Kullanım: episode shorts <analiz kimliği> --candidates c1,c2 [--review] [--no-music]",
    en: "Usage: episode shorts <analysis id> --candidates c1,c2 [--review] [--no-music]",
    it: "Uso: episode shorts <id dell'analisi> --candidates c1,c2 [--review] [--no-music]",
  },
  "cli.usage.approve": { tr: "Kullanım: episode approve <id> script|concept|preview", en: "Usage: episode approve <id> script|concept|preview", it: "Uso: episode approve <id> script|concept|preview" },
  "cli.usage.select": {
    tr: "Kullanım: episode select <id> <varlık>=<sıra>  (örn. c1=2)",
    en: "Usage: episode select <id> <asset>=<index>  (e.g. c1=2)",
    it: "Uso: episode select <id> <risorsa>=<indice>  (es. c1=2)",
  },
  "cli.usage.bankAdd": {
    tr: 'Kullanım: bank add --name "..." --desc "..." --pack <paket> [--line outline|flat|sketch|ink] [--role "..."]',
    en: 'Usage: bank add --name "..." --desc "..." --pack <pack> [--line outline|flat|sketch|ink] [--role "..."]',
    it: 'Uso: bank add --name "..." --desc "..." --pack <pacchetto> [--line outline|flat|sketch|ink] [--role "..."]',
  },
  "cli.usage.bankMascot": {
    tr: 'Kullanım: bank mascot <kimlik> --series "Seri" [--remove]',
    en: 'Usage: bank mascot <id> --series "Series" [--remove]',
    it: 'Uso: bank mascot <id> --series "Serie" [--remove]',
  },
  "cli.bank.unknown": { tr: "Bilinmeyen bank komutu: {sub}", en: "Unknown bank command: {sub}", it: "Comando bank sconosciuto: {sub}" },

  // ---- episode show
  "cli.show.episode": { tr: "Bölüm:   {id}", en: "Episode: {id}", it: "Episodio: {id}" },
  "cli.show.topic": {
    tr: "Konu:    {topic} ({lang}, {sec} sn, {tier}, {mode})",
    en: "Topic:   {topic} ({lang}, {sec} s, {tier}, {mode})",
    it: "Argomento: {topic} ({lang}, {sec} s, {tier}, {mode})",
  },
  "cli.show.title": { tr: "Başlık:  {title}", en: "Title:   {title}", it: "Titolo:  {title}" },
  "cli.show.stages": { tr: "Aşamalar: {stages}", en: "Stages:  {stages}", it: "Fasi:    {stages}" },
  "cli.show.waiting": {
    tr: "⏸ Onay bekleniyor: {gate}  →  pnpm ys episode approve {id} {gate}",
    en: "⏸ Awaiting approval: {gate}  →  pnpm ys episode approve {id} {gate}",
    it: "⏸ In attesa di approvazione: {gate}  →  pnpm ys episode approve {id} {gate}",
  },
  "cli.show.below": { tr: "  {min} barajını geçemeyen sahneler: {scenes}", en: "  Scenes below the {min} bar: {scenes}", it: "  Scene sotto la soglia di {min}: {scenes}" },
  "cli.show.unreviewed": { tr: "denetlenemedi", en: "not reviewed", it: "non revisionata" },
  "cli.show.worst": { tr: "en kötü {score}/10", en: "worst {score}/10", it: "peggiore {score}/10" },
  "cli.show.unreviewedFrames": { tr: ", {n} kare denetlenemedi", en: ", {n} frames not reviewed", it: ", {n} fotogrammi non revisionati" },
  "cli.show.candidates":{ tr: "  {id} {name}: {n} aday{selected}", en: "  {id} {name}: {n} candidates{selected}", it: "  {id} {name}: {n} candidati{selected}" },
  "cli.show.selected": { tr: ", seçili #{n}", en: ", selected #{n}", it: ", selezionato #{n}" },
  "cli.show.shots": {
    tr: "Çekim:   {shots} ({keyframes} keyframe, {clips} klip)",
    en: "Shots:   {shots} ({keyframes} keyframes, {clips} clips)",
    it: "Inquadrature: {shots} ({keyframes} fotogrammi chiave, {clips} clip)",
  },
  "cli.show.analysis": {
    tr: "Analiz:  {scenes} sahne, {cuts} kesim önerisi, {candidates} Short adayı",
    en: "Analysis: {scenes} scenes, {cuts} cut suggestions, {candidates} Short candidates",
    it: "Analisi: {scenes} scene, {cuts} tagli suggeriti, {candidates} candidati Short",
  },
  "cli.show.candidate": { tr: "  {id} [{score}/10] {title} ({sec} sn: {parts}){made}", en: "  {id} [{score}/10] {title} ({sec} s: {parts}){made}", it: "  {id} [{score}/10] {title} ({sec} s: {parts}){made}" },
  "cli.show.makeShort": {
    tr: "  Short üret: pnpm ys episode shorts {id} --candidates {candidate}",
    en: "  Make a Short: pnpm ys episode shorts {id} --candidates {candidate}",
    it: "  Crea uno Short: pnpm ys episode shorts {id} --candidates {candidate}",
  },
  "cli.show.film": {
    tr: "Film:    {scenes} sahne, {bpm} BPM, {sec} sn; ritim: {rhythm}",
    en: "Film:    {scenes} scenes, {bpm} BPM, {sec} s; rhythm: {rhythm}",
    it: "Film:    {scenes} scene, {bpm} BPM, {sec} s; ritmo: {rhythm}",
  },
  "cli.show.filmScene": {
    tr: "  {id} {beats} vuruş {transition}/{camera}{badge}: {scene}",
    en: "  {id} {beats} beats {transition}/{camera}{badge}: {scene}",
    it: "  {id} {beats} battiti {transition}/{camera}{badge}: {scene}",
  },
  "cli.show.illustrative": { tr: " [temsili veri]", en: " [illustrative data]", it: " [dati illustrativi]" },
  "cli.show.agentCost": { tr: "Ajan maliyeti: ${cost}", en: "Agent cost: ${cost}", it: "Costo degli agenti: ${cost}" },
  "cli.show.video": { tr: "Video:   {path}", en: "Video:   {path}", it: "Video:   {path}" },
  "cli.voiceAudit": { tr: "Konuşma denetimi: {status}, {n} bulgu", en: "Voice audit: {status}, {n} findings", it: "Verifica vocale: {status}, {n} osservazioni" },

  // ---- kütüphane, banka, stiller
  "cli.library.backfill": { tr: "{n} karaktere kimlik yazıldı", en: "Identity written for {n} characters", it: "Identità scritta per {n} personaggi" },
  "cli.library.custom": { tr: "özel", en: "custom", it: "personalizzato" },
  "cli.library.episodes": { tr: "{n} bölüm", en: "{n} episodes", it: "{n} episodi" },
  "cli.bank.tag": { tr: "banka", en: "bank", it: "banca" },
  "cli.bank.mascotTag": { tr: "maskot: {series}", en: "mascot: {series}", it: "mascotte: {series}" },
  "cli.bank.added": { tr: "{id}  {name} bankaya eklendi", en: "{id}  {name} added to the bank", it: "{id}  {name} aggiunto alla banca" },
  "cli.bank.unmascot": { tr: "maskotluktan çıkarıldı", en: "removed as mascot", it: "rimosso come mascotte" },
  "cli.bank.mascot": { tr: "seri maskotu yapıldı", en: "made series mascot", it: "reso mascotte della serie" },
  "cli.samples.character": { tr: "karakter", en: "character", it: "personaggio" },
  "cli.samples.background": { tr: "mekân", en: "place", it: "luogo" },
  "cli.samples.drawn": { tr: "çizildi", en: "drawn", it: "disegnato" },
  "cli.samples.episodes": { tr: "bölümlerden", en: "from episodes", it: "dagli episodi" },
  "cli.samples.none": { tr: "örnek yok", en: "no sample", it: "nessun esempio" },

  // ---- sağlayıcılar, maliyet, plan, dersler
  "cli.providers.enabled": { tr: "Etkin sağlayıcılar:", en: "Enabled providers:", it: "Fornitori attivi:" },
  "cli.providers.free": { tr: "ücretsiz", en: "free", it: "gratuito" },
  "cli.providers.skipped": { tr: "\nAtlananlar:", en: "\nSkipped:", it: "\nSaltati:" },
  "cli.cost.row": { tr: "{calls} çağrı  {hits} önbellek  {usd}", en: "{calls} calls  {hits} cached  {usd}", it: "{calls} chiamate  {hits} in cache  {usd}" },
  "cli.cost.total": { tr: "TOPLAM", en: "TOTAL", it: "TOTALE" },
  "cli.plan.none": { tr: "Uygun sağlayıcı yok.", en: "No suitable provider.", it: "Nessun fornitore adatto." },
  "cli.plan.row": { tr: "{n}. {id} ~{usd} skor={score}", en: "{n}. {id} ~{usd} score={score}", it: "{n}. {id} ~{usd} punteggio={score}" },
  "cli.lessons.curated": { tr: "{target}: {before} → {after} kural", en: "{target}: {before} → {after} rules", it: "{target}: {before} → {after} regole" },
} as const;
