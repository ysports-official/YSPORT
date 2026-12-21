import assert from 'node:assert';
import { sistemBildirimleri, aktiviteBildirimleri } from './bildirimKurallari.js';
const belgeler = [{ anahtar: 'sporcu', baslik: 'Sporcu Sözleşmesi', surum: 2 }, { anahtar: 'aydinlatma', baslik: 'Aydınlatma', surum: 1 }];
const l = sistemBildirimleri({ role: 'sporcu', user: { isMinor: true, consentStatus: 'pending', imzalar: { sporcu: { surum: 1 }, aydinlatma: { surum: 1 } } },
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
console.log('OK — bildirimKurallari');
