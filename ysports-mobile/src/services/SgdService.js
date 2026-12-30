/**
 * Y SPORTS — SGD Puanı
 *
 * İLKE (sözleşmede yazılı): "Yetenek/başarı TAHMİNİ yapılmaz, yalnızca ÖLÇÜM."
 * Bu yüzden SGD bir tahmin skoru değil, ölçümlerin YÜZDELİK ÖZETİdir:
 * "yaşıtlarının %68'i senin altında" — "profesyonel olma ihtimalin %68" DEĞİL.
 *
 * Formül (NFL RAS sisteminden uyarlandı, 3 Ağu 2026 araştırması):
 *     z = (x − μ[yaş, cinsiyet, olgunluk]) / σ        (süre testlerinde işaret ters)
 *     P = Φ(z) × 100                                   yüzdelik dilim
 *     SGD = ortalama(P)                                AĞIRLIKSIZ
 *
 * Üç sert kural:
 *  1. En az MIN_TEST ölçüm yoksa PUAN YOK — eksik veri tahminle doldurulmaz
 *  2. Normalizasyon kronolojik yaşa değil BİYOLOJİK OLGUNLUK bandına göre
 *     (geç gelişenler yoksa sistematik olarak elenir)
 *  3. Δ gelişim puanı ayrı hesaplanır — geç gelişeni koruyan tek metrik budur
 */
import { SPORTS_CATALOG, STANDART_TEST } from '../data/sportsCatalog.js';

/** Ölçümün ekranda görünen adı (mac_sayisi → Maç sayısı). */
const olcumAdi = (k) => [STANDART_TEST, ...SPORTS_CATALOG].flatMap((s) => s.alanlar).find((a) => a.key === k)?.label || k.replaceAll('_', ' ');

export const MIN_TEST = 4;

/**
 * Norm tablosu — ortalama (μ) ve standart sapma (σ).
 * KAYNAK: Alman elit gençlik verisi + EUROFIT Avrupa referans değerleri.
 * Türk gençleri için yayınlanmış tablo YOK; kendi verimizden n≥100 birikene
 * kadar bu kullanılır ve ekranda kaynak ibaresi ZORUNLU gösterilir.
 *
 * Bantlar olgunluk temelli: pre (PHV öncesi), mid (PHV civarı), post (PHV sonrası).
 */
export const NORMS = {
  // test: { cinsiyet: { olgunlukBandi: [μ, σ] } }
  dikey_sicrama: {          // cm
    e: { pre: [30, 6], mid: [38, 7], post: [45, 8] },
    k: { pre: [26, 5], mid: [31, 6], post: [34, 6] },
  },
  durarak_uzun_atlama: {    // cm
    e: { pre: [155, 22], mid: [185, 25], post: [212, 26] },
    k: { pre: [140, 20], mid: [158, 21], post: [168, 22] },
  },
  sinav_60sn: {             // adet
    e: { pre: [18, 7], mid: [25, 9], post: [31, 10] },
    k: { pre: [13, 6], mid: [17, 7], post: [19, 8] },
  },
  karin_mekik_30sn: {             // adet
    e: { pre: [18, 5], mid: [22, 5], post: [25, 5] },
    k: { pre: [16, 5], mid: [19, 5], post: [21, 5] },
  },
  otur_uzan: {              // cm
    e: { pre: [18, 7], mid: [20, 8], post: [23, 8] },
    k: { pre: [22, 7], mid: [26, 8], post: [29, 8] },
  },
  el_kavrama: {             // kg
    e: { pre: [22, 6], mid: [33, 9], post: [45, 10] },
    k: { pre: [20, 5], mid: [26, 6], post: [29, 6] },
  },
  gidis_gelis_kosu_20m: {         // seviye
    e: { pre: [5.0, 2.0], mid: [7.0, 2.3], post: [9.0, 2.5] },
    k: { pre: [3.8, 1.6], mid: [4.8, 1.8], post: [5.5, 1.9] },
  },
  // DÜŞÜK olan iyi — yon: 'dusuk'
  gidis_gelis_kosu_10x5: {        // saniye
    e: { pre: [22.0, 1.8], mid: [20.5, 1.6], post: [19.4, 1.5] },
    k: { pre: [23.2, 1.9], mid: [22.0, 1.8], post: [21.4, 1.7] },
  },
};

