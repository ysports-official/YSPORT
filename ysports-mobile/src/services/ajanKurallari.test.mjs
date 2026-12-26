// node src/services/ajanKurallari.test.mjs
import assert from 'node:assert';
import { kayitAjani, temsilciAjani, destekAjani, sponsorAjani, muhasebeAjani, payHesapla, karar } from './ajanKurallari.js';

const simdi = Date.parse('2026-12-26'), G = 864e5;
const sp = [
  ['a', { fullName: 'Ali', isMinor: false, visibility: 'public', sporDali: 'Futbol', sehir: 'Samsun', createdAt: simdi - 10 * G, kilo: 70 }],
  ['c', { fullName: 'Can', isMinor: true, consentStatus: 'pending', visibility: 'restricted', sporDali: 'Futbol', sehir: 'Samsun', createdAt: simdi - 5 * G }],
  ['e', { fullName: 'Efe', isMinor: true, consentStatus: 'approved', visibility: 'public', sporDali: 'Boks', sehir: 'İzmir', createdAt: simdi - 2 * G, onayDurumu: 'bekliyor' }],
  ['y', { fullName: 'Yeni', isMinor: false, createdAt: simdi - 2 * G }],
];

// Kayıt
const k = kayitAjani(sp, simdi);
assert.deepEqual(k.map((o) => o.anahtar), ['kayit_veli_c', 'kayit_eksik_y']);
assert.ok(k.every((o) => o.durum === 'bekliyor'));

// Temsilci: onaysız temsilciye görev yok; Samsun'da 2 ölçümsüz (a ölçümlü değil), İzmir'de 1 bekleyen + 1 ölçümsüz
const t = temsilciAjani([['tS', { il: 'Samsun', onayli: true }], ['tI', { il: 'İzmir', onayli: true }], ['tX', { il: 'Samsun', onayli: false }]], sp, { a: simdi - G }, simdi);
assert.deepEqual(t.map((o) => [o.veri.temsilci, o.veri.gorevler.length]), [['tS', 1], ['tI', 2]]);

// Destek: bilinen soru → taslak; para/hukuk ya da bilinmeyen → yöneticiye
assert.equal(destekAjani('s1', 'Çocuğumun veli onayı gelmedi').veri.yoneticiyeSor, false);
assert.equal(destekAjani('s2', 'Ödeme ne zaman yatacak?').veri.yoneticiyeSor, true);
assert.equal(destekAjani('s3', 'Uygulama mor renk olabilir mi').veri.yoneticiyeSor, true);
assert.equal(destekAjani('s4', 'Hesabımı silmek istiyorum, sözleşme ne olacak').veri.yoneticiyeSor, true, 'hukuk konusu');

// Sponsor: yalnız görünür sporcu (c veli onaysız), istenmeyen branş yok, sağlık yok
const s = sponsorAjani([['sp1', { firmaAdi: 'X', branslar: ['Futbol', 'Boks'], iller: ['Samsun'], istenmeyenBranslar: ['Boks'] }]], sp);
assert.deepEqual(s[0].veri.sporcular.map((x) => x.id), ['a']);
assert.ok(!JSON.stringify(s).includes('kilo'));
assert.match(s[0].metin, /TASLAĞI/);

// Muhasebe: iki seçenek, toplam korunur, karar yok
assert.deepEqual(payHesapla(10000, { kulup: true, temsilci: true }, 'sozlesme'), { sporcu: 8000, platform: 1200, kulup: 500, temsilci: 300 });
assert.deepEqual(payHesapla(10000, {}, 'sozlesme'), { sporcu: 8800, platform: 1200, kulup: 0, temsilci: 0 });
assert.deepEqual(payHesapla(10001, { kulup: true }, 'kod'), { sporcu: 7500, platform: 1001, kulup: 500, federasyon: 500, temsilci: 500 });
const m = muhasebeAjani([['o1', { tutarKurus: 10000, kulupUid: 'k' }], ['o2', { tutarKurus: -5 }]], '2026-12')[0];
assert.equal(m.veri.toplamKurus, 10000);
for (const sec of ['sozlesme', 'kod']) assert.equal(Object.values(m.veri[sec]).reduce((a, b) => a + b, 0), 10000);
assert.match(m.metin, /Para hareketi yapılmadı/);
assert.deepEqual(muhasebeAjani([], '2026-12'), []);

// Karar
assert.deepEqual(karar({ durum: 'bekliyor' }, true, 'ok'), { durum: 'onaylandi', yoneticiNotu: 'ok' });
assert.equal(karar({ durum: 'onaylandi' }, false), null, 'iki kez karar yok');
console.log('ajanKurallari: tamam');
