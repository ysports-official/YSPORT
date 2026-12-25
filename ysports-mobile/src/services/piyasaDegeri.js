/**
 * Y SPORTS — PİYASA DEĞERİ BANDI
 *
 * Dünyadaki örneklerden uyarlandı (docs/strateji/01_benzer_platformlar_ve_sade_arayuz.md):
 *  - Transfermarkt: değer tek formülden değil, ÖLÇÜM + UZMAN görüşünden çıkar.
 *  - aiScout: ölçüm standart görevlerden gelir, kıyas yaşıtlarla yapılır.
 *
 * Değer puanı (0–100):
 *   %50 ölçüm   → SGD (yaşıt yüzdeliği; yalnızca temsilci DOĞRULAMIŞSA vardır)
 *   %20 gelişim → Δ SGD (geç gelişeni korur)
 *   %30 uzman   → il temsilcisi/koç değerlendirmesi (1–5)
 * Eksik parça uydurulmaz: ağırlığı kalan parçalara dağıtılır ve "eksik" listesinde söylenir.
 * SGD yoksa DEĞER YOK (null) — ölçümsüz para değeri gösterilmez.
 *
 * Çıktı bir SAYI değil BANT: yıllık tahmini sponsorluk potansiyeli (₺).
 * Ekranda "tahmini" ibaresi ZORUNLU.
 *
 * Firestore alanları (sporcu YAZAMAZ — firestore.rules → dogrulanmisAlanlar):
 *   sgdScore, sgdGelisim, kocPuani
 */

// Puan eşiği → yıllık tahmini sponsorluk bandı (₺). Platform fiyat listesine
// (MarketScreen PACKAGES: 5k/15k/40k aylık) göre ölçeklendi; pazar verisi
// biriktikçe güncellenir.
export const BANTLAR = [
  { min: 90, alt: 150000, ust: null,   etiket: 'Elit' },
  { min: 75, alt: 60000,  ust: 150000, etiket: 'Yüksek' },
  { min: 60, alt: 25000,  ust: 60000,  etiket: 'İyi' },
  { min: 40, alt: 10000,  ust: 25000,  etiket: 'Gelişen' },
  { min: 0,  alt: 0,      ust: 10000,  etiket: 'Başlangıç' },
];

const AGIRLIK = { olcum: 0.5, gelisim: 0.2, uzman: 0.3 };

const sinirla = (x, a, b) => Math.max(a, Math.min(b, x));

export function piyasaDegeri({ sgd, gelisim, kocPuani } = {}) {
  if (typeof sgd !== 'number' || Number.isNaN(sgd)) return null;

  const parcalar = { olcum: sinirla(sgd, 0, 100) };
  const eksik = [];
  // Δ: −20…+20 puan aralığı 0…100'e yayılır; 0 gelişim = 50.
  if (typeof gelisim === 'number') parcalar.gelisim = sinirla(50 + gelisim * 2.5, 0, 100);
  else eksik.push('gelişim (ikinci ölçüm dönemi)');
  if (typeof kocPuani === 'number' && kocPuani >= 1 && kocPuani <= 5) parcalar.uzman = (kocPuani - 1) * 25;
  else eksik.push('il temsilcisi değerlendirmesi');

  const toplamAgirlik = Object.keys(parcalar).reduce((t, k) => t + AGIRLIK[k], 0);
  const puan = Math.round(Object.entries(parcalar).reduce((t, [k, v]) => t + v * AGIRLIK[k], 0) / toplamAgirlik);
  const bant = BANTLAR.find((b) => puan >= b.min);
  return { puan, ...bant, eksik };
}

const tl = (n) => '₺' + (n >= 1000 ? Math.round(n / 1000) + ' bin' : n);

export function bantMetni(d) {
  if (!d) return 'Değer için doğrulanmış ölçüm gerekli';
  return d.ust == null ? `${tl(d.alt)}+ / yıl (tahmini)` : `${tl(d.alt)}–${tl(d.ust)} / yıl (tahmini)`;
}
