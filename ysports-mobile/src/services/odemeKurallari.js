/**
 * Y SPORTS — ödeme çevresindeki görünürlük, itiraz ve paylaşım kuralları (SAF fonksiyonlar).
 * Paylar: ajanKurallari.js (PAY_ORANLARI); vergi ve defter: muhasebe.js.
 */

/**
 * Karar 2026-12-18: 18 yaş altı kart sponsora YALNIZCA veli SMS onayıyla görünür.
 * 18 altının parası SPORCU adına açılmış hesaba yatar (sporcu sözleşmesi m.2.8).
 */
export function sponsorGorebilirMi({ yas, veliOnayli }) {
  if (!Number.isInteger(yas) || yas < 0) return false;
  return yas >= 18 || veliOnayli === true;
}

/** İtiraz bu kadar gün çözülmezse admin'e yükselir (sistem kendisi karar vermez). */
export const ITIRAZ_YUKSELTME_GUN = 14;
export function itirazYukseltilsinMi({ itirazMs, cozuldu, simdiMs }) {
  return !cozuldu && simdiMs >= itirazMs + ITIRAZ_YUKSELTME_GUN * 24 * 60 * 60 * 1000;
}

/** Aynı ödeme + aynı hata için admin'e yalnızca BİR uyarı gider. */
export function uyariGonderilsinMi(gonderilenler, odemeNo, hata) {
  const anahtar = odemeNo + '|' + hata;
  if (gonderilenler.has(anahtar)) return false;
  gonderilenler.add(anahtar);
  return true;
}

/** Sosyal medya hesabı yalnızca sahipliği doğrulandıysa (bio kodu) sponsora gösterilir. */
export function gosterilecekHesaplar(hesaplar = []) {
  return hesaplar.filter((h) => h && h.dogrulandi === true && typeof h.kullanici === 'string' && h.kullanici.trim());
}

/**
 * Kart paylaşım metni. Bağlantı YOK: ysports.app başkasına kayıtlı görünüyor.
 * Kendi alan adımız ve sporcu sayfası yayına girince bağlantı buraya eklenir.
 */
export function kartMesaji(ad) {
  return `${String(ad || '').trim() || 'Sporcu'} — Y SPORTS sporcu kartı`;
}
