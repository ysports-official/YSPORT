/**
 * MUHASEBE ÇEKİRDEĞİ — SAF fonksiyonlar. Para hareketi YAPMAZ; hesaplar, kaydeder, denetler.
 *
 * Sözleşmelerdeki akış esas: sponsor bedeli DOĞRUDAN sporcuya öder, Y SPORTS yalnız kendi hizmet
 * bedelini fatura eder. Başkasının parası Y SPORTS defterine girmez.
 *
 * Tahmin etmez: pay seçeneği ya da mali müşavirin onayladığı vergi ayarı yoksa hata verir, durur.
 * Tutarlar KURUŞ, oranlar ON BİNDE (2000 = %20); hepsi tam sayı.
 */
import { PAY_SECENEKLERI, payHesapla } from './ajanKurallari.js';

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
export function odemePlani({ brutKurus, secenek, alicilar, tarih, ayar }) {
  tutar(brutKurus, 'Sponsorluk bedeli');
  if (!Object.hasOwn(PAY_SECENEKLERI, secenek ?? '')) dur('Pay oranı seçilmemiş');
  const { oran: o } = PAY_SECENEKLERI[secenek];
  for (const a of Object.keys(alicilar || {})) if (!(a in o)) dur(`Bu pay seçeneğinde alıcı yok: ${a}`);
  const pay = payHesapla(brutKurus, { kulup: !!alicilar?.kulup, temsilci: !!alicilar?.temsilci, federasyon: !!alicilar?.federasyon }, secenek);
  // Yuvarlama artığı sporcuya: platform sözleşmedeki orandan 1 kuruş fazla almaz.
  const platform = Math.floor((brutKurus * o.platform) / 100);
  pay.sporcu += pay.platform - platform; pay.platform = platform;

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
export const HESAP = Object.freeze({ banka: '102', alicilar: '120', indirilecekKdv: '191', saticilar: '320', hesaplananKdv: '391', gelir: '600', gider: '770' });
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

export const hizmetFaturasi = ({ belgeNo, tarih, matrah, kdv }) => fis(`fatura_${belgeNo}`, tarih, belgeNo, 'Hizmet bedeli faturası',
  [B(HESAP.alicilar, tutar(matrah, 'Matrah') + yuzde(matrah, oran(kdv, 'KDV'))), A(HESAP.gelir, matrah), A(HESAP.hesaplananKdv, yuzde(matrah, kdv))]);
/** Gider belgesindeki KDV tutarı aynen girilir (karma oranlı fişler için). */
export const giderBelgesi = ({ satici, belgeNo, tarih, matrah, kdvKurus }) => {
  if (!satici) dur('Satıcı zorunlu');
  if (!Number.isInteger(kdvKurus) || kdvKurus < 0 || kdvKurus > matrah) dur('Gider KDV tutarı geçersiz');
  return fis(`gider_${satici}_${belgeNo}`, tarih, belgeNo, `Gider: ${satici}`,
    [B(HESAP.gider, tutar(matrah, 'Matrah')), B(HESAP.indirilecekKdv, kdvKurus), A(HESAP.saticilar, matrah + kdvKurus)]);
};
export const tahsilat = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Sponsordan tahsilat', [B(HESAP.banka, tutar(kurus, 'Tahsilat')), A(HESAP.alicilar, kurus)]);
export const giderOdemesi = ({ bankaNo, tarih, kurus }) => fis(`banka_${bankaNo}`, tarih, bankaNo, 'Gider ödemesi', [B(HESAP.saticilar, tutar(kurus, 'Ödeme')), A(HESAP.banka, kurus)]);
export const tersKayit = (f, { belgeNo, tarih }) => {
  if (f.anahtar.startsWith('ters_')) dur('Ters kaydın tersi alınmaz');
  if (tarih < f.tarih) dur('Ters kayıt asıl kayıttan önce olamaz');
  return fis(`ters_${f.anahtar}`, tarih, belgeNo, `Ters kayıt: ${f.anahtar}`, f.satirlar.map((s) => ({ hesap: s.hesap, borc: s.alacak, alacak: s.borc })));
};

/** Aynı işlem iki kez gelirse bir kez yazılır; aynı anahtarla farklı içerik ya da kapalı ay hata verir. */
export function kaydet(defter, f, kapaliAylar = []) {
  fisDenetle(f);
  const eski = defter.find((x) => x.anahtar === f.anahtar);
  if (eski) return JSON.stringify(eski) === JSON.stringify(f) ? defter : dur(`Aynı işlem farklı içerikle geldi: ${f.anahtar}`);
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
