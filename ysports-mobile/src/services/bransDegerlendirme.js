/**
 * Y SPORTS — BRANŞ BAZINDA BAŞARI DEĞERLENDİRMESİ (saf fonksiyonlar)
 *
 * 75 branşın her biri 9 aileden birine bağlı (sportsCatalog.aile). Her aile için
 * üç katman farklı ağırlıklanır:
 *   1) BRANŞ SONUCU  — kataloğun branşa özel alanları (derece, galibiyet, skor…)
 *   2) STANDART TEST — 8 ortak fiziksel test, yaş/cinsiyet norm YÜZDELİĞİ (SgdService)
 *   3) VİDEO (AI)    — analyzer metrikleri; YALNIZCA sporcunun kendi geçmişiyle
 *
 * HUKUKİ SINIR (KVKK Aydınlatma m.8.2): Platform yeteneği veya geleceği
 * TAHMİN ETMEZ. Bu modül ÖLÇÜM ve GELİŞİM puanı üretir. Branş sonucu ve video
 * için Türkiye geneli kaynaklı norm olmadığından, sporcu başkasıyla değil
 * KENDİ önceki ölçümüyle karşılaştırılır (50 = değişim yok).
 */
import { SPORTS_CATALOG, STANDART_TEST, VIDEO_OLCUM, testAlanlari } from '../data/sportsCatalog.js';

// Ortak test anahtarları (puana girenler)
const ST = STANDART_TEST.alanlar.filter((a) => a.puanaGirer !== false).map((a) => a.key);

/**
 * Aile profilleri. katman ağırlıkları toplamı 1; test ve video ağırlıkları
 * kendi içinde toplamı 1. Gerekçe her ailenin `neden` alanında.
 */
export const AILE_PROFILI = Object.freeze({
  zaman: {
    katman: { brans: 0.6, standart: 0.3, video: 0.1 },
    test: { gidis_gelis_kosu_20m: 0.3, dikey_sicrama: 0.2, durarak_uzun_atlama: 0.2, gidis_gelis_kosu_10x5: 0.15, karin_mekik_30sn: 0.15 },
    video: { adim_frekansi: 0.4, eklem_hizi: 0.3, aktif_kare_orani: 0.2, hareket_alani: 0.1 },
    neden: 'Derece en objektif veri; dayanıklılık ve tempo öne çıkar.',
  },
  olculen: {
    katman: { brans: 0.6, standart: 0.3, video: 0.1 },
    test: { el_kavrama: 0.3, durarak_uzun_atlama: 0.25, dikey_sicrama: 0.25, sinav_60sn: 0.2 },
    video: { eklem_hizi: 0.5, hareket_alani: 0.3, tekrar_sayisi: 0.2 },
    neden: 'Kilo/mesafe objektif; kuvvet ve patlayıcı güç belirleyici.',
  },
  hakem: {
    katman: { brans: 0.5, standart: 0.3, video: 0.2 },
    test: { otur_uzan: 0.3, dikey_sicrama: 0.25, karin_mekik_30sn: 0.2, sinav_60sn: 0.25 },
    video: { hareket_alani: 0.4, eklem_hizi: 0.3, aktif_kare_orani: 0.3 },
    neden: 'Hakem puanı esas; esneklik ve hareket genişliği önemli.',
  },
  isabet: {
    katman: { brans: 0.75, standart: 0.2, video: 0.05 },
    test: { el_kavrama: 0.5, otur_uzan: 0.2, karin_mekik_30sn: 0.3 },
    video: { tekrar_sayisi: 1 },
    neden: 'Skor objektif; video metrikleri nişan kalitesini ölçemez, payı küçük.',
  },
  musabaka: {
    katman: { brans: 0.5, standart: 0.3, video: 0.2 },
    test: { el_kavrama: 0.25, gidis_gelis_kosu_10x5: 0.25, sinav_60sn: 0.2, karin_mekik_30sn: 0.15, dikey_sicrama: 0.15 },
    video: { eklem_hizi: 0.35, yon_degistirme: 0.3, aktif_kare_orani: 0.2, tekrar_sayisi: 0.15 },
    neden: 'Galibiyet sikletle birlikte okunur; hız ve çeviklik belirleyici.',
  },
  takim: {
    katman: { brans: 0.3, standart: 0.4, video: 0.3 },
    test: { gidis_gelis_kosu_10x5: 0.3, gidis_gelis_kosu_20m: 0.3, dikey_sicrama: 0.2, durarak_uzun_atlama: 0.2 },
    video: { yon_degistirme: 0.35, adim_frekansi: 0.25, eklem_hizi: 0.2, aktif_kare_orani: 0.2 },
    neden: 'Bireysel maç istatistiği takım gücünden ayrışmaz; fiziksel test ağırlıklı.',
  },
  raket: {
    katman: { brans: 0.5, standart: 0.3, video: 0.2 },
    test: { gidis_gelis_kosu_10x5: 0.4, el_kavrama: 0.2, dikey_sicrama: 0.2, gidis_gelis_kosu_20m: 0.2 },
    video: { eklem_hizi: 0.35, yon_degistirme: 0.35, adim_frekansi: 0.15, aktif_kare_orani: 0.15 },
    neden: 'Resmî sıralama net; çeviklik ve kol hızı öne çıkar.',
  },
  reyting: {
    katman: { brans: 1, standart: 0, video: 0 },
    test: {},
    video: {},
    neden: 'Reyting kendi içinde normalize; fiziksel test ve video anlamsız.',
  },
  katilim: {
    katman: { brans: 0, standart: 0.7, video: 0.3 },
    test: { gidis_gelis_kosu_20m: 0.25, el_kavrama: 0.25, otur_uzan: 0.25, karin_mekik_30sn: 0.25 },
    video: { aktif_kare_orani: 0.5, hareket_alani: 0.5 },
    neden: 'Yarışma verisi standart değil: branş sonucu puana GİRMEZ, sıralama YAPILMAZ.',
    siralamaYok: true,
  },
});

