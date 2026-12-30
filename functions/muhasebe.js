/**
 * MUHASEBE ÇEKİRDEĞİ — SAF fonksiyonlar. Para hareketi YAPMAZ; hesaplar, kaydeder, denetler.
 *
 * Sözleşmelerdeki akış esas: sponsor bedeli DOĞRUDAN sporcuya öder, Y SPORTS yalnız kendi hizmet
 * bedelini fatura eder. Başkasının parası Y SPORTS defterine girmez.
 *
 * Tahmin etmez: mali müşavirin onayladığı vergi ayarı yoksa hata verir, durur.
 * Tutarlar KURUŞ, oranlar ON BİNDE (2000 = %20); hepsi tam sayı.
 */
import { PAY_ORANLARI, payHesapla } from './ajanKurallari.js';

const EN_COK = 1e11; // 1 milyar TL; üstünde tam sayı güvenliği için dur
const dur = (m) => { throw new Error(m); };
const tutar = (n, ad) => (Number.isInteger(n) && n > 0 && n <= EN_COK ? n : dur(`${ad}: pozitif tam sayı kuruş olmalı`));
const oran = (n, ad) => (Number.isInteger(n) && n >= 0 && n <= 10000 ? n : dur(`${ad}: oran 0-10000 (on binde) olmalı`));
const gun = (t, ad = 'tarih') => (/^\d{4}-\d{2}-\d{2}$/.test(t) && !Number.isNaN(Date.parse(t)) && new Date(t).toISOString().slice(0, 10) === t ? t : dur(`${ad}: YYYY-AA-GG olmalı`));
const yuzde = (t, bp) => Math.floor((t * bp + 5000) / 10000); // yarım kuruş yukarı

/** ayar: { onaylayan, baslangic, bitis?, turler: { [tur]: { belge, kdv, stopaj } } } */
export function vergiTuru(ayar, tur, tarih) {
  if (!ayar?.onaylayan) dur('Vergi ayarını mali müşavir onaylamamış');
  gun(tarih);
  if (tarih < gun(ayar.baslangic, 'baslangic') || (ayar.bitis && tarih > gun(ayar.bitis, 'bitis'))) dur(`Vergi ayarı ${tarih} için geçerli değil`);
  const v = Object.hasOwn(ayar.turler || {}, tur) ? ayar.turler[tur] : dur(`Vergi türü tanımsız: ${tur}`);
  if (!v.belge) dur(`Belge türü tanımsız: ${tur}`);
  return { belge: v.belge, kdv: oran(v.kdv, 'KDV'), stopaj: oran(v.stopaj, 'stopaj') };
}

/**
 * Bir sponsorluk anlaşmasında kime hangi belgeyle ne kadar ödeneceği.
 * alicilar: { sporcu: {tur}, platform: {tur}, kulup?: {tur}, ... }
 */
export function odemePlani({ brutKurus, alicilar, tarih, ayar }) {
  tutar(brutKurus, 'Sponsorluk bedeli');
  for (const a of Object.keys(alicilar || {})) if (!Object.hasOwn(PAY_ORANLARI, a)) dur(`Pay almayan alıcı: ${a}`);
  const pay = payHesapla(brutKurus, { kulup: !!alicilar?.kulup, temsilci: !!alicilar?.temsilci });

  const kalemler = Object.entries(pay).filter(([, b]) => b > 0).map(([alici, brut]) => {
    const v = vergiTuru(ayar, alicilar?.[alici]?.tur ?? dur(`Alıcı ya da vergi türü eksik: ${alici}`), tarih);
    const kdv = yuzde(brut, v.kdv), stopaj = yuzde(brut, v.stopaj);
    return { alici, belge: v.belge, brut, kdv, stopaj, net: brut + kdv - stopaj };
  });
  const top = (k) => kalemler.reduce((t, x) => t + x[k], 0);
  if (top('brut') !== brutKurus) dur('Pay toplamı bedele eşit değil');
  return { kalemler, brut: brutKurus, kdv: top('kdv'), stopaj: top('stopaj'), net: top('net'), sponsorMaliyeti: brutKurus + top('kdv') };
}