/** Süre/hata gibi DÜŞÜK olanın iyi olduğu testler */
export const TERS_YON = new Set(['gidis_gelis_kosu_10x5', 'flamingo_denge']);

/**
 * Biyolojik olgunluk bandı.
 * Khamis-Roche %PAH eşikleri: <%90 pre, %90-96 mid, >%96 post.
 * Erişkin boy tahmini yoksa yaşa göre kaba tahmine düşer — bu durumda
 * sonuç `tahminiOlgunluk: true` ile işaretlenir, gizlenmez.
 */
/**
 * Cinsiyeti 'e' | 'k' biçimine indirger.
 * Kayıt ekranı 'Kadın'/'Erkek' yazıyordu, SGD 'k'/'e' bekliyordu — arada
 * eşleşme olmadığı için TÜM SPORCULAR erkek normuyla ölçülüyordu.
 * Sessiz ve yanlış sonuç veren türden bir hata; burada toleranslı okuyoruz.
 */
export function cinsiyetKodu(v) {
  const s = String(v ?? '').trim().toLowerCase();
  return (s === 'k' || s.startsWith('kad') || s === 'f' || s === 'female') ? 'k' : 'e';
}

export function olgunlukBandi({ boyCm, tahminiEriskinBoyCm, yas, cinsiyet }) {
  if (boyCm > 0 && tahminiEriskinBoyCm > 0) {
    const pah = (boyCm / tahminiEriskinBoyCm) * 100;
    if (pah < 90) return { bant: 'pre', pah: +pah.toFixed(1), tahmini: false };
    if (pah <= 96) return { bant: 'mid', pah: +pah.toFixed(1), tahmini: false };
    return { bant: 'post', pah: +pah.toFixed(1), tahmini: false };
  }
  // Yedek: kronolojik yaş. PHV kızlarda ~12, erkeklerde ~14 civarı.
  const phv = cinsiyetKodu(cinsiyet) === 'k' ? 12 : 14;
  const bant = yas < phv - 1 ? 'pre' : yas <= phv + 1 ? 'mid' : 'post';
  return { bant, pah: null, tahmini: true };
}

/** Standart normal birikimli dağılım — Abramowitz & Stegun 7.1.26 yaklaşımı */
export function phi(z) {
  const t = 1 / (1 + 0.2316419 * Math.abs(z));
  const d = 0.3989422804014327 * Math.exp(-z * z / 2);
  const p = d * t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 +
            t * (-1.821255978 + t * 1.330274429))));
  return z > 0 ? 1 - p : p;
}

/** Tek ölçüm → yüzdelik dilim (0-100). Norm yoksa null. */
export function yuzdelik(test, deger, cinsiyet, bant) {
  const norm = NORMS[test]?.[cinsiyet]?.[bant];
  if (!norm || !Number.isFinite(deger)) return null;
  const [mu, sigma] = norm;
  let z = (deger - mu) / sigma;
  if (TERS_YON.has(test)) z = -z;          // düşük olan iyiyse işaret ters
  return +(phi(z) * 100).toFixed(1);
}

/**
 * SGD puanı.
 * @param olcumler {test: değer}
 * @param profil   {yas, cinsiyet:'e'|'k', boyCm?, tahminiEriskinBoyCm?}
 * @returns {sgd, bant, detay[], testSayisi, yeterliVeri, kaynak, uyari}
 */
// Eski kayıtlarda "mekik" hem karın mekiği hem gidiş-geliş koşusu için kullanılıyordu.
// Adlar ayrıldı (Aralık 2026); eski anahtarla kaydedilmiş veri puandan düşmesin.
export const ESKI_ANAHTAR = Object.freeze({
  mekik_30sn: 'karin_mekik_30sn',
  mekik_kosu_10x5: 'gidis_gelis_kosu_10x5',
  mekik_kosu_20m: 'gidis_gelis_kosu_20m',
});

