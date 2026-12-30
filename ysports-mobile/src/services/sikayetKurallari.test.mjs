import assert from 'node:assert';
import { acilMi, sikayetSirala, sikayetSuresi } from './sikayetKurallari.js';
const S = 3600000;
assert.deepEqual(sikayetSirala([{ id: 1, sebep: 'diger', ms: 1 }, { id: 2, sebep: 'cocuk_guvenligi', ms: 9 }, { id: 3, sebep: 'sahte', ms: 0 }]).map((x) => x.id), [2, 3, 1]);
assert.equal(sikayetSuresi(0, 0).yazi, 'Karar için 48 saat kaldı');
assert.equal(sikayetSuresi(0, 47.5 * S).yazi, 'Karar için 1 saat kaldı');
assert.equal(sikayetSuresi(0, 48 * S).gecti, true);
assert.equal(sikayetSuresi(0, 50 * S).yazi, 'Süre 2 saat önce doldu');
assert.equal(sikayetSuresi(0, 48.2 * S).yazi, 'Süre yeni doldu');
assert.equal(sikayetSuresi(5 * S, 0).yazi, 'Karar için 48 saat kaldı', 'telefonun saati geri');
for (const ms of [undefined, NaN]) assert.deepEqual(sikayetSuresi(ms, 0), { gecti: true, yazi: 'Tarihi okunamıyor, hemen bak' });
// Sebep "Diğer" seçilmiş olsa da çocuk ve can güvenliği öne alınır.
for (const aciklama of ['Bu çocuk 12 yaşında', 'Küçük kıza yazıyor', '13 yaşındaki sporcuya mesaj atıyor', 'Kendine zarar vereceğini yazmış', 'İNTİHAR EDECEĞİNİ SÖYLÜYOR', 'Ölmek istiyorum yazmış', 'Reşit olmayan birinin görüntüsü',
  'Buluşmak istiyor, kızım 14 yaşında', 'İstismar var', 'COCUGUN YUZU GORUNUYOR', '18 yaşından küçük biri', 'Oğlumun videosu izinsiz', 'Yeğenim ortaokula gidiyor', 'Lise öğrencisi, 16 yaşında', 'Tehdit ediyor, seni öldüreceğim dedi']) assert.ok(acilMi({ sebep: 'diger', aciklama }), aciklama);
for (const aciklama of ['', undefined, 'Müziği telifli', 'Sahte ölçüm girmiş', 'Küçük bir hata var', '25 yaşında biri ama yanlış dal yazmış', 'Bana hakaret etti', 'Büyük salonda çekilmiş', 'Kızgın bir yorum', '2018 yılındaki video', 'Oğlak burcu yazmış', 'Puanı 16 fazla']) assert.ok(!acilMi({ sebep: 'diger', aciklama }), aciklama);
const sirala = (...l) => sikayetSirala(l.map(([sebep, ms, aciklama], id) => ({ id, sebep, ms, aciklama }))).map((x) => x.id);
assert.deepEqual(sirala(['cinsel', 1], ['cocuk_guvenligi', 9]), [1, 0]);
assert.deepEqual(sirala(['sahte', 1], ['cinsel', 9]), [1, 0]);
assert.deepEqual(sirala(['sahte', 5], ['sahte', NaN], ['sahte', 1]), [1, 2, 0], 'tarihi okunamayan en eski sayılır');
console.log('OK — şikâyet kuyruğu');