/* ─── DEFTER ─── Yalnız Y SPORTS'un kendi parası. Satır silinmez, değişmez; hata ters kayıtla düzelir. */
export const HESAP = Object.freeze({ banka: '102', alicilar: '120', indirilecekKdv: '191', saticilar: '320', ortak: '331', vergi: '360', hesaplananKdv: '391', gelir: '600', gider: '770' });
const B = (hesap, borc) => ({ hesap, borc, alacak: 0 });
const A = (hesap, alacak) => ({ hesap, borc: 0, alacak });

function fis(anahtar, tarih, belgeNo, aciklama, satirlar) {
  if (!anahtar || !belgeNo) dur('İşlem anahtarı ve belge numarası zorunlu');
  return { anahtar, tarih: gun(tarih), belgeNo, aciklama, satirlar: satirlar.filter((s) => s.borc || s.alacak) };
}
function fisDenetle(f) {
  const gecerli = Object.values(HESAP);
  let b = 0, a = 0;
  for (const s of f.satirlar) {
    if (!gecerli.includes(s.hesap)) dur(`Hesap tanımsız: ${s.hesap}`);
    for (const n of [s.borc, s.alacak]) if (!Number.isInteger(n) || n < 0) dur('Satır tutarı geçersiz');
    b += s.borc; a += s.alacak;
  }
  if (!b || b !== a) dur(`Borç ve alacak eşit değil: ${f.anahtar}`);
}

// KDV, belgede yazan TUTAR olarak girilir; oran varsayılmaz (karma oranlı fişler de doğru işlenir).
const kdvTutari = (k, matrah) => (Number.isInteger(k) && k >= 0 && k <= matrah ? k : dur('KDV tutarı geçersiz'));
export const hizmetFaturasi = ({ belgeNo, tarih, matrah, kdvKurus, alici = '' }) => fis(`fatura_${belgeNo}`, tarih, belgeNo, `Fatura: ${alici || 'sponsor'}`,
  [B(HESAP.alicilar, tutar(matrah, 'Matrah') + kdvTutari(kdvKurus, matrah)), A(HESAP.gelir, matrah), A(HESAP.hesaplananKdv, kdvKurus)]);
export const giderBelgesi = ({ satici, belgeNo, tarih, matrah, kdvKurus }) => {
  if (!satici) dur('Satıcı zorunlu');
  return fis(`gider_${satici.toLocaleLowerCase('tr')}_${belgeNo}`, tarih, belgeNo, `Gider: ${satici}`,
    [B(HESAP.gider, tutar(matrah, 'Matrah')), B(HESAP.indirilecekKdv, kdvTutari(kdvKurus, matrah)), A(HESAP.saticilar, matrah + kdvKurus)]);
};
export const tahsilat = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Sponsordan tahsilat', [B(HESAP.banka, tutar(kurus, 'Tahsilat')), A(HESAP.alicilar, kurus)]);
export const giderOdemesi = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Gider ödemesi', [B(HESAP.saticilar, tutar(kurus, 'Ödeme')), A(HESAP.banka, kurus)]);
/** Banka kendi kestiği masraf: ayrı faturası yoktur, dekont belgedir. */
export const bankaMasrafi = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Banka masrafı', [B(HESAP.gider, tutar(kurus, 'Masraf')), A(HESAP.banka, kurus)]);
/** Gider SAYILMAZ: ödenen vergi, tahakkuk etmiş borcu kapatır. */
export const vergiOdemesi = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Vergi veya SGK ödemesi', [B(HESAP.vergi, tutar(kurus, 'Ödeme')), A(HESAP.banka, kurus)]);
/** Gelir ya da gider SAYILMAZ: ortağın koyduğu/çektiği para. */
export const ortakHareketi = ({ bankaNo, tarih, kurus, giris }) => fis(`banka_${bankaNo}`, tarih, bankaNo, giris ? 'Ortaktan gelen para' : 'Ortağa giden para',
  giris ? [B(HESAP.banka, tutar(kurus, 'Tutar')), A(HESAP.ortak, kurus)] : [B(HESAP.ortak, tutar(kurus, 'Tutar')), A(HESAP.banka, kurus)]);
