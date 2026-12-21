/**
 * Y SPORTS — sponsorluk ödemesi dağıtım kuralları (SAF fonksiyonlar)
 *
 * Para Y SPORTS'ta durmaz: lisanslı pazaryeri sağlayıcısı (iyzico/PayTR)
 * böler. Bu dosya yalnızca "kime ne kadar, ne zaman" sorusunu cevaplar;
 * sunucu (Cloud Functions) bu sonucu sağlayıcıya talimat olarak verir.
 *
 * Tüm tutarlar KURUŞ (tam sayı). Ondalık para hesabı yapılmaz.
 */

/** Karar 2026-12-18: sporcu %75, kulüp/federasyon/temsilci %5, platform %10 */
export const VARSAYILAN_ORANLAR = Object.freeze({
  sporcu: 75,
  kulup: 5,
  federasyon: 5,
  temsilci: 5,
  platform: 10,
});

/** Karar 2026-12-18: ödemeden 10 gün sonra dağıtılır */
export const BEKLEME_GUN = 10;

const ALICILAR = ['sporcu', 'kulup', 'federasyon', 'temsilci', 'platform'];

/**
 * @param {number} tutarKurus  sponsorun ödediği toplam (kuruş, pozitif tam sayı)
 * @param {object} alicilar    { sporcu, kulup, federasyon, temsilci } → her biri
 *                             { id, ibanOnayli: boolean } veya null (yoksa)
 * @param {object} oranlar     yüzde tam sayılar, toplam 100
 * @returns {{ok:true, paylar:{[alici]:number}} | {ok:false, hata:string}}
 */
export function odemeDagit(tutarKurus, alicilar, oranlar = VARSAYILAN_ORANLAR) {
  if (!Number.isInteger(tutarKurus) || tutarKurus <= 0) {
    return { ok: false, hata: 'Tutar pozitif tam sayı (kuruş) olmalı.' };
  }
  for (const a of ALICILAR) {
    const o = oranlar[a];
    if (!Number.isInteger(o) || o < 0) return { ok: false, hata: `Oran geçersiz: ${a}` };
  }
  const toplam = ALICILAR.reduce((s, a) => s + oranlar[a], 0);
  if (toplam !== 100) return { ok: false, hata: `Oranların toplamı 100 olmalı (şu an ${toplam}).` };

  const o = { ...oranlar };
  // Kulübü olmayan sporcu: kulüp payı sporcuya geçer.
  if (!alicilar?.kulup) { o.sporcu += o.kulup; o.kulup = 0; }

  // Payı olan her alıcının IBAN'ı onaylı olmalı — eksikse dağıtım BAŞLAMAZ.
  for (const a of ['sporcu', 'kulup', 'federasyon', 'temsilci']) {
    if (o[a] === 0) continue;
    const kim = alicilar?.[a];
    if (!kim) return { ok: false, hata: `Alıcı eksik: ${a}` };
    if (!kim.ibanOnayli) return { ok: false, hata: `IBAN onaylı değil: ${a}` };
  }

  const paylar = {};
  let dagitilan = 0;
  for (const a of ALICILAR) {
    paylar[a] = Math.floor((tutarKurus * o[a]) / 100);
    dagitilan += paylar[a];
  }
  // Yuvarlama artığı platforma: toplam her zaman ödenen tutara eşit.
  paylar.platform += tutarKurus - dagitilan;
  return { ok: true, paylar };
}

/** Ödeme tarihinden dağıtım tarihini hesaplar (ms epoch). */
export function dagitimTarihi(odemeMs) {
  return odemeMs + BEKLEME_GUN * 24 * 60 * 60 * 1000;
}

/** Bugün dağıtılabilir mi? İtiraz varsa asla. */
export function dagitilabilirMi({ odemeMs, itirazVar, iadeEdildi = false, simdiMs }) {
  if (iadeEdildi || itirazVar) return false;
  return simdiMs >= dagitimTarihi(odemeMs);
}

/**
 * Karar 2026-12-18: 18 yaş altı kart sponsora YALNIZCA veli SMS onayıyla görünür.
 * 18 altının parası veli IBAN'ına gider (alıcı kaydı veli adına açılır).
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

/** Paylaşılabilir kart linki: ysports.app/sporcu/<ad>-<kısa id> (Türkçe harf sadeleşir). */
export function kartLinki(ad, id) {
  const tr = { ç: 'c', ğ: 'g', ı: 'i', İ: 'i', ö: 'o', ş: 's', ü: 'u' };
  const slug = String(ad).replace(/[çğıİöşü]/gi, (c) => tr[c] ?? tr[c.toLowerCase()] ?? c).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `https://ysports.app/sporcu/${slug}-${String(id).slice(0, 6)}`;
}
