// node src/services/ajanKurallari.test.mjs
import assert from 'node:assert';
import { SSS, kayitAjani, temsilciAjani, destekAjani, sponsorAjani, muhasebeAjani, payHesapla, karar } from './ajanKurallari.js';

const simdi = Date.parse('2026-12-26'), G = 864e5;
const sp = [
  ['a', { fullName: 'Ali', isMinor: false, visibility: 'public', sporDali: 'Futbol', sehir: 'Samsun', createdAt: simdi - 10 * G, kilo: 70 }],
  ['c', { fullName: 'Can', isMinor: true, consentStatus: 'pending', visibility: 'restricted', sporDali: 'Futbol', sehir: 'Samsun', createdAt: simdi - 5 * G }],
  ['e', { fullName: 'Efe', isMinor: true, consentStatus: 'approved', visibility: 'public', sporDali: 'Boks', sehir: 'İzmir', createdAt: simdi - 2 * G, onayDurumu: 'bekliyor' }],
  ['y', { fullName: 'Yeni', isMinor: false, createdAt: simdi - 2 * G }],
  ['b', { fullName: 'Berk', isMinor: false, visibility: 'restricted', sporDali: 'Futbol', sehir: 'Samsun', createdAt: simdi - 10 * G }],
];

// Kayıt
const k = kayitAjani(sp, simdi);
assert.deepEqual(k.map((o) => o.anahtar), ['kayit_veli_c', 'kayit_eksik_y']);
assert.ok(k.every((o) => o.durum === 'bekliyor'));

// Temsilci: onaysız temsilciye görev yok; Samsun'da ölçümsüz yalnız b (a ölçümlü, c veli onaysız), İzmir'de 1 bekleyen + 1 ölçümsüz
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
assert.deepEqual(payHesapla(10000, { kulup: true, temsilci: true }), { sporcu: 7500, platform: 1000, kulup: 500, federasyon: 500, temsilci: 500 });
assert.deepEqual(payHesapla(10000, {}), { sporcu: 8500, platform: 1000, kulup: 0, federasyon: 500, temsilci: 0 });
assert.deepEqual(payHesapla(10001, { kulup: true }), { sporcu: 8001, platform: 1000, kulup: 500, federasyon: 500, temsilci: 0 });
const m = muhasebeAjani([['o1', { tutarKurus: 10000, kulupUid: 'k' }], ['o2', { tutarKurus: -5 }]], '2026-12')[0];
assert.equal(m.veri.toplamKurus, 10000);
assert.deepEqual(m.veri.paylar, { sporcu: 8000, platform: 1000, kulup: 500, federasyon: 500, temsilci: 0 });
assert.match(m.metin, /Para hareketi yapılmadı/);
assert.deepEqual(muhasebeAjani([], '2026-12'), []);

// Karar
assert.deepEqual(karar({ durum: 'bekliyor' }, true, 'ok'), { durum: 'onaylandi', yoneticiNotu: 'ok' });
assert.equal(karar({ durum: 'onaylandi' }, false), null, 'iki kez karar yok');
// Sınır durumlar
const Y = (ek) => ({ fullName: 'Ali', isMinor: false, sporDali: 'Futbol', sehir: 'Ordu', createdAt: simdi - 10 * G, ...ek });
for (const [ek, b] of [[{}, ''], [{ isMinor: true }, 'veli'], [{ isMinor: undefined, consentStatus: 'pending' }, 'veli'], [{ isMinor: true, consentStatus: 'revoked' }, ''], [{ isMinor: true, consentStatus: 'approved' }, ''], [{ sehir: ' ' }, 'eksik'], [{ isMinor: true, createdAt: simdi - 3 * G }, '']])
  assert.equal(kayitAjani([['a', Y(ek)]], simdi).map((o) => o.anahtar.split('_')[1]).join(), b, JSON.stringify(ek));
assert.match(kayitAjani([['a', Y({ isMinor: true, createdAt: undefined })]], simdi)[0].baslik, /hâlâ bekliyor/);
// Veli onayı gelmeyen çocuk için saha testi görevi yazılmaz; kaydının onaylanması yine istenir.
const gorev = (ek) => temsilciAjani([['t', { il: 'Ordu', onayli: true }]], [['a', Y(ek)]], {}, simdi)[0]?.veri.gorevler.length || 0;
assert.deepEqual([{}, { isMinor: true, consentStatus: 'pending' }, { isMinor: undefined }, { isMinor: true, consentStatus: 'approved' }, { isMinor: true, onayDurumu: 'bekliyor' }].map(gorev), [1, 0, 0, 1, 1]);
// Destek: [soru, taslağın SSS sırası; null = yöneticiye sorulur]
for (const [q, b] of [['Velim nasıl onay verecek?', 0], ['Kod gelmedi, veli onayı', 0], ['Hesabımı silmek istiyorum', 1], ['Üyeliğimi nasıl silerim', 1], ['Hesabı kalıcı olarak kapatmak', 1], ['Videomu yükleyemiyorum', 2], ['Sıçrama ölçümü nasıl yapılır', 3], ['Sprint testini nerede yaparım', 3], ['Şifremi unuttum', 4], ['GİRİŞ YAPAMIYORUM', 4],
  ['Hesap açamıyorum', null], ['Bildirimleri kapatmak istiyorum', null], ['Maç kaydımı silmek istiyorum', null], ['Silah sporu var mı', null], ['Hesabım çalındı', null], ['Sprintte dizim sakatlandı', null], ['Ölçümden önce hangi ilacı içeyim', null], ['Kreatin içeyim mi sıçrama artsın', null], ['Kilo vermem lazım, sprint için', null],
  ['Videoma tehdit yorumu geldi', null], ['Hocam bana vurdu, video var', null], ['Kendime zarar vermek istiyorum', null], ['Çocuğuma mesaj atan biri var', null], ['Video için kaç TL', null], ['Sponsorluk gelirimin vergisi', null], ['', null], [undefined, null]]) {
  const v = destekAjani('x', q).veri;
  assert.equal(v.yoneticiyeSor ? null : SSS.findIndex((x) => x.cevap === v.taslak), b, q);
}
console.log('ajanKurallari: tamam');