export const tersKayit = (f, { belgeNo, tarih }) => {
  if (f.anahtar.startsWith('ters_')) dur('Ters kaydın tersi alınmaz');
  if (tarih < f.tarih) dur('Ters kayıt asıl kayıttan önce olamaz');
  return fis(`ters_${f.anahtar}`, tarih, belgeNo, `Ters kayıt: ${f.anahtar}`, f.satirlar.map((s) => ({ hesap: s.hesap, borc: s.alacak, alacak: s.borc })));
};

/** Ay hâlâ açıksa iptal ASIL tarihe yazılır: yoksa eski ay yanlış tutarı taşır, düzeltilmişi de eklenince iki kez sayılır. */
export const tersTarihi = (kapanislar, f, bugun) => (kapanislar.some((k) => k.durum === 'kapali' && k.ay >= f.tarih.slice(0, 7)) ? bugun : f.tarih);

// Karşılaştırma alan sırasından etkilenmesin (Firestore alanları kendi sırasıyla döndürür).
const oz = (f) => JSON.stringify([f.tarih, f.belgeNo, f.satirlar.map((s) => [s.hesap, s.borc, s.alacak])]);
export const iptalMi = (defter, f) => defter.some((x) => x.anahtar === `ters_${f.anahtar}`);
/** İptal edilmiş belge doğru tutarla yeniden girilebilsin: anahtar ~2, ~3... olur. */
export function siradaki(defter, f) {
  let y = f;
  for (let n = 2; iptalMi(defter, y); n++) y = { ...f, anahtar: `${f.anahtar}~${n}` };
  return y;
}

/** Aynı işlem iki kez gelirse bir kez yazılır; aynı anahtarla farklı içerik ya da kapalı ay hata verir. */
export function kaydet(defter, f, kapaliAylar = []) {
  fisDenetle(f);
  const eski = defter.find((x) => x.anahtar === f.anahtar);
  if (eski) return oz(eski) === oz(f) ? defter : dur(`Aynı işlem farklı içerikle geldi: ${f.anahtar}`);
  if (kapaliAylar.includes(f.tarih.slice(0, 7))) dur(`Ay kapalı: ${f.tarih.slice(0, 7)}`);
  return [...defter, f];
}

const bakiye = (defter, hesap) => defter.reduce((t, f) => t + f.satirlar.reduce((x, s) => x + (s.hesap === hesap ? s.borc - s.alacak : 0), 0), 0);

/** Defterdeki banka kayıtları ile banka dökümü satır satır tutmalı. banka: [{ no, kurus }] (giriş +, çıkış −) */
export function mutabakat(defter, banka) {
  const bizde = new Map(), hatalar = [], gorulen = new Set();
  for (const f of defter) { const n = bakiye([f], HESAP.banka); if (n) bizde.set(f.belgeNo, (bizde.get(f.belgeNo) || 0) + n); }
  for (const h of banka) {
    if (gorulen.has(h.no)) { hatalar.push(`Bankada iki kez: ${h.no}`); continue; }
    gorulen.add(h.no);
    if (!bizde.has(h.no)) hatalar.push(`Defterde yok: ${h.no}`);
    else if (bizde.get(h.no) !== h.kurus) hatalar.push(`Tutar farklı: ${h.no}`);
  }
  for (const no of bizde.keys()) if (!gorulen.has(no)) hatalar.push(`Bankada yok: ${no}`);
  return hatalar;
}

