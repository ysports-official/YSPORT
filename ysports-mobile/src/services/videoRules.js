// Video yükleme kuralları — bağımlılıksız, bu yüzden node ile test edilebilir.
export const MAX_BYTES    = 200 * 1024 * 1024; // 200 MB
export const MIN_DURATION = 15;                // saniye

/** Sorun varsa Türkçe hata metni, yoksa null döner. */
export function validateAsset({ fileSize, durationMs }) {
  if (fileSize && fileSize > MAX_BYTES) {
    return 'Video 200 MB sınırını aşıyor. Daha kısa bir bölüm yükleyin.';
  }
  if (durationMs != null) {
    const sec = Math.round(durationMs / 1000);
    if (sec < MIN_DURATION) {
      return `Taahhüt videosu en az ${MIN_DURATION} saniye olmalı (seçilen: ${sec} sn).`;
    }
  }
  return null;
}
