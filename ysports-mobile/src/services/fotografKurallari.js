/**
 * Profil fotoğrafı kuralları — saf fonksiyonlar, test edilebilir.
 *
 * Kural sayıları storage.rules ile BİREBİR aynı olmalı. Ayrışırsa kullanıcı
 * uygulamada "yükleniyor" görüp sunucudan izin hatası alır ve sebebini
 * anlamaz. Aşağıdaki test bu eşitliği doğruluyor.
 */

/** storage.rules: request.resource.size < 5 * 1024 * 1024 */
export const MAKS_BAYT = 5 * 1024 * 1024;

/**
 * storage.rules: image/(jpeg|png|webp)
 * SVG BİLEREK YOK: 'image/*' desenine SVG de girer ve SVG içine betik
 * gömülebilir; profil fotoğrafı olarak gösterildiği her yerde çalışır.
 */
export const IZINLI_UZANTILAR = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

/** Bundan küçük görsel profilde bulanık çıkar; yüklemeye değmez. */
export const MIN_KENAR = 200;

/**
 * URI'den uzantı. Sorgu dizesi ve yol ayırıcıları temizlenir.
 * VideoService'te bu çıkarım yanlış yapıldığında URI'de nokta olmayan
 * durumlarda TÜM URI uzantı sanılıyor, yola '/' girince storage kalıbı
 * eşleşmiyor ve yükleme sessizce reddediliyordu. Aynı hataya düşmemek için
 * burada da sondaki parçadan gidiyoruz.
 */
export function dosyaUzantisi(uri) {
  const uz = hamUzanti(uri);
  return uz in IZINLI_UZANTILAR ? uz : 'jpg';
}

/**
 * URI'deki uzantıyı OLDUĞU GİBİ döner (izinli olup olmadığına bakmadan).
 *
 * Ayrı durmasının sebebi gerçek bir açıktı: doğrulama `dosyaUzantisi()`
 * kullanıyordu, o da izinsiz uzantıyı sessizce 'jpg'ye çeviriyordu. Sonuç:
 * bir SVG dosyası 'jpg' sayılıyor, contentType'ı da biz 'image/jpeg' olarak
 * yazdığımız için storage.rules'taki tür beyaz listesini de geçiyordu.
 * SVG içine betik gömülebilir ve profil fotoğrafının gösterildiği her yerde
 * çalışır. Doğrulama artık ham uzantıya bakıyor.
 */
export function hamUzanti(uri) {
  const yolsuz = String(uri ?? '').split(/[?#]/)[0].split(/[\\/]/).pop() || '';
  const nokta = yolsuz.lastIndexOf('.');
  if (nokta <= 0) return '';                       // uzantı yok
  return yolsuz.slice(nokta + 1).toLowerCase();
}

export function icerikTuru(uzanti) {
  return IZINLI_UZANTILAR[String(uzanti).toLowerCase()] || 'image/jpeg';
}

/** Storage yolu. storage.rules kalıbı: profil/{uid}/{file} — tek seviye. */
export function yolOlustur(uid, uzanti) {
  return `profil/${uid}/${Date.now()}.${uzanti}`;
}

/**
 * Seçilen görseli doğrular. Sorun varsa KULLANICIYA GÖSTERİLECEK metni,
 * sorun yoksa null döner.
 */
export function dogrulaGorsel({ fileSize, uri, width, height } = {}) {
  // HAM uzantı: normalleştirilmiş olan izinsiz türü gizler (bkz. hamUzanti).
  const uz = hamUzanti(uri);
  // Uzantısı hiç olmayan URI'ler normaldir (Android content:// adresleri);
  // yalnızca AÇIKÇA izinsiz bir uzantı varsa reddediyoruz.
  if (uz && !(uz in IZINLI_UZANTILAR)) {
    return 'Yalnızca JPG, PNG veya WEBP yükleyebilirsin.';
  }
  if (typeof fileSize === 'number' && fileSize >= MAKS_BAYT) {
    const mb = (fileSize / 1024 / 1024).toFixed(1);
    return `Fotoğraf ${mb} MB. En fazla 5 MB olmalı.`;
  }
  if (typeof width === 'number' && typeof height === 'number'
      && (width < MIN_KENAR || height < MIN_KENAR)) {
    return `Fotoğraf çok küçük (${width}x${height}). En az ${MIN_KENAR}x${MIN_KENAR} olmalı.`;
  }
  return null;
}
