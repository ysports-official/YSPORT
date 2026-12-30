/** node src/ai/dalAnalizi.test.mjs — 76 dalın HER hareketi: gerçek hız, yorulma ve bozuk girdide sağlamlık. */
import assert from 'node:assert/strict';
import { analizEt } from './motor.js';
import { futbolSonuc } from './futbolOlcum.js';
import { kukla, dalga } from './kukla.mjs';
import { HAREKETLER, DAL_HAREKET, dalHareketleri } from '../data/aiHareketler.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { seansiDogrula } from '../services/aiSeansKurallari.js';

let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
const ortam = { parlaklik: 120, titreme: 2 };
const kisi = (x, g = 0) => { const n = Array.from({ length: 33 }, () => [x + g * (r() - 0.5), 0.6, 1]); n[0] = [x, 0.4, 1]; for (const i of [27, 28, 29, 30, 31, 32]) n[i] = [x, 0.8, 1]; return n; };
const gecis = (v, metre, fps, g) => { const px = 1.4 / metre, bas = 0.2 - 2 * px; return Array.from({ length: Math.ceil(fps * ((metre + 4) / v)) }, (_, i) => ({ t: 1000 * i / fps, n: kisi(bas + v * i / fps * px, g) })); };
const al = (x, k) => x.metrikler.find((m) => m.k === k)?.deger;

// 1) Bilinen hız: her geçiş testinde km/sa doğru çıkar, gerçek değer aralığın içindedir
let n = 0;
for (const [key, h] of Object.entries(HAREKETLER)) {
  if (h.baslangic !== 'cizgi') continue;
  const L = h.huniMetre.at(-1), huniler = [{ m: 0, x: 0.2 }, { m: L, x: 1.6 }];
  for (const v of [h.enAzHiz || 2, 4, 0.6 * h.enCokHiz, 0.95 * h.enCokHiz].filter((x) => x >= (h.enAzHiz || 2) * 1.05 && x < h.enCokHiz)) for (const fps of [30, 60]) {
    const x = futbolSonuc(gecis(v, L, fps, 0.006), { ...h, huniler }, ortam);
    if (!x.gecerli) { assert.ok(v > 15 && fps === 30, `${key} ${v} m/sn @${fps}: ${x.neden}`); continue; }   // çok hızlı geçişte 30 kare yetmez: sayı uydurmaz
    n++;
    assert.ok(Math.abs(al(x, 'hiz_ort') / (3.6 * v) - 1) < 0.05, `${key} ${v} @${fps}: ${al(x, 'hiz_ort')}`);
    assert.ok(al(x, 'hiz_alt') <= 3.6 * v * 1.02 && al(x, 'hiz_ust') >= 3.6 * v * 0.98, key);
    if (al(x, 'hiz_en')) assert.ok(Math.abs(al(x, 'hiz_en') / (3.6 * v) - 1) < 0.1, `${key} tepe ${v} @${fps}: ${al(x, 'hiz_en')}`);
    assert.ok(seansiDogrula({ ...x, hareket: key, sporAdi: 'Futbol' }).metrikler[`gecis_${L}`] > 0);
  }
  assert.equal(futbolSonuc(gecis(h.enCokHiz * 1.4, L, 240, 0), { ...h, huniler }, ortam).gecerli, false, `${key}: olanaksız hız`);
}
{ // Gerçek çekim: sporcu gelmeden ve çıktıktan sonra kadraj boş, arada modelin sahte kişisi
  const h = HAREKETLER.hiz_kosu, yarim = (x) => kisi(x).map((q, i) => (i > 24 ? [q[0], q[1], 0] : q));
  const k = [...Array.from({ length: 60 }, (_, i) => (i === 30 ? kisi(1.2) : i < 50 ? null : yarim(0.02))), ...gecis(6, 10, 60, 0.004).map((q) => (q.n[23][0] < 0.05 || q.n[23][0] > 1.7 ? null : q.n)), ...Array.from({ length: 60 }, () => null)].map((q, i) => ({ t: 1000 * i / 60, n: q }));
  const x = futbolSonuc(k, { ...h, huniler: [{ m: 0, x: 0.2 }, { m: 10, x: 1.6 }] }, ortam);
  assert.ok(x.gecerli && Math.abs(al(x, 'hiz_ort') - 21.6) < 1, x.neden || JSON.stringify(x.metrikler));
}
assert.ok(n >= 20, `hız denemesi ${n}`);

