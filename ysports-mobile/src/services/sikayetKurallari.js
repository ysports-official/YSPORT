/** Şikâyet kuyruğunun saf kuralları. Süre sözü sözleşme m.8.5'ten: ModerasyonService bunu dışa verir. */
export const SIKAYET_INCELEME_SAAT = 48;
const SAAT = 3600000;

/** Yanlış sebep seçilmiş olsa da açıklamada çocuk, istismar ya da kendine zarar geçiyorsa şikâyet öne alınır. Yalnız sırayı değiştirir, karar vermez. */
const ACIL = /\bcocu[gk]|\bkucuk (kiz|erkek|yas)|\bkizim|\boglum|\byegenim|\bkardesim|resit (degil|olmayan)|(ilk|orta|ana)okul|\b([5-9]|1[0-7]) ?yas|\b18 yas\w* (kucuk|alti)|istismar|taciz|tecavuz|intihar|olmek isti|canina kiy|\bbebek|\bergen|kendi(ne|me|sine) zarar|oldurece[gk]|\bu ?-?(9|1[0-8])\b/;
const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' };
export const acilMi = (s) => s.sebep === 'cocuk_guvenligi' || ACIL.test(`${s.aciklama || ''} ${s.hedefBaslik || ''}`.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (c) => HARF[c]));
const sira = (s) => (acilMi(s) ? 0 : s.sebep === 'cinsel' ? 1 : 2), zaman = (s) => (s.ms > 0 ? s.ms : 0);

/** Çocuk güvenliği önce, sonra cinsel içerik, sonra en eski. Tarihi okunamayan en eski sayılır. */
export const sikayetSirala = (l) => [...l].sort((a, b) => sira(a) - sira(b) || zaman(a) - zaman(b));

export function sikayetSuresi(ms, simdi = Date.now()) {
  if (!Number.isFinite(ms)) return { gecti: true, yazi: 'Tarihi okunamıyor, hemen bak' };
  const kalan = Math.min(SIKAYET_INCELEME_SAAT, SIKAYET_INCELEME_SAAT - (simdi - ms) / SAAT);   // telefonun saati geri olabilir
  return kalan > 0 ? { gecti: false, yazi: `Karar için ${Math.ceil(kalan)} saat kaldı` } : { gecti: true, yazi: -kalan < 1 ? 'Süre yeni doldu' : `Süre ${Math.floor(-kalan)} saat önce doldu` };
}
