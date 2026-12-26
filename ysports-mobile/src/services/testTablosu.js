/** Saha testi kayıtlarını Excel sayfalarına çevirir (saf). */
import { GRUPLAR, TESTLER } from '../data/sahaTestleri.js';
import { enIyisi, testSirala } from './sahaTestKurallari.js';

const grubu = Object.fromEntries(GRUPLAR.flatMap(([g, t]) => Object.keys(t).map((k) => [k, g])));
const YONTEM = { video: 'Video', elle: 'Elle', ekran: 'Ekran' }, TARAF = { sag: 'Sağ', sol: 'Sol' };
const ms = (t) => t?.toMillis?.() ?? (typeof t === 'number' ? t : 0);
const tarih = (k) => (ms(k.createdAt) ? new Date(ms(k.createdAt)) : '');

export function testSayfalari(kayitlar) {
  const l = kayitlar.filter((k) => Object.hasOwn(TESTLER, k.test) && Number.isFinite(k.deger)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
  const ozet = Object.keys(TESTLER).flatMap((id) => (TESTLER[id].taraf ? ['sag', 'sol'] : [undefined]).map((taraf) => {
    const s = testSirala(l, id, taraf);
    return s.length && [grubu[id], TESTLER[id].ad, TARAF[taraf] ?? '', enIyisi(id, s), s[0].deger, s[s.length - 1].deger, TESTLER[id].birim, s.length, tarih(s[0])];
  })).filter(Boolean);
  return [
    { ad: 'Özet', genislik: [18, 30, 8, 11, 11, 11, 9, 9, 17], basliklar: ['Grup', 'Test', 'Taraf', 'En iyi', 'Son', 'İlk', 'Birim', 'Adet', 'Son tarih'], satirlar: ozet },
    { ad: 'Ölçümler', genislik: [17, 18, 30, 8, 11, 9, 13, 10], basliklar: ['Tarih', 'Grup', 'Test', 'Taraf', 'Sonuç', 'Birim', 'Ölçüm payı ±', 'Yöntem'],
      satirlar: l.map((k) => [tarih(k), grubu[k.test], TESTLER[k.test].ad, TARAF[k.taraf] ?? '', k.deger, TESTLER[k.test].birim, k.belirsizlik ?? '', YONTEM[k.yontem] ?? '']) },
  ];
}

/** Takım: aynı iki sayfa, başında sporcu adıyla. liste: [{ ad, kayitlar }] */
export function takimSayfalari(liste) {
  const bos = testSayfalari([]), hepsi = liste.map((s) => [s.ad, testSayfalari(s.kayitlar)]);
  return bos.map((b, i) => ({ ...b, genislik: [24, ...b.genislik], basliklar: ['Sporcu', ...b.basliklar], satirlar: hepsi.flatMap(([ad, sy]) => sy[i].satirlar.map((r) => [ad, ...r])) }));
}
