import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KURALLAR, VAKALAR, adayOlustur, ilerlet, takip } from './sponsorEkibi.js';

const gun = '2026-12-15', G = (...l) => l.map(([d, g]) => ({ d, gun: g }));
const A = (ek) => ({ ad: 'ABC Gıda', il: 'Ordu', sektor: 'gida', iletisim: 'info@abc.com', durum: 'yeni', gecmis: G(['yeni', '2026-12-14']), ...ek });
const L = [A({ durum: 'istemiyor' }), A({ ad: 'Deniz Spor', iletisim: '0532 111 22 33' })];
const ekle = (v) => adayOlustur({ ad: 'Yeni Firma', sektor: 'gida', il: 'Ordu', iletisim: 'a@yeni.com', ...v }, L, gun);

test('her kuralın vakası var', () => {
  const v = new Set(VAKALAR.flatMap((x) => x.beklenen));
  assert.deepEqual(Object.keys(KURALLAR).filter((k) => !v.has(k)), []);
});
for (const [v, h] of [
  [{ ad: 'ABC Gıda Ltd. Şti.' }, /istemedi/], [{ ad: 'Abc Gıda San. ve Tic. A.Ş.' }, /istemedi/], [{ ad: 'ABC Gıda', il: 'ordu' }, /istemedi/], [{ ad: 'Başka Ad', iletisim: 'INFO@ABC.COM' }, /istemedi/],
  [{ ad: 'Deniz Spor Mağazası', iletisim: '+90 532 1112233' }, /zaten/], [{ ad: 'Deniz  Spor Limited Şirketi' }, /zaten/], [{ il: 'Ordo' }, /ilini/], [{ il: 'Almanya' }, /ilini/],
  [{ iletisim: 'bilmiyorum' }, /İletişime/], [{ iletisim: 'sonra sorarım' }, /İletişime/], [{ ad: '123' }, /adını/], [{ ad: '!!!' }, /adını/], [{ ad: 'Holiganbet' }, /avukat/], [{ ad: 'Votka Dünyası' }, /avukat/], [{ sektor: 'toString' }, /iş yaptığını/],
]) test(`eklenmez: ${JSON.stringify(v)}`, () => assert.throws(() => ekle(v), h));
for (const [v, b] of [
  [{}, {}], [{ il: 'ordu' }, { il: 'Ordu' }], [{ il: 'IĞDIR' }, { il: 'Iğdır' }], [{ iletisim: '' }, { iletisim: '' }], [{ iletisim: '444 0 123' }, {}], [{ iletisim: 'www.yeni.com' }, {}], [{ iletisim: '@yenifirma' }, {}],
  [{ ad: 'Yeni\n Firma' }, { ad: 'Yeni Firma' }], [{ ad: 'Deniz Spor', il: 'Rize' }, {}], [{ ad: 'ABC Gıda', il: 'Rize' }, {}], [{ ad: 'Deniz Spor Malzemeleri' }, {}], [{ ad: 'As Tic' }, {}],
]) test(`eklenir: ${JSON.stringify(v)}`, () => { const a = ekle(v), t = { ...v, ...b }; for (const k of Object.keys(t)) assert.equal(a[k], t[k]); });
test('adım: sakıncalı firmaya yazılmaz, hatırlatma yedi günden önce yapılmaz', () => {
  assert.throws(() => ilerlet(A({ ad: 'Süper Bahis' }), 'yazildi', gun), /avukat/);
  const y = (g) => A({ durum: 'yazildi', gecmis: G(['yazildi', g]) });
  assert.throws(() => ilerlet(y('2026-12-09'), 'hatirlatildi', gun), /yedi gün/); assert.equal(ilerlet(y('2026-12-08'), 'hatirlatildi', gun).durum, 'hatirlatildi');
});
test('takip: sakıncalı firma için mesaj hazırlanmaz, bozuk kayıt listeyi durdurmaz', () => {
  assert.equal(takip([A({ ad: 'Süper Bahis' })], [], gun)[0].mesaj, undefined);
  assert.equal(takip([A({ durum: 'kayitli', gecmis: undefined }), A()], [], gun).length, 2);
});
