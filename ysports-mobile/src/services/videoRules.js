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

/** Uzantı → Storage'ın beklediği MIME türü. Bilinmeyen uzantı listeye girmez. */
const MIME = {
  mp4: 'video/mp4', mov: 'video/quicktime', m4v: 'video/x-m4v',
  '3gp': 'video/3gpp', mkv: 'video/x-matroska', webm: 'video/webm', avi: 'video/x-msvideo',
};

/**
 * Seçilen dosyanın uzantısını GÜVENLİ biçimde çıkarır.
 *
 * NEDEN: eski kod `uri.split('.').pop()` yapıyordu. URI'de hiç nokta yoksa
 * (Android'de `content://media/external/video/media/123` gibi) bu, TÜM URI'yi
 * "uzantı" olarak döndürüyordu. Sonuç: depolama yolu
 * `videos/{uid}/171...content://media/...` oluyor, içindeki `/` yüzünden yol
 * fazladan segment kazanıyor ve storage.rules'taki `videos/{uid}/{file}`
 * kalıbı EŞLEŞMİYOR → yükleme izin hatasıyla reddediliyor.
 *
 * Sorgu dizesi de atılır (`...mp4?token=abc`).
 * Tanınmayan her şey 'mp4'e düşer — uydurma uzantı yazmaktansa varsayılan iyi.
 */
export function dosyaUzantisi(uri) {
  const yol = String(uri ?? '').split('?')[0].split('#')[0];
  const nokta = yol.lastIndexOf('.');
  const bolu  = Math.max(yol.lastIndexOf('/'), yol.lastIndexOf('\\'));
  // Nokta son bölü'den SONRA gelmeli; yoksa 'file:///a.b/video' gibi yollarda
  // klasör adındaki noktayı uzantı sanardık.
  if (nokta === -1 || nokta < bolu) return 'mp4';

  const ham = yol.slice(nokta + 1).toLowerCase();
  return /^[a-z0-9]{1,5}$/.test(ham) && MIME[ham] ? ham : 'mp4';
}

/** Uzantıya karşılık gelen MIME türü. */
export function icerikTuru(ext) {
  return MIME[ext] || MIME.mp4;
}
