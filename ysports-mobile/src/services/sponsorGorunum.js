/**
 * SPONSOR GÖRÜNÜMÜ — sponsora giden her sporcu verisi BURADAN geçer.
 *
 * Kurallar (değiştirilmeden önce hukukla konuşulmalı):
 *  - 18 yaş altı sporcu sponsora ancak veli onayıyla görünür.
 *  - Sağlık/izleme verisi (uyku, ağrı, nabız) ve kilo sponsora GİTMEZ.
 *  - Yetenek/gelecek tahmini yok (KVKK m.8.2).
 *
 * Sponsor Aracılık Sözleşmesi m.8.2: sponsora yalnız ad, spor dalı, il,
 * yaş grubu ve içerik (video, fotoğraf, sporcunun notu) gider. HAM ÖLÇÜM
 * VERİSİ, kulüp, iletişim ve doğum tarihi GİTMEZ (21 Ara 2026 kararı).
 *
 * Yöntem İZİN LİSTESİ: yalnız burada adı geçen alanlar geçer. Yeni bir alan
 * eklenince sponsora kendiliğinden sızmaz.
 */

/** Sporcu kaydı sponsor listesinde görünebilir mi? */
export function sponsoraGorunurMu(s) {
  if (!s || s.visibility !== 'public') return false;
  if (s.isMinor === false) return true;
  // Yaşı bilinmeyen kayıt çocuk sayılır: veli onayı yoksa görünmez.
  return s.consentStatus === 'approved';
}

/** Sponsora açılan kaydın alanları (sponsorKartlari/{uid}); görünmemesi gereken sporcuda null. 18 yaş altına kart açılmaz. */
export function sponsorKarti(s) {
  if (!sponsoraGorunurMu(s) || s.isMinor !== false) return null;
  const p = sponsorProfili('', s);
  if (!p.ad) return null;
  return {
    // Kural kartı asıl kayıtla birebir karşılaştırır: null, '' yapılırsa kart reddedilir.
    fullName: p.ad, sporDali: s.sporDali === null ? null : p.sporDali, sehir: s.sehir === null ? null : p.sehir, fotoUrl: p.fotoUrl, sporcuNotu: p.sporcuNotu,
    sosyal: p.sosyal, sosyalDogrulama: Object.fromEntries(Object.keys(p.sosyal).map((k) => [k, true])),
    visibility: 'public', isMinor: false,
  };
}

const cocukMu = (s) => s.isMinor !== false;

/** Kart ve detay için profil — yalnız izinli alanlar. */
export function sponsorProfili(id, s) {
  const sosyal = s.sosyal || {};
  const dogru = s.sosyalDogrulama || {};
  const dogrulanmisSosyal = Object.fromEntries(
    Object.entries(sosyal).filter(([ag, k]) => k && dogru[ag] === true),
  );
  const ad = s.fullName || [s.ad, s.soyad].filter(Boolean).join(' ') || '';
  return {
    id,
    ad,
    sporDali: s.sporDali || '',
    sehir: s.sehir || '',
    fotoUrl: s.fotoUrl || null,
    yasGrubu: cocukMu(s) ? '18 yaş altı · veli onaylı' : '18 yaş ve üstü',
    cocuk: cocukMu(s),
    sporcuNotu: typeof s.sporcuNotu === 'string' ? s.sporcuNotu.slice(0, 1000) : '',
    sosyal: dogrulanmisSosyal,
    dogrulanmis: Object.keys(dogrulanmisSosyal).length > 0,
  };
}
