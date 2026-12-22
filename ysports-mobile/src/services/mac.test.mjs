import assert from 'node:assert/strict';
import vm from 'node:vm';
import { PRO, KANAL, proListe, dalOlaylari } from '../data/macAnalizi.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { dalHareketleri } from '../data/aiHareketler.js';
import { macDogrula, macOzeti, macSerileri, onayYazi } from './macKurallari.js';
import { macSayfaHtml } from '../ai/macSayfa.js';

// Her dal tanımlı; "bizde var" denen her şey gerçekten o dalda var.
assert.deepEqual(Object.keys(PRO).sort(), SPORTS_CATALOG.map((s) => s.name).sort());
for (const s of SPORTS_CATALOG) {
  const o = dalOlaylari(s.name);
  assert.ok(o.length >= 2 && o.length <= 6, s.name);
  assert.equal(new Set(o.map((x) => x.k)).size, o.length, `${s.name}: aynı anahtar`);
  const h = dalHareketleri(s.name), hareket = new Set([...h.ozel, ...h.kondisyon].map((x) => x.key));
  for (const p of proListe(s.name)) {
    assert.ok(KANAL[p.kanal], `${s.name}: ${p.ad}`);
    if (p.kanal === 'a') assert.ok(hareket.has(p.anahtar), `${s.name}: AI hareketi yok ${p.anahtar}`);
    if (p.kanal === 'f') assert.ok(s.alanlar.some((a) => a.key === p.anahtar), `${s.name}: form alanı yok ${p.anahtar}`);
  }
  // Sayfa betiği her dalda ayrıştırılabilir olmalı.
  new vm.Script(macSayfaHtml(o, {}).match(/<script>([\s\S]*)<\/script>/)[1]);
}

const ham = { sure: 600, kaynak: 'video', olaylar: [
  { k: 'sut', t: 20, s: 1 }, { k: 'sut', t: 10, s: 0 }, { k: 'sut', t: 30, s: 0 }, { k: 'sut', t: 40, s: 1 },
  { k: 'top_kaybi', t: 50 }, { k: 'uydurma', t: 5 }, { k: 'sut', t: 9999, s: 1 }, { k: 'sut', t: NaN, s: 1 }] };
const v = macDogrula(ham, 'Futbol');
assert.equal(v.olaylar.length, 5); assert.equal(v.olaylar[0].t, 10); assert.equal(v.cekim, 'video');
const z = Object.fromEntries(macOzeti(v).map((o) => [o.k, o]));
assert.equal(z.sut.deger, 50); assert.equal(z.sut.yazi, '2/4'); assert.equal(z.sut.az, true);
assert.equal(z.top_kaybi.deger, 1);
// Geçiş: ilk basış başlangıçtır, aralık ardışık basışlar arasıdır.
const y = macDogrula({ sure: 100, olaylar: [5, 35, 67].map((t) => ({ k: 'donus_gecisi', t })) }, 'Yüzme');
assert.deepEqual(macOzeti(y)[0].araliklar, [30, 32]); assert.equal(macOzeti(y)[0].deger, 31);
// Bir dakikadan kısa kayıtta 10 dakikalık oran uydurulmaz.
assert.equal(macOzeti(macDogrula({ sure: 20, olaylar: [{ k: 'kulac', t: 1 }] }, 'Yüzme'))[0].deger, null);
for (const b of [null, {}, { sure: 0, olaylar: [] }, { sure: 10, olaylar: [] }]) assert.equal(macDogrula(b, 'Futbol'), null);
assert.equal(macDogrula(ham, 'constructor'), null);
const s = macSerileri([{ ...v, createdAt: 2 }, { ...v, olaylar: v.olaylar.slice(1, 2), createdAt: 1 }, { ...y, createdAt: 3 }], 'Futbol');
assert.deepEqual(s.find((x) => x.id === 'sut').noktalar, [{ t: 1, deger: 100 }, { t: 2, deger: 50 }]);
assert.equal(onayYazi({ onayTur: 'kulup' }), 'Kulüp onaylı'); assert.equal(onayYazi({ onayTur: 'constructor' }), 'Sporcunun beyanı');
console.log('mac.test: tamam');
