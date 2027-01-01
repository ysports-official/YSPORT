import assert from 'node:assert';
import { sistemBildirimleri, aktiviteBildirimleri, duyuruBildirimleri } from './bildirimKurallari.js';
const belgeler = [{ anahtar: 'sporcu', baslik: 'Sporcu Sözleşmesi', surum: 2 }, { anahtar: 'aydinlatma', baslik: 'Aydınlatma', surum: 1 }];
const l = sistemBildirimleri({ role: 'sporcu', user: { isMinor: true, consentStatus: 'pending', imzalar: { sporcu: { surum: 1, kod: 'A' }, aydinlatma: { surum: 1, kod: 'A' } } },
  sporcu: {}, videolar: [{ id: 'a', title: 'Sprint', reviewStatus: 'rejected' }, { id: 'b', title: 'Atlama', reviewStatus: 'approved' }], belgeler });
assert.deepStrictEqual(l.map((x) => x.id), ['veli', 'imza-sporcu', 'v-a', 'kart', 'v-b']);
assert.ok(l.find((x) => x.id === 'imza-sporcu').baslik.includes('güncellendi'));
// Yetişkin sponsor: veli/kart/video yok, yalnız imza
const s = sistemBildirimleri({ role: 'sponsor', user: { isMinor: false }, belgeler });
assert.deepStrictEqual(s.map((x) => x.id), ['imza-sporcu', 'imza-aydinlatma']);
// Aktivite: kendi ve engellenen çıkar, yeni önce
const a = aktiviteBildirimleri([
  { id: 1, tur: 'yeni_video', sporcuUid: 'ben', ms: 5 }, { id: 2, tur: 'yeni_video', sporcuUid: 'x', ms: 1 },
  { id: 3, tur: 'yeni_video', sporcuUid: 'engel', ms: 9 }, { id: 4, tur: 'yeni_video', sporcuUid: 'y', ms: 3 }], { uid: 'ben', engelliler: ['engel'] });
assert.deepStrictEqual(a.map((x) => x.id), [4, 2]);
// Duyuru: yalnız kendi kulübü, ili ve dalı; dalı yazılmamış federasyon duyurusu ve başkaları çıkar, yeni önce
const D = [
  { id: 1, kulupUid: 'k', kulup: 'Işık SK', baslik: 'Antrenman', metin: '18.00', ms: 5 },
  { id: 2, kulupUid: 'z', kulup: 'Başka SK', baslik: 'X', metin: 'x', ms: 9 },
  { id: 3, scope: 'il', il: 'İzmir', text: 'Seçmeler', ms: 7 },
  { id: 4, scope: 'il', il: 'Ankara', text: 'Seçmeler', ms: 8 },
  { id: 5, fedUid: 'f', metin: 'Genel', ms: 10 },
];
assert.deepStrictEqual(duyuruBildirimleri(D, { kulup: ' ışık  sk', il: 'izmir' }).map((x) => x.id), ['d-3', 'd-1']);
const fd = duyuruBildirimleri([...D, { id: 8, fedUid: 'f', sporDali: 'Judo', federasyon: 'Judo Federasyonu', metin: 'Seçme', ms: 1 }, { id: 9, fedUid: 'g', sporDali: 'Yüzme', metin: 'x' }], { dal: 'Judo' });
assert.deepStrictEqual(fd.map((x) => [x.id, x.baslik]), [['d-8', 'Judo Federasyonu']], 'yalnız kendi dalının federasyonu');
assert.deepStrictEqual(duyuruBildirimleri(D, {}), [], 'kulübü ve ili boş sporcuya duyuru düşmez');
assert.deepStrictEqual(duyuruBildirimleri([{ id: 6, kulupUid: 'q', kulup: '', metin: 'a' }], { kulup: '' }), []);
// Sponsorluk: başkasına duyurulur, tutar sızmaz; sporcu kendi teklifini Hesabım'da görür
const sp = aktiviteBildirimleri([{ id: 7, tur: 'sponsorluk', sporcuUid: 'x', sporcuAdi: 'Ali', sponsorAdi: 'ABC', miktar: '5000', ms: 2 }, { id: 8, tur: 'baska', sporcuUid: 'x' }], { uid: 'ben' });
assert.deepStrictEqual(sp.map((x) => x.id), [7]);
assert.ok(sp[0].baslik.includes('Ali sponsor desteği aldı') && !JSON.stringify(sp).includes('5000'));
const tk = (t, isMinor) => sistemBildirimleri({ role: 'sporcu', user: { isMinor }, teklifler: [{ id: 1, sponsorAdi: 'ABC', ...t }] }).find((x) => x.id === 't-1');
assert.equal(tk({}, false).onem, 'uyari');
assert.ok(tk({}, true).alt.includes('velinle') && tk({ durum: 'kabul', yatirimGeldi: true }, false).alt.startsWith('Yalnız'));
console.log('OK — bildirimKurallari');
