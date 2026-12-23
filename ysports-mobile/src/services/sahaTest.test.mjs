import assert from 'node:assert';
import { TESTLER, GRUPLAR, VIDEOLU } from '../data/sahaTestleri.js';
import { videoHesap, elleHesap, tepkiHesap, kayitYap, farkAnlam, siradaki, enIyisi, testSirala } from './sahaTestKurallari.js';
assert.equal(Object.keys(TESTLER).length, GRUPLAR.reduce((a, [, t]) => a + Object.keys(t).length, 0), 'anahtar çakışması');
for (const [k, t] of Object.entries(TESTLER)) { assert.ok(/^[a-z0-9_]+$/.test(k) && t.ad && t.nasil, k); if (VIDEOLU.includes(t.tur)) assert.ok(siradaki(k, 0)); }
// 0,5 sn uçuş = 30,7 cm; 30 karede pay ±4,1 cm, 240 karede ±0,5 cm
const a = videoHesap('cmj', { isaret: [1, 1.5], kare: 1 / 30 }); assert.equal(a.deger, 30.7); assert.equal(a.belirsizlik, 4.1);
// Aynı sıçrama 8 kat yavaş videoda aynı sonucu verir
const b = videoHesap('cmj', { isaret: [8, 12], kare: 1 / 30, yavas: 8 }); assert.equal(b.deger, 30.7); assert.equal(b.fps, 240); assert.equal(b.belirsizlik, 0.5);
// Ağır çekim ayarı unutulursa saçma sonuç verilmez
assert.ok(videoHesap('cmj', { isaret: [8, 12], kare: 1 / 30 }).hata.includes('Ağır çekim'));
assert.ok(videoHesap('cmj', { isaret: [2, 1], kare: 1 / 30 }).hata && videoHesap('cmj', { isaret: [1], kare: 1 / 30 }).hata && videoHesap('__proto__', { isaret: [1, 2], kare: 0.03 }).hata);
const p = videoHesap('pro_ceviklik', { isaret: [1, 2.2, 4.4, 6], kare: 1 / 60 }); assert.equal(p.deger, 5); assert.deepEqual(p.ek.map((x) => x.deger), [1.2, 2.2, 1.6]);
const s = videoHesap('tekrarli_sprint', { isaret: [0, 3, 20, 23.3, 40, 43.6], kare: 1 / 60 }); assert.equal(s.deger, 3.3); assert.equal(s.ek[1].deger, 10);
// Drop jump: 0,2 sn temas, 0,5 sn uçuş → 0,3066/0,2 = 1,53
const d = videoHesap('drop_jump', { isaret: [0, 0.2, 0.7], kare: 1 / 240 }); assert.equal(d.deger, 1.53);
assert.ok(videoHesap('drop_jump', { isaret: [0, 0.2, 0.7], kare: 1 / 30 }).hata.includes('100 kare'));
const z = [0, 0.5]; for (let i = 0; i < 9; i++) z.push(z.at(-1) + 0.2, z.at(-1) + 0.2 + 0.5); // kalkış, iniş, …
const r = videoHesap('rsi_10_5', { isaret: z, kare: 1 / 240 }); assert.equal(r.deger, 1.53); assert.equal(r.ek[2].deger, 5);
assert.ok(videoHesap('rsi_10_5', { isaret: z.slice(0, 6), kare: 1 / 240 }).hata);
assert.equal(elleHesap('servis_hizi', '120,5').deger, 120.5); assert.ok(elleHesap('servis_hizi', '900').hata && elleHesap('cmj', '30').hata && elleHesap('servis_hizi', '1e2').hata);
assert.equal(tepkiHesap([250, 300, 280, 260, 900]).deger, 280); assert.ok(tepkiHesap([20, 250, 300, 280, 260]).hata);
assert.equal(kayitYap('c505', { deger: 2.4 }), null); assert.equal(kayitYap('c505', { deger: 2.4 }, 'sag').taraf, 'sag');
assert.ok(!('olcumler' in kayitYap('cmj', a)), 'SGD puanına karışmaz');
assert.equal(farkAnlam('cmj', { deger: 33, belirsizlik: 4 }, { deger: 30, belirsizlik: 4 }).iyi, null);
assert.equal(farkAnlam('cmj', { deger: 33, belirsizlik: 0.5 }, { deger: 30, belirsizlik: 0.5 }).iyi, true);
assert.equal(farkAnlam('sprint_10', { deger: 1.8 }, { deger: 1.9 }).iyi, true);
const l = testSirala([{ test: 'sprint_10', deger: 2, createdAt: 1 }, { test: 'sprint_10', deger: 1.9, createdAt: 2 }, { test: 'cmj', deger: 3 }], 'sprint_10'); assert.equal(l[0].deger, 1.9); assert.equal(enIyisi('sprint_10', l), 1.9);
console.log(`OK — saha testleri: ${Object.keys(TESTLER).length} test`, GRUPLAR.map(([g, t]) => `${g} ${Object.keys(t).length}`).join(', '), 'videolu', Object.values(TESTLER).filter((t) => VIDEOLU.includes(t.tur)).length);