/** En az bu kadar katman ağırlığı veriyle dolmalı; yoksa puan verilmez. */
export const MIN_KAPSAMA = 0.5;

/** Kendi geçmişine göre gelişim: 50 = değişim yok, %10 iyileşme ≈ 73. */
export function gelisimSkoru(simdi, once, yon) {
  if (![simdi, once].every(Number.isFinite) || once === 0 || yon === 'bilgi') return null;
  let oran = (simdi - once) / Math.abs(once);
  if (yon === 'dusuk') oran = -oran;
  return Math.round(50 + 50 * Math.tanh(oran * 5));
}

function agirlikliOrtalama(agirliklar, degerler) {
  let top = 0, w = 0;
  for (const [k, a] of Object.entries(agirliklar)) {
    const v = degerler[k];
    if (Number.isFinite(v)) { top += v * a; w += a; }
  }
  return w > 0 ? { puan: top / w, kapsama: w } : { puan: null, kapsama: 0 };
}

/**
 * @param sporId  katalog id
 * @param veri    {
 *   brans:    { [alanKey]: { simdi, once } }      branşa özel sonuçlar
 *   standart: { [testKey]: yüzdelik 0-100 }        SgdService.yuzdelik çıktısı
 *   video:    { [metrik]: { simdi, once } , fps } analyzer çıktısı
 * }
 * @returns {{ ok, puan:number|null, katmanlar, notlar:string[], siralama:boolean, aile }}
 */
