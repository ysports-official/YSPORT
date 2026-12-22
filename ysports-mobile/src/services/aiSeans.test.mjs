// node src/services/aiSeans.test.mjs — sayfadan gelen veri güvenilmezdir; yalnız beklenen alanlar kaydedilir.
import assert from 'node:assert';
import { seansiDogrula, oncekiler, farkYaz, kiyasla } from './aiSeansKurallari.js';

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
const on = { metrikler: { tekrar: 5, hiz_ort: 15.7, hava: 0.4 }, kareHizi: 30 };
assert.deepEqual(kiyasla(on, 10), { tekrar: 5 });
assert.deepEqual(kiyasla(on, 29), on.metrikler);
assert.deepEqual(kiyasla(undefined, 30), {});
console.log('OK — ai ölçüm kaydı');
