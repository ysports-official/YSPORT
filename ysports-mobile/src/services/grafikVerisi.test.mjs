// node src/services/grafikVerisi.test.mjs
import assert from 'node:assert';
import { gelisimSerileri, seriDegisimi, noktaKonumlari } from './grafikVerisi.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';

const kayit = (gun, olcumler, sporId = 1) => ({ sporId, olcumler, createdAt: { toMillis: () => gun * 864e5 } });

// Sıra karışık gelse de seri eskiden yeniye; eski anahtar yeni adla birleşir
const s = gelisimSerileri([
  kayit(9, { gidis_gelis_kosu_10x5: 19 }), kayit(1, { mekik_kosu_10x5: 21, dikey_sicrama: 30 }),
  { sporId: 1, olcumler: { dikey_sicrama: 99 }, createdAt: null },   // saati gelmemiş kayıt atlanır
]);
assert.deepEqual(s[0].noktalar.map((n) => n.deger), [21, 19]);
assert.deepEqual(seriDegisimi(s[0]), { fark: -2, iyi: true }, 'süre düşünce gelişim');
assert.equal(s[1].noktalar.length, 1);
assert.equal(seriDegisimi(s[1]), null, 'tek ölçümden değişim çıkmaz');

// Kilo hiçbir branşta grafiğe girmez
for (const sp of SPORTS_CATALOG) {
  for (const a of sp.alanlar.filter((x) => x.uyari || /kilo|agirligi_kg|siklet/.test(x.key))) {
    assert.equal(gelisimSerileri([kayit(1, { [a.key]: 50 }, sp.id)]).length, 0, `${sp.name}/${a.key} grafikte`);
  }
}

// Konumlar kutunun içinde kalır; eşit değerler ortada düz çizgi olur
const k = noktaKonumlari([{ t: 0, deger: 5 }, { t: 10, deger: 9 }], 100, 50);
assert.deepEqual(k, [{ x: 8, y: 42 }, { x: 92, y: 8 }]);
assert.ok(noktaKonumlari([{ t: 3, deger: 5 }, { t: 3, deger: 5 }], 100, 50).every((p) => p.y === 25 && Number.isFinite(p.x)));
assert.deepEqual(noktaKonumlari([], 100, 50), []);
console.log('OK — grafik verisi');
