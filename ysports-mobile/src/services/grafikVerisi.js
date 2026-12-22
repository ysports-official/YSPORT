/**
 * GRAFİK VERİSİ — performans kayıtlarını ölçüm başına zaman serisine çevirir.
 *
 * Sporcu yalnız KENDİ geçmişiyle karşılaştırılır; tahmin/ekstrapolasyon yok.
 * Kilo alanları (kataloğun `uyari` taşıyan alanları) grafiğe GİRMEZ: 18 yaş
 * altında kilo eğrisi göstermek kilo verme baskısı yaratır.
 */
import { sporBul, STANDART_TEST } from '../data/sportsCatalog.js';
import { ESKI_ANAHTAR } from './SgdService.js';

const testler = new Map(STANDART_TEST.alanlar.map((a) => [a.key, a]));
const ms = (ts) => ts?.toMillis?.() ?? ts?.toDate?.()?.getTime() ?? (typeof ts === 'number' ? ts : null);

/** @returns [{ id, label, birim, yon, noktalar: [{ t, deger }] }] — en çok noktalı seri önce */
export function gelisimSerileri(kayitlar = []) {
  const seriler = new Map();
  for (const k of kayitlar) {
    const t = ms(k.createdAt);
    if (t === null) continue;                       // sunucu saati henüz gelmemiş kayıt
    for (const [ham, deger] of Object.entries(k.olcumler || {})) {
      if (typeof deger !== 'number' || !Number.isFinite(deger)) continue;
      const key = ESKI_ANAHTAR[ham] || ham;
      const test = testler.get(key);
      const alan = test || sporBul(k.sporId)?.alanlar.find((a) => a.key === key);
      if (!alan || alan.uyari || alan.birim === 'metin') continue;
      // Branş alanları dala özeldir: iki dalın "sonuç" değeri aynı çizgiye konmaz.
      const id = test ? key : `${k.sporId}:${key}`;
      if (!seriler.has(id)) seriler.set(id, { id, label: alan.label, birim: alan.birim, yon: alan.yon, noktalar: [] });
      seriler.get(id).noktalar.push({ t, deger });
    }
  }
  const liste = [...seriler.values()];
  liste.forEach((s) => s.noktalar.sort((a, b) => a.t - b.t));
  return liste.sort((a, b) => b.noktalar.length - a.noktalar.length || a.label.localeCompare(b.label, 'tr'));
}

/** İlk ölçümden son ölçüme fark. `iyi`: true/false, yön belirsizse null. */
export function seriDegisimi(seri) {
  const n = seri?.noktalar || [];
  if (n.length < 2) return null;
  const fark = +(n[n.length - 1].deger - n[0].deger).toFixed(2);
  const iyi = fark === 0 || !['yuksek', 'dusuk'].includes(seri.yon) ? null : (seri.yon === 'yuksek') === (fark > 0);
  return { fark, iyi };
}

/** Noktaları kutu içindeki piksel konumuna çevirir (y aşağı doğru büyür). */
export function noktaKonumlari(noktalar, en, boy, pay = 8) {
  if (!noktalar.length || en <= 0) return [];
  const d = noktalar.map((n) => n.deger);
  const enAz = Math.min(...d), aralik = Math.max(...d) - enAz;
  const t0 = noktalar[0].t, sure = noktalar[noktalar.length - 1].t - t0;
  return noktalar.map((n, i) => ({
    x: pay + (en - 2 * pay) * (sure ? (n.t - t0) / sure : noktalar.length > 1 ? i / (noktalar.length - 1) : 0.5),
    y: aralik ? pay + (boy - 2 * pay) * (1 - (n.deger - enAz) / aralik) : boy / 2,
  }));
}