export function bransDegerlendir(sporId, veri = {}) {
  const spor = SPORTS_CATALOG.find((s) => s.id === sporId);
  if (!spor) return { ok: false, hata: 'Branş bulunamadı.' };
  const p = AILE_PROFILI[spor.aile];
  if (!p) return { ok: false, hata: `Aile profili yok: ${spor.aile}` };
  const notlar = [p.neden];

  // Dalın anlamsız saydığı genel testler hesaba girmez (E-Spor, Satranç, Curling… "yok";
  // Okçuluk, Golf… "secili"). Kalan test ağırlıkları yeniden normalleştirilir; test katmanı
  // tümden yoksa ağırlığı branş ve videoya oransal dağıtılır.
  const izinli = new Set(testAlanlari(spor.id).map((a) => a.key));
  const testW = {};
  let tw = 0;
  for (const [k, a] of Object.entries(p.test)) if (izinli.has(k)) { testW[k] = a; tw += a; }
  for (const k of Object.keys(testW)) testW[k] /= tw;
  const katW = { ...p.katman };
  if (!tw && katW.standart > 0) {
    const kalan = katW.brans + katW.video;
    if (kalan > 0) { katW.brans /= kalan; katW.video /= kalan; katW.standart = 0; }
    else katW.standart = 0;
    notlar.push('Bu branşta genel fiziksel test uygulanmaz.');
  }

  // 1) Branş sonucu — kendi geçmişine göre gelişim
  const bransGel = {};
  for (const a of spor.alanlar) {
    const d = veri.brans?.[a.key];
    const g = d ? gelisimSkoru(d.simdi, d.once, a.yon) : null;
    if (g !== null) bransGel[a.key] = g;
  }
  const bransW = Object.fromEntries(spor.alanlar.filter((a) => a.yon !== 'bilgi').map((a, _, arr) => [a.key, 1 / arr.length]));
  const brans = agirlikliOrtalama(bransW, bransGel);

  // 2) Standart test — norm yüzdeliği (zaten 0-100)
  const standart = agirlikliOrtalama(testW, veri.standart || {});

  // 3) Video — kendi geçmişi; 30 fps'te güvenilmeyen metrik atlanır
  const guvenilmez = new Set(VIDEO_OLCUM.alanlar.filter((a) => !a.guvenilir_30fps).map((a) => a.key));
  const videoGel = {};
  for (const [k, d] of Object.entries(veri.video || {})) {
    if (k === 'fps' || !d) continue;
    if (guvenilmez.has(k) && !(veri.video.fps >= 120)) { notlar.push(`${k}: 30 fps'te güvenilir değil, puana girmedi.`); continue; }
    const g = gelisimSkoru(d.simdi, d.once, 'yuksek');
    if (g !== null) videoGel[k] = g;
  }
  const video = agirlikliOrtalama(p.video, videoGel);

  const katmanlar = [
    { ad: 'Branş sonucu (gelişim)', anahtar: 'brans', agirlik: katW.brans, ...brans },
    { ad: 'Standart test (norm yüzdeliği)', anahtar: 'standart', agirlik: katW.standart, ...standart },
    { ad: 'Video AI (gelişim)', anahtar: 'video', agirlik: katW.video, ...video },
  ];
  let top = 0, w = 0;
  for (const k of katmanlar) {
    if (k.agirlik > 0 && k.puan !== null) { top += k.puan * k.agirlik * k.kapsama; w += k.agirlik * k.kapsama; }
  }
  const kapsama = Math.round(w * 100) / 100;
  const puan = kapsama >= MIN_KAPSAMA ? Math.round(top / w) : null;
  if (puan === null) notlar.push('Yeterli ölçüm yok — puan verilmedi (en az yarısı dolmalı).');
  if (p.siralamaYok) notlar.push('Bu branşta sporcular arası sıralama yapılmaz.');
  if (spor.guven === 'dusuk') notlar.push('Branş verisi düşük güvenli — puan temkinli okunmalı.');

  return { ok: true, aile: spor.aile, puan, kapsama, katmanlar, notlar, siralama: !p.siralamaYok };
}

export { ST as STANDART_TEST_ANAHTARLARI };
