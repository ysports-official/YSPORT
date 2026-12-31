// node src/services/aiSeans.test.mjs — sayfadan gelen veri güvenilmezdir; yalnız beklenen alanlar kaydedilir.
import assert from 'node:assert';
import { seansiDogrula, oncekiler, farkYaz, kiyasla, aiSerileri } from './aiSeansKurallari.js';

const ham = { gecerli: true, hareket: 'squat', sporAdi: 'Halter', kaynak: 'video', metrikler: [{ k: 'tekrar', deger: 12 }, { k: 'alt', deger: 84 }], kalite: { sure: 30, kareHizi: 28, gorunurluk: 97 } };
const iyi = seansiDogrula(ham);
assert.deepEqual(iyi.metrikler, { tekrar: 12, alt: 84 });
assert.equal(iyi.cekim, 'video');

const sizinti = seansiDogrula({ ...ham, uid: 'baskasi', role: 'admin', sgdScore: 100, olcumler: { boy: 1 }, dogrulama: 'onayli' });
for (const k of ['uid', 'role', 'sgdScore', 'olcumler', 'dogrulama']) assert.equal(k in sizinti, false, k + ' sızmamalı');

for (const kotu of [null, undefined, 'x', {}, { ...ham, gecerli: false }, { ...ham, hareket: 'uydurma' }, { ...ham, hareket: 'constructor' }, { ...ham, metrikler: [] }, { ...ham, metrikler: 'x' }, { ...ham, metrikler: [{ k: 'a', deger: NaN }, { k: 'b', deger: Infinity }, { k: 'c', deger: '5' }, { k: 'a.b', deger: 1 }, { k: 'd', deger: 1e9 }] }]) assert.equal(seansiDogrula(kotu), null);
assert.equal(seansiDogrula({ ...ham, sporAdi: 'x'.repeat(500) }).sporAdi, null);
assert.ok(Object.keys(seansiDogrula({ ...ham, metrikler: Array.from({ length: 99 }, (_, i) => ({ k: 'a'.repeat(1 + (i % 19)) + '_', deger: i })) }).metrikler).length <= 20);

assert.deepEqual(oncekiler([{ createdAt: 1, metrikler: { a: 1 } }, { olcumler: {} }, { createdAt: 5, metrikler: { a: 2 } }]).map((x) => x.t), [5, 1]);
assert.equal(farkYaz(12, 10), 'geçen sefer 10 (+2)');
assert.equal(farkYaz(1.5, 2), 'geçen sefer 2 (−0,5)');
assert.equal(farkYaz(3, undefined), null);
const kay = (t, tekrar, hiz, fps, hareket = 'yumruk') => ({ ...seansiDogrula({ ...ham, hareket, metrikler: [{ k: 'hiz_ort', deger: hiz, ad: 'Hız', birim: 'x' }, { k: 'tekrar', deger: tekrar, ad: 'Yumruk', birim: 'adet' }], kalite: { sure: 9, kareHizi: fps, gorunurluk: 99 } }), createdAt: t });
const sr = aiSerileri([kay(3, 12, 8, 30), kay(1, 10, 7, 30), kay(2, 11, 4, 10), kay(9, 5, 1, 30, 'squat'), { olcumler: { boy: 1 }, createdAt: 4 }, { metrikler: { a: 1 }, hareket: 'constructor', createdAt: 4 }]);
assert.deepEqual(sr.map((x) => [x.hareket, x.adet]), [['squat', 1], ['yumruk', 3]]);
assert.deepEqual(sr[1].seriler[0], { id: 'tekrar', label: 'Yumruk', birim: 'adet', yon: null, noktalar: [{ t: 1, deger: 10 }, { t: 2, deger: 11 }, { t: 3, deger: 12 }] });
assert.deepEqual(sr[1].seriler[1].noktalar.map((n) => n.t), [1, 3], 'farklı kare hızındaki hız değeri çizgiye girmez');
assert.deepEqual(aiSerileri([]), []);
// Adında rakam olan ölçü (sprint_10, ara_10) kayıtta kaybolmaz.
assert.deepEqual(seansiDogrula({ ...ham, hareket: 'sprint_10m', metrikler: [{ k: 'sprint_10', deger: 2.1, ad: '10 m süre', birim: 'sn' }, { k: '1kotu', deger: 1 }, { k: '__proto__', deger: 1 }] }).metrikler, { sprint_10: 2.1 });

const on = { metrikler: { tekrar: 5, hiz_ort: 15.7, hava: 0.4 }, kareHizi: 30 };
assert.deepEqual(kiyasla(on, 10), { tekrar: 5 });
assert.deepEqual(kiyasla(on, 29), on.metrikler);
assert.deepEqual(kiyasla(undefined, 30), {});
console.log('OK — ai ölçüm kaydı');