// 2) Hareket hızı ve yorulma: yavaşlayan sette düşüş görülür, eşit sette görülmez
const squat = (per) => (t) => { const a = dalga(per(t), 1); return { bacak: [0, 1].map(() => ({ kalca: a * 90, diz: a * 110 })), govde: a * 30 }; };
const esit = analizEt(kukla(squat((t) => t / 1.8), { sure: 30 }), HAREKETLER.squat), yorgun = analizEt(kukla(squat((t) => t / 1.4 - t * t / 110), { sure: 30 }), HAREKETLER.squat);
assert.ok(Math.abs(al(esit, 'son_bolum')) <= 5, JSON.stringify(esit.metrikler)); assert.ok(al(yorgun, 'son_bolum') <= -15, JSON.stringify(yorgun.metrikler));
assert.match(yorgun.oneriler.join(), /yavaşladın/); assert.doesNotMatch(esit.oneriler.join(), /yavaşladın/);
const beklenen = Math.PI * 110 / 1.8;   // kosinüs dalganın tepe açısal hızı
assert.ok(Math.abs(al(esit, 'hiz_hareket') / beklenen - 1) < 0.2, `${al(esit, 'hiz_hareket')} / ${beklenen}`);

// 3) 76 dal × bütün hareketler × bozuk girdi: çökmez, NaN ya da sonsuz sayı üretmez
const rast = (len, delik) => Array.from({ length: len }, (_, i) => ({ t: i * 33, f: r() * 10, n: r() < delik ? null : Array.from({ length: 33 }, () => [r() * 1.7, r(), r()]), w: Array.from({ length: 33 }, () => [r() - 0.5, r() - 0.5, r() - 0.5]) })).map((k) => (k.n ? k : { ...k, w: null }));
const sabit = kukla(() => ({}), { gurultu: 0 });
const girdiler = { bos: [], tek: rast(1, 0), rastgele: rast(200, 0.1), delikli: rast(200, 0.6), kayip: rast(90, 1), sabit, ayniAn: sabit.map((k) => ({ ...k, t: 0 })), nan: sabit.map((k, i) => (i % 7 ? k : { ...k, n: k.n.map(() => [NaN, NaN, 1]) })) };
const gorulen = new Set(); let deneme = 0;
for (const dal of SPORTS_CATALOG) {
  const d = dalHareketleri(dal.name);
  for (const h of [...d.ozel, ...d.hiz, ...d.kondisyon]) {
    deneme++;
    if (gorulen.has(h.key)) continue;
    gorulen.add(h.key);
    for (const [ad, k] of Object.entries(girdiler)) {
      let x; try { x = h.futbol ? futbolSonuc(k, { ...h, huniler: [{ m: 0, x: 0.2 }, { m: 10, x: 1.6 }] }, ortam) : analizEt(k, h); } catch (e) { assert.fail(`${dal.name} · ${h.key} · ${ad}: ${e.message}`); }
      assert.ok(x.gecerli || x.neden, `${h.key} · ${ad}: neden yazmıyor`);
      for (const m of x.metrikler) assert.ok(Number.isFinite(m.deger), `${h.key} · ${ad}: ${m.k}=${m.deger}`);
    }
  }
}
assert.equal(gorulen.size, Object.values(HAREKETLER).filter((h) => !h.kapali).length);
for (const d of Object.keys(DAL_HAREKET)) { const h = dalHareketleri(d), k = [...h.hiz, ...h.ozel, ...h.kondisyon].map((x) => x.key); assert(k.length >= 20 && new Set(k).size === k.length, `${d}: ${k.length} hareket (en az 20, tekrarsız)`); }
console.log(`dal analizi: ${SPORTS_CATALOG.length} dal, ${deneme} dal-hareket, ${gorulen.size} hareket × ${Object.keys(girdiler).length} bozuk girdi, ${n} bilinen hız — tamam`);
