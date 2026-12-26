/**
 * Y SPORTS — GÜNLÜK SOSYAL MEDYA KONTROLÜ (saf fonksiyonlar)
 *
 * Sunucudaki günlük görev (functions/sosyalGunluk.js) her sporcunun bağlı
 * hesabını resmî API'den okur ve bu fonksiyonlara verir:
 *   - YouTube  : Data API v3 channels.list (snippet.description, statistics) — API anahtarı yeter
 *   - Instagram: Instagram API with Instagram Login (biography, followers_count) —
 *                sporcu hesabını OAuth ile BAĞLAMALI, hesap İşletme/İçerik Üreticisi olmalı
 *   - TikTok   : Login Kit + user.info.profile (bio_description) / user.info.stats (follower_count)
 *   - X        : ücretli API — şimdilik elle doğrulama
 * Sayfa kazıma (scraping) YAPILMAZ: platform koşullarına aykırı ve kırılgan.
 */

export const OTOMATIK_AGLAR = Object.freeze(['youtube', 'instagram', 'tiktok']);

/**
 * Biyografide doğrulama kodu var mı?
 * @returns {'dogrulandi'|'kod_yok'|'okunamadi'}
 */
export function bioKoduDurumu(bio, kod) {
  if (typeof bio !== 'string') return 'okunamadi';
  if (!/^\d{6}$/.test(String(kod))) return 'okunamadi';
  return new RegExp(`(^|\\D)${kod}(\\D|$)`).test(bio) ? 'dogrulandi' : 'kod_yok';
}

/**
 * Takipçi geçmişinde şüpheli sıçrama: bir günde %30'dan fazla ve 500'den fazla
 * artış satın alınmış takipçi işareti olabilir — puanı düşürmez, yöneticiye bayrak.
 */
export function takipciSupheliMi(dun, bugun) {
  if (![dun, bugun].every(Number.isFinite) || dun < 0 || bugun < 0) return false;
  const artis = bugun - dun;
  return artis > 500 && (dun === 0 || artis / dun > 0.3);
}

/** Son kontrolden 20 saat geçtiyse yeniden kontrol et (günlük görev saat kaymasına dayanıklı). */
export function kontrolZamaniMi(sonKontrolMs, simdiMs) {
  if (!Number.isFinite(sonKontrolMs)) return true;
  return simdiMs - sonKontrolMs >= 20 * 60 * 60 * 1000;
}

/**
 * Bir hesabın günlük kontrol sonucunu sporcu kaydına yazılacak hâle getirir.
 * Kod biyografiden SİLİNİRSE doğrulama düşer (hesap el değiştirmiş olabilir).
 */
export function gunlukSonuc({ ag, bio, takipci, oncekiTakipci, kod, simdiMs }) {
  const durum = bioKoduDurumu(bio, kod);
  return {
    ag,
    dogrulandi: durum === 'dogrulandi',
    durum,
    takipci: Number.isFinite(takipci) ? takipci : null,
    supheli: takipciSupheliMi(oncekiTakipci, takipci),
    kontrolMs: simdiMs,
  };
}
