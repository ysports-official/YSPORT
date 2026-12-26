// node src/ai/futbolOlcum.test.mjs — yapay (bilinen cevaplı) kareler
import assert from 'node:assert';
import { sprintOlc, cmjOlc, cekimKontrol, kareHizi } from './futbolOlcum.js';

// Bir kişi: baş y0, kalça orta, ayaklar yA; x tek değer
function kisi(x, yAyak, boy = 0.5) {
  const n = Array.from({ length: 33 }, () => [x, yAyak - boy / 2, 1]);
  n[0] = [x, yAyak - boy, 1];
  for (const i of [27, 28, 29, 30, 31, 32]) n[i] = [x, yAyak, 1];
  return n;
}
const kareler = (fps, sn, f) => Array.from({ length: Math.round(fps * sn) }, (_, i) => ({ t: (1000 * i) / fps, n: f(i / fps) }));

// SPRINT: 1 sn durur, sonra sabit ivme a=4 m/sn² → 10 m'de t=√5=2,236 sn. Ölçek 0,05 px/m (x 0,2 → 0,7).
const a = 4, PXM = 0.05, X0 = 0.2;
const kos = (fps) => kareler(fps, 4.5, (t) => { const s = t < 1 ? 0 : 0.5 * a * (t - 1) ** 2; return kisi(X0 + s * PXM, 0.8); });
for (const fps of [30, 60]) {
  const r = sprintOlc(kos(fps), [{ m: 0, x: X0 }, { m: 10, x: X0 + 10 * PXM }]);
  assert.ok(r.gecerli, r.neden);
  assert.ok(Math.abs(r.sure - Math.sqrt(5)) <= r.belirsizlik + 0.01, `${fps} fps: ${r.sure}`);
  assert.ok(r.aralik[0] <= r.sure && r.sure <= r.aralik[1]);
}
// Ara süreler (20 m: 10 m'de √5, 20 m'de √10)
{
  const fr = kareler(60, 5, (t) => { const s = t < 1 ? 0 : 0.5 * a * (t - 1) ** 2; return kisi(0.1 + s * 0.03, 0.8); });
  const r = sprintOlc(fr, [{ m: 0, x: 0.1 }, { m: 10, x: 0.4 }, { m: 20, x: 0.7 }]);
  assert.ok(r.gecerli, r.neden);
  assert.ok(Math.abs(r.araSureler[0].sn - Math.sqrt(5)) < 0.05 && Math.abs(r.sure - Math.sqrt(10)) < 0.05, JSON.stringify(r));
}
// Fotosel gibi başlangıç: çizgiyi geçişten
{
  const fr = kareler(60, 3, (t) => kisi(0.1 + 6 * t * PXM, 0.8)); // 6 m/sn sabit, çizgi x=0.2
  const r = sprintOlc(fr, [{ m: 0, x: 0.2 }, { m: 10, x: 0.7 }], { baslangic: 'cizgi' });
  assert.ok(r.gecerli && Math.abs(r.sure - 10 / 6) < 0.02, JSON.stringify(r));
}
// Sağdan sola koşu da çalışır
{
  const fr = kareler(60, 4.5, (t) => { const s = t < 1 ? 0 : 0.5 * a * (t - 1) ** 2; return kisi(0.8 - s * PXM, 0.8); });
  const r = sprintOlc(fr, [{ m: 0, x: 0.8 }, { m: 10, x: 0.3 }]);
  assert.ok(r.gecerli && Math.abs(r.sure - Math.sqrt(5)) < 0.04, JSON.stringify(r));
}
assert.equal(sprintOlc(kos(60), [{ m: 0, x: 0.2 }]).gecerli, false);
assert.equal(sprintOlc(kos(60), [{ m: 0, x: 0.2 }, { m: 10, x: 0.21 }]).gecerli, false, 'olanaksız hız reddedilmeli');

// CMJ: 1 sn dur, T uçuş, ayak parabolle yükselir (görüntüde boy=0,5 ⇒ 1 m = 0,5/1,8)
const cmj = (fps, T) => kareler(fps, 3, (t) => {
  const u = t - 1; const yuk = u > 0 && u < T ? (9.81 / 2) * u * (T - u) : 0; // metre
  return kisi(0.5, 0.85 - (yuk * 0.5) / 1.8);
});
for (const T of [0.4, 0.5, 0.6]) {
  const r = cmjOlc(cmj(60, T));
  const gercek = (9.81 * T * T) / 8 * 100;
  assert.ok(r.gecerli, r.neden);
  assert.ok(r.aralik[0] - 0.5 <= gercek && gercek <= r.aralik[1] + 0.5, `T=${T}: ${JSON.stringify(r)} gerçek ${gercek}`);
  assert.ok(r.aralik[1] - r.aralik[0] < 6, 'aralık 60 fps’te ±3 cm içinde olmalı');
}
assert.equal(cmjOlc(cmj(30, 0.5)).gecerli, false, '30 fps reddedilir');
assert.equal(cmjOlc(kareler(60, 2, () => kisi(0.5, 0.85))).gecerli, false, 'sıçramasız video');

// Kontrol listesi
assert.equal(Math.round(kareHizi(cmj(60, 0.5))), 60);
const k1 = cekimKontrol(cmj(60, 0.5), { parlaklik: 120, titreme: 2 }, 'cmj');
assert.ok(k1.hazir, JSON.stringify(k1));
const k2 = cekimKontrol(cmj(60, 0.5), {}, 'cmj');
assert.equal(k2.hazir, false); assert.ok(k2.liste.some((x) => x.durum === 'bilinmiyor'));
const k3 = cekimKontrol(cmj(60, 0.5), { parlaklik: 20, titreme: 15 }, 'cmj');
assert.deepEqual(k3.liste.filter((x) => x.durum === 'kirmizi').map((x) => x.ad), ['Telefon sabit', 'Işık yeterli']);
const kesik = cmj(60, 0.5).map((k) => { const n = k.n.map((p) => [...p]); for (const i of [27, 28, 29, 30, 31, 32]) n[i][2] = 0; return { ...k, n }; });
assert.equal(cekimKontrol(kesik, { parlaklik: 120, titreme: 2 }, 'cmj').liste[1].durum, 'kirmizi');
console.log('futbolOlcum: tamam');
import { futbolSonuc } from './futbolOlcum.js';
{
  const r = futbolSonuc(cmj(60, 0.5), { futbol: 'cmj' }, { parlaklik: 120, titreme: 2 });
  assert.ok(r.gecerli && r.metrikler[0].k === 'cmj' && Math.abs(r.metrikler[0].deger - 30.7) < 2, JSON.stringify(r));
  const k = futbolSonuc(cmj(60, 0.5), { futbol: 'cmj' }, { parlaklik: 10, titreme: 2 });
  assert.ok(!k.gecerli && /Işık/.test(k.neden));
  // video 30 kare/sn iken 1/60 adımla okunursa çift kareler atılır → 30 fps → sıçrama reddedilir
  const cift = cmj(60, 0.5).map((q, i) => ({ ...q, f: i % 2 ? 0 : 3 }));
  assert.equal(futbolSonuc(cift, { futbol: 'cmj' }, { parlaklik: 120, titreme: 2 }).gecerli, false);
  const s = futbolSonuc(kos(60), { futbol: 'sprint', huniler: [{ m: 0, x: X0 }, { m: 10, x: X0 + 10 * PXM }] }, { parlaklik: 120, titreme: 2 });
  assert.ok(s.gecerli && s.metrikler[0].k === 'sprint_10', JSON.stringify(s));
}
console.log('futbolSonuc: tamam');
