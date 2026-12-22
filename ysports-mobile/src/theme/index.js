/**
 * Y SPORTS — TASARIM TOKENLARI (tek kaynak)
 *
 * NEDEN VAR: Renk paleti 8 ayrı ekranda tekrar tanımlanmıştı. Bir rengi
 * değiştirmek 8 dosya düzenlemek demekti ve ekranlar zamanla birbirinden
 * ayrışmıştı (aynı gri için 3 farklı ton, yarıçap için 8/10/12/13/14/16 karışık).
 *
 * NEDEN KÜTÜPHANE DEĞİL: `app.json` içinde `newArchEnabled: false`. Expo SDK 56
 * Reanimated'i 4.3.1'e sabitliyor ve o sürüm YALNIZCA New Architecture ile
 * çalışıyor. Reanimated düşünce ona bağlı olan Moti, NativeWind v4 ve
 * Unistyles v3 de düşüyor. Elle yazılmış token dosyası: sıfır bağımlılık,
 * sıfır APK maliyeti, mimari tartışmasından bağımsız.
 *
 * KULLANIM:
 *   import { renk, yazi, bosluk, yaricap, golge } from '../theme';
 *   <View style={{ backgroundColor: renk.yuzey, padding: bosluk.m }} />
 *
 * KURAL: Ekran dosyalarında ÇIPLAK HEX YAZMA. Yeni bir renk gerekiyorsa
 * önce buraya ekle. `tema.test.mjs` çıplak hex kullanımını denetliyor.
 */

/* ── RENK ────────────────────────────────────────────────────────────────
 * 22 Ara 2026: lacivert zemin ve mavi-gri metin yerine nötr siyah/gri. Renk
 * yalnız eylemde ve durumda; içerik (foto, video) öne çıksın diye. İsimler ROLE göre,
 * görünüşe göre DEĞİL: "mavi" değil "vurgu" — tema değişirse isim doğru kalır.
 */
export const renk = {
  // Zeminler
  zemin:      '#000000',   // en arka plan
  yuzey:      '#121214',   // kart
  yuzey2:     '#1f1f23',   // kart üstü / seçili
  cizgi:      '#2a2a2e',   // kenarlık

  // Metin — üç kademe yeter, dördüncüsü okunurluğu bozuyor
  metin:      '#ffffff',
  metinIkinci:'#b4b4ba',
  metinSolgun:'#8e8e93',

  // Marka ve durum
  vurgu:      '#3d6bff',   // birincil eylem
  basari:     '#00b97a',
  uyari:      '#c9a227',
  hata:       '#e84545',
  mor:        '#a274ff',   // federasyon / özel rozet

  // Saydam katmanlar — "renk + 22" gibi elle birleştirme yapılmasın diye
  vurguSis:   '#3d6bff2b',
  basariSis:  '#00b97a22',
  uyariSis:   '#c9a22722',
  hataSis:    '#e8454522',
  morSis:     '#a274ff2b',

  // Branş kategorileri (kış, zihinsel)
  camgobegi:  '#06b6d4',
  pembe:      '#ec4899',

  /** Modal arkasındaki karartma. Sayfa açıkken arka plan okunmamalı. */
  perde:      '#000000cc',
};

/* ── TİPOGRAFİ ───────────────────────────────────────────────────────────
 * 5 boyut, 3 kalınlık. Daha fazlası tutarlılığı bozar.
 * `sayi` özel: ölçüm ve skor gösterirken rakamlar sabit genişlikte olmalı,
 * yoksa animasyonlu sayaçta sayılar zıplar.
 */
export const yazi = {
  dev:    { fontSize: 44, fontWeight: '900', letterSpacing: -1 },
  baslik: { fontSize: 22, fontWeight: '800' },
  altBaslik:{ fontSize: 16, fontWeight: '700' },
  govde:  { fontSize: 13, fontWeight: '400', lineHeight: 19 },
  kucuk:  { fontSize: 11, fontWeight: '600' },
  minik:  { fontSize: 9,  fontWeight: '700', letterSpacing: 1 },

  /** Rakamlar için: sabit genişlik. Sayaçta zıplamayı önler. */
  sayi:   { fontVariant: ['tabular-nums'] },
};

/* ── BOŞLUK ──────────────────────────────────────────────────────────────
 * 4'ün katları. Ekranlarda 6/7/9/11 gibi keyfi değerler vardı.
 */
export const bosluk = { xs: 4, s: 8, m: 12, l: 16, xl: 24, xxl: 32 };

/* ── YARIÇAP ─────────────────────────────────────────────────────────────
 * Mevcut kodda 8/10/12/13/14/16/20 karışık kullanılıyordu — göze düzensiz
 * geliyor. Üç kademeye indirildi.
 */
export const yaricap = { s: 8, m: 12, l: 20, tam: 999 };

/* ── GÖLGE ───────────────────────────────────────────────────────────────
 * Android'de `elevation`, iOS'ta shadow* gerekiyor; ikisi birlikte verilmeli.
 * Koyu zeminde gölge zayıf görünür — derinlik için kenarlık da kullanılıyor.
 */
export const golge = {
  yok: {},
  kart: {
    elevation: 2,
    shadowColor: '#000', shadowOpacity: 0.3,
    shadowRadius: 8, shadowOffset: { width: 0, height: 2 },
  },
  yuksek: {
    elevation: 8,
    shadowColor: '#000', shadowOpacity: 0.45,
    shadowRadius: 16, shadowOffset: { width: 0, height: 6 },
  },
};

/* ── DOKUNMA HEDEFİ ──────────────────────────────────────────────────────
 * Erişilebilirlik asgarisi. Bunun altına inen dokunulabilir öğe olmamalı.
 */
export const DOKUNMA_MIN = 44;

export default { renk, yazi, bosluk, yaricap, golge, DOKUNMA_MIN };
