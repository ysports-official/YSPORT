// node src/services/kesifKurallari.test.mjs
import assert from 'node:assert';
import { kesifKarti, kesifAra, kesifOzeti, kriterUyar, kesifSorgusu, haftalikListe, kriterTemizle, kayittanOlcum } from './kesifKurallari.js';

const simdi = new Date('2026-12-26');
const yetiskin = { visibility: 'public', isMinor: false, fullName: 'Ali Yılmaz', sporDali: 'Futbol', sehir: 'Samsun', dogumYili: '2005', mevki: 'Forvet',
  kilo: 70, boy: 180, uyku: 6, agri: 3, nabiz: 60, saglik: { not: 'diz' }, telefon: '555', email: 'a@x', birthDate: '2005-03-01', kulup: 'A',
  kesifOzet: { sprint_10: { deger: 1.82, onayli: true }, cmj: { deger: 41, onayli: false }, kilo: { deger: 70 } } };
const cocukOnaysiz = { ...yetiskin, isMinor: true, consentStatus: 'pending', fullName: 'Can', birthDate: '2012-01-01' };
const cocukOnayli = { ...cocukOnaysiz, consentStatus: 'approved', fullName: 'Efe', kesifOzet: { sprint_10: { deger: 1.95, onayli: false } } };
const kapali = { ...yetiskin, visibility: 'restricted', fullName: 'Gizli' };
const yasBilinmez = { visibility: 'public', fullName: 'Bilinmez', sporDali: 'Futbol' };   // isMinor yok → çocuk sayılır

// Görünürlük: sponsor kuralının aynısı
assert.equal(kesifKarti('k', kapali), null);
assert.equal(kesifKarti('c', cocukOnaysiz), null, 'veli onayı olmayan çocuk görünmez');
assert.equal(kesifKarti('b', yasBilinmez), null, 'yaşı bilinmeyen çocuk sayılır');
assert.ok(kesifKarti('e', cocukOnayli).cocuk);

// Sağlık / kilo / iletişim / doğum tarihi hiçbir zaman yok
const kart = kesifKarti('a', yetiskin, simdi);
const json = JSON.stringify(kart);
for (const yasak of ['kilo', 'boy', 'uyku', 'agri', 'nabiz', 'saglik', 'telefon', 'email', 'birthDate', 'kulup', '555', 'diz']) assert.ok(!json.includes(yasak), yasak);
assert.deepEqual(Object.keys(kart.olcum), ['sprint_10', 'cmj']);
assert.equal(kart.yas, 21); assert.equal(kart.mevki, 'Forvet');

// Eşik süzgeci: 10 m < 1,9 sn
const kayit = [['a', yetiskin], ['c', cocukOnaysiz], ['e', cocukOnayli], ['k', kapali]];
assert.deepEqual(kesifAra(kayit, { esik: { sprint_10: 1.9 } }, simdi).map((c) => c.id), ['a']);
assert.deepEqual(kesifAra(kayit, { esik: { sprint_10: 2.0 } }, simdi).map((c) => c.id), ['a', 'e'], 'hızlı önce');
assert.deepEqual(kesifAra(kayit, { yasEnCok: 16 }, simdi).map((c) => c.id), ['e']);
assert.deepEqual(kesifAra(kayit, { mevki: 'Kaleci' }, simdi), []);
// Mevki yalnız futbolda: dalını değiştiren sporcunun eski mevkisi görünmez, başka dalda süzülmez
assert.equal(kesifKarti('x', { ...yetiskin, sporDali: 'Judo' }, simdi).mevki, '');
assert.equal(kriterTemizle({ brans: 'Judo', mevki: 'Kaleci' }).mevki, '');
assert.equal(kriterTemizle({ brans: 'Futbol', mevki: 'Kaleci' }).mevki, 'Kaleci');
assert.deepEqual(kesifAra(kayit, { esik: { cmj: 40 } }, simdi).map((c) => c.id), ['a']);
assert.deepEqual(kesifAra(kayit, { esik: { cmj: 40 }, yalnizOnayli: true }, simdi), [], 'onaysız ölçüm sayılmaz');
assert.equal(kriterUyar(kesifKarti('e', cocukOnayli, simdi), { esik: { cmj: 1 } }), false, 'ölçümü olmayan eşiği geçemez');
assert.equal(kriterUyar(kart, { il: 'İzmir' }), false);

// Sorgu: visibility kural gereği ilk şart
assert.deepEqual(kesifSorgusu({ brans: 'Futbol', il: 'Samsun' }), [['visibility', '==', 'public'], ['sporDali', '==', 'Futbol'], ['sehir', '==', 'Samsun']]);

// Özet: onaylı tercih, olanaksız değer atılır, saha testi ve AI ölç ikisi de okunur
assert.deepEqual(kesifOzeti([
  { test: 'sprint_10', deger: 1.7 }, { test: 'sprint_10', deger: 1.85, onaylayan: 'kA' }, { test: 'sprint_10', deger: 0.5 },
  { kaynak: 'ai_kamera', metrikler: { cmj: 38, ucus: 0.55 } }, { kaynak: 'ai_kamera', metrikler: { cmj: 300 } }, { test: 'kilo', deger: 70 },
]), { sprint_10: { deger: 1.85, onayli: true }, cmj: { deger: 38, onayli: false } });
assert.deepEqual(kayittanOlcum(null), []);

// Haftalık: yeniler önce
const h = haftalikListe(kayit, { esik: { sprint_10: 2.0 } }, ['a'], 20, simdi);
assert.deepEqual(h.map((c) => [c.id, c.yeni]), [['e', true], ['a', false]]);

// Kriter temizliği
assert.deepEqual(kriterTemizle({ brans: ' Futbol ', esik: { sprint_10: '1,9', kilo: 70, cmj: 'x' }, yasEnAz: '12', mevki: 'Hakem', kotu: 1 }),
  { brans: 'Futbol', il: '', mevki: '', yasEnAz: 12, yasEnCok: null, esik: { sprint_10: 1.9 }, yalnizOnayli: false });
console.log('kesifKurallari: tamam');