/** Ay özeti. Tek hata bile varsa kapanır=false; sonuç mali müşavir onayına gider, beyan GÖNDERİLMEZ. */
export function ayOzeti(defter, ay, { banka, devredenKdv = 0 } = {}) {
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(ay)) dur('Ay YYYY-AA olmalı');
  if (!Number.isInteger(devredenKdv) || devredenKdv < 0) dur('Devreden KDV geçersiz');
  const bu = defter.filter((f) => f.tarih.startsWith(ay));
  const hatalar = [];
  for (const f of bu) { try { fisDenetle(f); } catch (e) { hatalar.push(e.message); } }
  if (new Set(defter.map((f) => f.anahtar)).size !== defter.length) hatalar.push('Defterde mükerrer kayıt var');
  if (!Array.isArray(banka)) hatalar.push('Banka dökümü yok'); else hatalar.push(...mutabakat(bu, banka));
  const gelir = 0 - bakiye(bu, HESAP.gelir), gider = bakiye(bu, HESAP.gider);
  const fark = 0 - bakiye(bu, HESAP.hesaplananKdv) - bakiye(bu, HESAP.indirilecekKdv) - devredenKdv;
  return { ay, gelir, gider, vergiOncesiSonuc: gelir - gider, odenecekKdv: Math.max(fark, 0), sonrakiAyaDevredenKdv: Math.max(0 - fark, 0), kapanir: hatalar.length === 0, hatalar };
}

/** İlk kayıttan bu yana önceki aylardan devreden KDV. Uygulamadan önceki devir bilinmez. */
export function devredenKdv(defter, ay) {
  const aylar = [...new Set(defter.map((f) => f.tarih.slice(0, 7)))].filter((a) => a < ay).sort();
  return aylar.reduce((d, a) => ayOzeti(defter, a, { banka: [], devredenKdv: d }).sonrakiAyaDevredenKdv, 0);
}

/** Kapanışta saklanan sonuç. Kapalı ayın karnesi sonradan değişirse denetçi hata verir. */
export function ayKarnesi(defter, ay) {
  const o = ayOzeti(defter, ay, { banka: [], devredenKdv: devredenKdv(defter, ay) });
  return { gelir: o.gelir, gider: o.gider, odenecekKdv: o.odenecekKdv, devredenKdv: o.sonrakiAyaDevredenKdv };
}
/** Kapalı ayın kendisi ve öncesi kilitlidir. kapanislar: [{ ay, durum }] */
export function kilitDenetle(kapanislar, tarih) {
  if (kapanislar.some((k) => k.durum === 'kapali' && k.ay >= tarih.slice(0, 7))) dur('Bu ay kapatıldı, kayıt eklenemez. Gerekirse Muhasebe ekranından ayı yeniden aç.');
}

/** "1.234,56" → 123456. Belirsiz yazım ("12.50") kabul edilmez: 12,50 mi 1250 mi bilinemez. */
export function kurusOku(metin) {
  const m = String(metin ?? '').replace(/^\s*₺|(TL|₺)\s*$/i, '').trim();
  if (!/^(\d{1,3}(\.\d{3})+|\d+)(,\d{1,2})?$/.test(m)) return null;
  const [tam, kes = ''] = m.replace(/\./g, '').split(',');
  const k = Number(tam) * 100 + Number(kes.padEnd(2, '0'));
  return k <= EN_COK ? k : null;
}
/** "28.12.2026" → "2026-12-28"; geçersizse null */
export function tarihOku(metin) {
  const m = /^(\d{1,2})([./-])(\d{1,2})\2(\d{4})$/.exec(String(metin ?? '').trim());
  if (!m) return null;
  try { return gun(`${m[4]}-${m[3].padStart(2, '0')}-${m[1].padStart(2, '0')}`); } catch { return null; }
}