export function sgdHesapla(olcumler, profil) {
  const { bant, pah, tahmini } = olgunlukBandi(profil);
  const cinsiyet = cinsiyetKodu(profil.cinsiyet);
  // Yaşı da boyu da bilinmeyen sporcu eskiden en küçük yaş normuyla ölçülüyor, puanı şişiyordu.
  const yasBilinmiyor = tahmini && !(Number(profil.yas) > 0);

  const detay = [];
  // Puana giremeyen ölçümler SESSİZCE DÜŞÜRÜLMEZ, sebebiyle birlikte döner.
  //
  // 4 Eyl 2026'da bulunan hata: form 9 test gösteriyor (flamingo_denge dâhil)
  // ama norm tablosunda 8 test var. Sporcu 4 test giriyor, ekranda
  // "en az 4 ölçüm gerekli (şu an 3)" yazıyordu. Sporcu 4 saydı, sistem 3
  // dedi ve sebebini hiç söylemedi. Emeği boşa gitti, üstelik farkında değildi.
  const puanaGirmeyen = [];
  for (const [eskiTest, deger] of Object.entries(olcumler || {})) {
    const test = ESKI_ANAHTAR[eskiTest] || eskiTest;
    const sayi = Number(deger);
    const p = yuzdelik(test, sayi, cinsiyet, bant);
    if (p !== null) { detay.push({ test, deger: sayi, yuzdelik: p }); continue; }

    puanaGirmeyen.push({
      test,
      deger: Number.isFinite(sayi) ? sayi : null,
      sebep: !Number.isFinite(sayi)
        ? 'gecersiz_deger'
        : (NORMS[test] ? 'bant_yok' : 'norm_tablosu_yok'),
    });
  }

  const yeterli = detay.length >= MIN_TEST && !yasBilinmiyor;
  const sgd = yeterli
    ? +(detay.reduce((s, d) => s + d.yuzdelik, 0) / detay.length).toFixed(1)
    : null;

  // Normu olmayan ölçüm varsa bunu HER DURUMDA söyle — puan çıksa bile.
  // Yoksa sporcu o testi boşuna yapmaya devam eder.
  const normsuz = puanaGirmeyen.filter((x) => x.sebep === 'norm_tablosu_yok');
  const normsuzNot = normsuz.length
    ? `Kaydedildi ama puana girmedi: ${[...new Set(normsuz.map((x) => olcumAdi(x.test)))].join(', ')}. `
      + 'Bu ölçümler için karşılaştırma tablosu yok; gelişimin yine görünür.'
    : null;

  return {
    sgd,
    bant,
    pahYuzde: pah,
    detay,
    testSayisi: detay.length,
    // Sporcunun GİRDİĞİ ölçüm sayısı. Ekranda "şu an 3" derken 4 girmiş olması
    // kafa karıştırıyordu; iki sayı da artık ayrı ayrı elde.
    girilenSayisi: Object.keys(olcumler || {}).length,
    puanaGirmeyen,
    yeterliVeri: yeterli,
    // ponytail: Türk norm tablosu yok; kaynağı gizlemek yerine ekranda yazıyoruz
    kaynak: 'Alman elit gençlik + EUROFIT Avrupa referans değerleri',
    uyari: [
      yasBilinmiyor ? 'Doğum yılı kayıtlı olmadığı için puan hesaplanamadı.' : !yeterli
        ? `Puan için en az ${MIN_TEST} ölçüm gerekli (puanlanabilen: ${detay.length}).`
          + ' Eksik veri tahminle doldurulmaz.'
        : (tahmini ? 'Olgunluk bandı boy verisi olmadığı için yaştan tahmin edildi.' : null),
      normsuzNot,
    ].filter(Boolean).join(' ') || null,
  };
}

/** Puanı sayı yerine BANT olarak göster — sıralama listesi doğurmasın diye */
export function sgdBandi(sgd) {
  if (sgd === null || sgd === undefined) return { etiket: 'Ölçüm yetersiz', renk: '#8e8e93' };
  if (sgd < 25) return { etiket: 'Gelişim aşamasında', renk: '#b4b4ba' };
  if (sgd <= 75) return { etiket: 'Yaşıtlarıyla aynı seviyede', renk: '#3d6bff' };
  return { etiket: 'Yaşıtlarının üstünde', renk: '#00b97a' };
}

/**
 * Δ gelişim puanı — geç gelişeni koruyan tek metrik.
 * Mutlak SGD düşük olsa bile buradaki artış gerçek gelişimi gösterir.
 */
export function gelisimPuani(sgdSimdi, sgdOnce) {
  if (sgdSimdi === null || sgdOnce === null || sgdOnce === undefined) return null;
  const delta = +(sgdSimdi - sgdOnce).toFixed(1);
  return {
    delta,
    yon: delta > 1 ? 'artis' : delta < -1 ? 'dusus' : 'sabit',
    etiket: delta > 1 ? `+${delta} puan gelişim`
          : delta < -1 ? `${delta} puan`
          : 'değişim yok',
  };
}
