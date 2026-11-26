/**
 * gateway mesajları (bkz. ./index.ts): sağlayıcı ve ajan hataları, devre dışı sağlayıcı nedenleri.
 * Türkçeleri önceki düz hata metinleriyle birebir aynıdır (günlük, CLI ve hata eşlemesi bunlara bakar).
 */
export const GATEWAY_MESSAGES = {
  // Düz metni (eski çağrı, sağlayıcının kendi hata metni) çevrilebilir hataya sarar.
  "gw.text": { tr: "{text}", en: "{text}", it: "{text}" },
  // Liste birleştirme: iç içe mesajlar dil korunarak birleşsin diye.
  "gw.join.pipe": { tr: "{a} | {b}", en: "{a} | {b}", it: "{a} | {b}" },
  "gw.join.semi": { tr: "{a}; {b}", en: "{a}; {b}", it: "{a}; {b}" },
  "gw.failure": { tr: "{provider}: {error}", en: "{provider}: {error}", it: "{provider}: {error}" },
  "gw.allFailed": { tr: "Tüm sağlayıcılar başarısız: {list}", en: "All providers failed: {list}", it: "Tutti i fornitori hanno fallito: {list}" },
  "gw.noProvider": {
    tr: '"{capability}" ({quality}, {tier}) için uygun sağlayıcı yok',
    en: 'No suitable provider for "{capability}" ({quality}, {tier})',
    it: 'Nessun fornitore adatto per "{capability}" ({quality}, {tier})',
  },
  "gw.budget": {
    tr: "Bölüm {episode} bütçe tavanını aşacak; onay gerekli",
    en: "Episode {episode} would exceed its budget cap; approval needed",
    it: "L'episodio {episode} supererebbe il tetto di budget; serve l'approvazione",
  },
  "gw.budget.failed": {
    tr: "Bölüm {episode} bütçe tavanını aşacak; onay gerekli (başarısız: {list})",
    en: "Episode {episode} would exceed its budget cap; approval needed (failed: {list})",
    it: "L'episodio {episode} supererebbe il tetto di budget; serve l'approvazione (non riusciti: {list})",
  },
  "gw.noFiles": { tr: "Sağlayıcı dosya döndürmedi", en: "Provider returned no files", it: "Il fornitore non ha restituito file" },
  "gw.http": { tr: "HTTP {status} {url}: {body}", en: "HTTP {status} {url}: {body}", it: "HTTP {status} {url}: {body}" },
  "gw.timeout.request": { tr: "İstek zaman aşımı ({ms} ms): {url}", en: "Request timed out ({ms} ms): {url}", it: "Richiesta scaduta ({ms} ms): {url}" },
  "gw.timeout.poll": { tr: "Zaman aşımı ({ms} ms)", en: "Timed out ({ms} ms)", it: "Tempo scaduto ({ms} ms)" },
  "gw.submitted": { tr: "gönderilmiş iş başarısız ({job}): {error}", en: "submitted job failed ({job}): {error}", it: "il job inviato non è riuscito ({job}): {error}" },
  "gw.fal.nsfw": {
    tr: "fal güvenlik filtresi {n} görseli işaretledi (siyah görsel)",
    en: "fal safety filter flagged {n} image(s) (black image)",
    it: "il filtro di sicurezza di fal ha segnalato {n} immagini (immagine nera)",
  },
  "gw.fal.failed": { tr: "fal {type}: {error}", en: "fal {type}: {error}", it: "fal {type}: {error}" },
  "gw.fal.errorType": { tr: "hata", en: "error", it: "errore" },
  "gw.fal.contentRejected": { tr: "fal içerik reddi: {body}", en: "fal content rejection: {body}", it: "contenuto rifiutato da fal: {body}" },
  "gw.noDetails": { tr: "ayrıntı yok", en: "no details", it: "nessun dettaglio" },
  "gw.noReason": { tr: "neden yok", en: "no reason", it: "nessun motivo" },
  "gw.unknown": { tr: "bilinmiyor", en: "unknown", it: "sconosciuto" },
  "gw.gemini.blocked": { tr: "Gemini engelledi: {reason}", en: "Gemini blocked: {reason}", it: "Gemini ha bloccato: {reason}" },
  "gw.gemini.noImage": { tr: "Gemini görsel döndürmedi ({reason})", en: "Gemini returned no image ({reason})", it: "Gemini non ha restituito immagini ({reason})" },
  "gw.gemini.noImageText": {
    tr: "Gemini görsel döndürmedi ({reason}): {text}",
    en: "Gemini returned no image ({reason}): {text}",
    it: "Gemini non ha restituito immagini ({reason}): {text}",
  },
  "gw.gemini.noAudio": { tr: "Gemini TTS ses döndürmedi", en: "Gemini TTS returned no audio", it: "Gemini TTS non ha restituito audio" },
  "gw.veo.error": { tr: "Veo: {error}", en: "Veo: {error}", it: "Veo: {error}" },
  "gw.veo.noVideo": { tr: "Veo video döndürmedi: {reasons}", en: "Veo returned no video: {reasons}", it: "Veo non ha restituito video: {reasons}" },
  "gw.comfy.error": { tr: "ComfyUI hata: {detail}", en: "ComfyUI error: {detail}", it: "errore di ComfyUI: {detail}" },
  "gw.eleven.missing": { tr: "ElevenLabs TTS için voiceId ve text gerekli", en: "ElevenLabs TTS requires voiceId and text", it: "ElevenLabs TTS richiede voiceId e testo" },
  "gw.stt.missing": { tr: "Konuşmadan metin için ses dosyası (source_audio) gerekli", en: "Speech to text requires an audio file (source_audio)", it: "La trascrizione del parlato richiede un file audio (source_audio)" },

  // Kurulmayan sağlayıcılar (Fiyatlar sayfası, CLI).
  "gw.skip.comfyFile": { tr: "comfy:{id} (workflow dosyası yok: {file})", en: "comfy:{id} (workflow file missing: {file})", it: "comfy:{id} (file del workflow mancante: {file})" },
  "gw.skip.comfy": { tr: "comfy:* (COMFYUI_URL veya manifest.json yok)", en: "comfy:* (no COMFYUI_URL or manifest.json)", it: "comfy:* (nessun COMFYUI_URL o manifest.json)" },
  "gw.skip.whisper": { tr: "local:whisper (YS_WHISPER veya YS_WHISPER_MODEL yok)", en: "local:whisper (no YS_WHISPER or YS_WHISPER_MODEL)", it: "local:whisper (nessun YS_WHISPER o YS_WHISPER_MODEL)" },
  "gw.skip.unverified": {
    tr: "{id} (doğrulanmadı; FAL_ENABLE_UNVERIFIED=1 ile aç)",
    en: "{id} (unverified; enable with FAL_ENABLE_UNVERIFIED=1)",
    it: "{id} (non verificato; attivalo con FAL_ENABLE_UNVERIFIED=1)",
  },
  "gw.skip.noKey": { tr: "{scope} ({key} yok)", en: "{scope} (no {key})", it: "{scope} (nessuna {key})" },
  "gw.omni.error": { tr: "Gemini Omni hatası: {error}", en: "Gemini Omni error: {error}", it: "errore di Gemini Omni: {error}" },
  "gw.omni.noVideo": { tr: "Gemini Omni video döndürmedi (durum: {status})", en: "Gemini Omni returned no video (status: {status})", it: "Gemini Omni non ha restituito video (stato: {status})" },
  "gw.omni.badUri": { tr: "Gemini Omni dosya adresi tanınmadı: {uri}", en: "Unrecognised Gemini Omni file URI: {uri}", it: "URI di file Gemini Omni non riconosciuto: {uri}" },
  "gw.omni.fileFailed": { tr: "Gemini Omni videosu işlenemedi ({name})", en: "Gemini Omni video failed to process ({name})", it: "Il video di Gemini Omni non è stato elaborato ({name})" },
  "gw.skip.omni": {
    tr: "gemini:omni-video (doğrulanmadı; GEMINI_OMNI_VIDEO=1 ile aç)",
    en: "gemini:omni-video (unverified; enable with GEMINI_OMNI_VIDEO=1)",
    it: "gemini:omni-video (non verificato; attivalo con GEMINI_OMNI_VIDEO=1)",
  },
  "gw.skip.veoShutDown": {
    tr: "gemini:veo ({model} Gemini API'de kapatıldı; yerine gemini-omni-1.1-flash öneriliyor)",
    en: "gemini:veo ({model} was shut down on the Gemini API; gemini-omni-1.1-flash is the suggested replacement)",
    it: "gemini:veo ({model} è stato dismesso nella Gemini API; gemini-omni-1.1-flash è il sostituto consigliato)",
  },
  "gw.skip.veo": {
    tr: "gemini:veo (veo-3.1-generate-preview kapandı; GEMINI_VEO_MODEL ile aç, doğrulanmadı)",
    en: "gemini:veo (veo-3.1-generate-preview was shut down; enable with GEMINI_VEO_MODEL, unverified)",
    it: "gemini:veo (veo-3.1-generate-preview è stato dismesso; attivalo con GEMINI_VEO_MODEL, non verificato)",
  },

  // Ajan (Claude) hataları.
  "agent.timeout": { tr: "{agent}: {sec} sn içinde bitmedi", en: "{agent}: did not finish within {sec} s", it: "{agent}: non ha terminato entro {sec} s" },
  "agent.noResult": { tr: "{agent}: sonuç mesajı gelmedi", en: "{agent}: no result message received", it: "{agent}: nessun messaggio di risultato ricevuto" },
  "agent.failed": { tr: "{agent}: {subtype}{detail} (maliyet ${cost})", en: "{agent}: {subtype}{detail} (cost ${cost})", it: "{agent}: {subtype}{detail} (costo ${cost})" },
  "agent.apiError": { tr: "{agent}: API hatası{status}: {result}", en: "{agent}: API error{status}: {result}", it: "{agent}: errore API{status}: {result}" },
  "agent.schema": { tr: "{agent}: şemaya uymayan çıktı: {detail}", en: "{agent}: output does not match the schema: {detail}", it: "{agent}: l'output non corrisponde allo schema: {detail}" },
  "agent.acpMissing": { tr: "{agent}: ACP ajanı \"{backend}\" tanımlı değil (Modeller sayfası)", en: "{agent}: ACP agent \"{backend}\" is not set up (Models page)", it: "{agent}: l'agente ACP \"{backend}\" non è configurato (pagina Modelli)" },
  "agent.acpNoImages": { tr: "{agent}: {backend} görsel kabul etmiyor; bu ajan için görsel alan bir model seçin", en: "{agent}: {backend} does not accept images; pick a model that does for this agent", it: "{agent}: {backend} non accetta immagini; scegli per questo agente un modello che le accetti" },
  "agent.acpStop": { tr: "{agent}: ACP turu bitmeden durdu ({reason})", en: "{agent}: the ACP turn stopped early ({reason})", it: "{agent}: il turno ACP si è fermato in anticipo ({reason})" },
  "agent.acpError": { tr: "{agent}: ACP hatası: {detail}", en: "{agent}: ACP error: {detail}", it: "{agent}: errore ACP: {detail}" },
  "agent.acpTool": { tr: "{agent}: ACP ajanı araç kullanmaya kalktı ({title}), çağrı kesildi", en: "{agent}: the ACP agent started using a tool ({title}), the call was stopped", it: "{agent}: l'agente ACP ha iniziato a usare uno strumento ({title}), la chiamata è stata interrotta" },
  "agent.acpSpawn": { tr: "{agent}: ACP ajanı başlatılamadı, komut bulunamadı: {command}", en: "{agent}: could not start the ACP agent, command not found: {command}", it: "{agent}: impossibile avviare l'agente ACP, comando non trovato: {command}" },
  "err.ledger.changed": { tr: "Maliyet defteri okuma sırasında değişti; yeniden deneyin", en: "Cost ledger changed during reading; try again", it: "Il registro dei costi è cambiato durante la lettura; riprova" },
} as const;
