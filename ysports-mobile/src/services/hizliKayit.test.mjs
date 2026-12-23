import assert from 'node:assert';
import { sayilariCevir as c, sporcuBul, kayitlariDenetle as d } from './hizliKayit.js';
for (const [a, b] of [
  ['elif otuz metreyi dört elli iki koştu', 'elif 30 metreyi 4,52 koştu'],
  ['zeynep on metre bir doksan sekiz', 'zeynep 10 metre 1,98'],
  ['servisi yüz kırk iki attı', 'servisi 142 attı'],
  ['iki yüz altmış sekiz santim', '268 santim'],
  ['yirmi metre üç virgül on bir', '20 metre 3,11'],
  ['altı metre kırk attı', '6,40 attı'],
  ['skuat otuz altı buçuk', 'skuat 36,5'],
  ['otuz metre dört sıfır beş', '30 metre 4,05'],
  ['on bir seksen beş', '11,85'],
  ['kırk iki buçuk, yok kırk üç buçuk', '42,5, yok 43,5'],
  ['otuz, kırk', '30, 40'],
  ['Elif 30 metre 4,52', 'Elif 30 metre 4,52'],
]) assert.equal(c(a), b);
const l = ['Ahmet Demir', 'Ahmet Kaya', 'Elif Şahin', 'İrem Doğan'].map((ad, id) => ({ id, ad }));
assert.equal(sporcuBul('Elif', "Elif'in 30 metresi 4,52", l).id, 2);
assert.equal(sporcuBul('irem', 'irem blok 250', l).id, 3);
assert.equal(sporcuBul('Elif Sahin', 'elif sahin 4,5', l).id, 2);
assert.equal(sporcuBul('Ahmet', 'Ahmet 4,52', l), null, 'iki Ahmet varsa seçim antrenörün');
assert.equal(sporcuBul('Ahmet Demir', 'Ahmet 4,52', l), null, 'model soyadı uydurursa kabul edilmez');
assert.equal(sporcuBul('Ahmet Kaya', 'Ahmet Kaya 4,52', l).id, 1);
assert.equal(sporcuBul('Burak', 'Burak 4,52', l), null);
const k = (test, deger, sporcu = 'Elif') => [{ sporcu, test, deger }];
assert.equal(d(k('sprint_30', 4.52), 'Elif 30 metre 4,52', l)[0].sporcu.id, 2);
assert.equal(d(k('sprint_30', 4.25), 'Elif 30 metre 4,52', l).length, 0, 'notta olmayan sayı');
assert.equal(d(k('sprint_30', 30), 'Elif 30 metrede iyiydi', l).length, 0, 'mesafe sonuç değildir');
assert.equal(d(k('servis_hizi', 900), 'Elif servis 900', l).length, 0, 'aralık dışı');
assert.equal(d(k('__proto__', 1), 'Elif 1', l).length, 0);
assert.equal(d(null, 'x', l).length, 0);
assert.equal(d(k('sprint_30', 4.52, 'Burak'), 'Burak 30 metre 4,52', l)[0].sporcu, null);
console.log('hizliKayit ok');
const { notuAyikla: n } = await import('./hizliKayit.js');
const ozet = (s) => n(s).map((k) => k.test + ':' + k.deger + (k.taraf === undefined ? '' : ':' + k.taraf)).join(' ');
for (const [a, b] of [
  ['30 metre 4,52, dikey 41, servis 142', 'sprint_30:4.52 cmj:41 servis_hizi:142'],
  ['otuz metre dört elli iki', 'sprint_30:4.52'],
  ['5 adım 10 metre', 'bes_adim:10'],
  ['30 metre 4,52 yok 4,62', 'sprint_30:4.62'],
  ['30 metreyi 4 kere koştum', ''],
  ['41 santim dikey', 'cmj:41'],
  ['sağ tek bacak dikey 21', 'tek_bacak_dikey:21:sag'],
  ['tek bacak dikey 21', 'tek_bacak_dikey:21:null'],
  ['5-10-5 5,03', 'pro_ceviklik:5.03'],
  ['beş on beş çeviklik dört doksan üç', 'pro_ceviklik:4.93'],
  ['yarın saat 18:30 30 metre testi', ''],
  ['smaç hızı 900', ''],
  ['servis 142, tek ayak 180', 'servis_hizi:142'],
  ['servis 142 tek ayak 180', 'servis_hizi:142'],
  ['dikey 41 cm, sonra 43', 'cmj:41 cmj:43'],
  ['30 metre 4,52 4,60 ve 4,48', 'sprint_30:4.52 sprint_30:4.6 sprint_30:4.48'],
]) assert.equal(ozet(a), b, a);
// Üretimdeki gibi baştan sona: 80 uydurma notta test ve değer (kişi hariç). "tepki" bilerek kapalı.
const { readFileSync } = await import('node:fs');
const setler = JSON.parse(readFileSync(new URL('../../scripts/gemma/notlar.json', import.meta.url), 'utf8'));
// Bir testte birkaç kişi: ekran tek kişinin kaydı, başkasının sonucu alınmaz; yalnız ilk sonuç gelir.
const TOPLU = /^(30 metre: Mehmet|dikey sıçramada emre|servis hızları can|20 metre: Kerem|squat jump murat)/;
for (const { notlar } of [setler.gelistirme, setler.son]) for (const [, not, bek] of notlar) {
  const f = (l) => l.map(([t, d]) => t + d).sort().join(' ');
  assert.equal(f(n(not).map((k) => [k.test, k.deger])), f((TOPLU.test(not) ? bek.slice(0, 1) : bek).filter((k) => k[1] !== 'tepki').map((k) => [k[1], k[2]])), not);
}
const { disaridaKalan: dk } = await import('./hizliKayit.js');
for (const [a, b] of [['3090 metre 4,52, dikey 41, tek ayak 180', '3090 4,52 180'], ['30 metre 4,52, dikey 41', ''], ['5-10-5 5,03', ''], ['servis 900', '900']]) assert.equal(dk(a, n(a)).join(' '), b, a);
const { testleriIsaretle: ti } = await import('./hizliKayit.js');
assert.deepEqual(ti('İrem 30 metreyi 4,52 koştu, dikeyde 41'), { not: 'İrem sprint_30 4,52 koştu, cmj 41', testler: ['sprint_30', 'cmj'] });
assert.deepEqual(ti('Bugün iyiydi'), { not: 'Bugün iyiydi', testler: [] });
