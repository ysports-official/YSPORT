import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HEDEF, KURALLAR, VAKALAR, VELI_MESAJI, buyumeDenetle, esles, oncelik, say, tahmin } from './buyumeAjani.js';
import { tercihineUygun, tercihVar } from './ajanKurallari.js';
import { bugunIsleri, veliBekliyor } from './bugunKurallari.js';

const simdi = Date.parse('2026-12-28T10:00:00Z'), GUN = 864e5;
const s = (id, x = {}) => ({ id, fullName: `S ${id}`, visibility: 'public', isMinor: false, sporDali: 'Futbol', sehir: 'Ordu', ...x });
const o = (id, x = {}) => ({ id, rol: 'sporcu', cocuk: true, onay: 'pending', atMs: simdi - 5 * GUN, ...x });
const t = (id, x = {}) => ({ id, firmaAdi: `F ${id}`, branslar: ['Futbol'], iller: ['Ordu'], istenmeyenBranslar: [], ...x });
const kod = (v) => buyumeDenetle({ simdi, hafta: '2026-12-28', ...v }).map((b) => b.kod);

test('tercih: yazılan her şart tutmalı', () => {
  assert.ok(tercihineUygun(t('a'), s('1')));
  assert.ok(!tercihineUygun(t('a'), s('1', { sehir: 'Rize' })));
  assert.ok(!tercihineUygun(t('a'), s('1', { sporDali: 'Boks' })));
  assert.ok(tercihineUygun(t('a', { iller: [] }), s('1', { sehir: 'Rize' })));
  assert.ok(tercihineUygun(t('a', { branslar: ['İzcilik'], iller: ['Iğdır'] }), s('1', { sporDali: 'izcilik', sehir: 'IĞDIR' })));
  assert.ok(!tercihineUygun(t('a', { branslar: [], iller: [], istenmeyenBranslar: ['Boks'] }), s('1', { sporDali: 'Boks' })));
  assert.ok(!tercihineUygun(t('a', { branslar: [] }), s('1', { sporDali: '' })));
  assert.ok(!tercihVar({}) && !tercihVar(null) && !tercihineUygun({}, s('1')) && !tercihineUygun(null, s('1')));
});
test('onaysız çocuk hiçbir sayıda görünür ya da eşleşmiş sayılmaz', () => {
  const v = { sporcular: [s('1', { isMinor: true, consentStatus: 'pending' }), s('2', { isMinor: undefined }), s('3', { visibility: 'restricted' })], tercihler: [t('a')] };
  assert.equal(say(v).gorunur, 0); assert.equal(esles(v)[0].uyan, 0);
  v.sporcular[0].consentStatus = 'approved';
  assert.equal(esles(v)[0].uyan, 1);
});
test('sayım: aynı kişi iki kez sayılmaz', () => {
  assert.deepEqual(say({ ozetler: [o('1'), o('2', { cocuk: false, onay: '' }), o('f', { rol: 'sponsor' }), o('k', { rol: 'kulup' })], sporcular: [s('2'), s('3', { sehir: '' })], tercihler: [t('f'), t('g', { branslar: [], iller: [] })] }),
    { sporcu: 3, veli: 1, gorunur: 2, hazir: 1, sponsor: 2, tercihli: 1 });
});
test('denetçi bulguları', () => {
  assert.deepEqual(kod({}), []);
  assert.deepEqual(kod({ ozetler: [o('1')] }), ['VELI_GECIKTI']);
  assert.deepEqual(kod({ ozetler: [o('1', { atMs: simdi - GUN }), o('2', { onay: 'approved' }), o('3', { cocuk: false })] }), []);
  assert.deepEqual(kod({ sporcular: [s('1', { sporDali: '' })] }), ['KART_EKSIK']);
  assert.deepEqual(kod({ ozetler: [o('f', { rol: 'sponsor' })] }), ['SPONSOR_TERCIHSIZ']);
  assert.deepEqual(kod({ ozetler: [o('f', { rol: 'sponsor' })], tercihler: [t('f')] }), ['SPONSOR_ESSIZ']);
  assert.deepEqual(kod({ ozetler: [o('f', { rol: 'sponsor' })], tercihler: [t('f')], sporcular: [s('1')] }), []);
  assert.deepEqual(kod({ haftalar: [{ id: '2026-12-21', gorunur: 2 }], sporcular: [s('1')] }), ['AZALDI']);
  assert.deepEqual(kod({ haftalar: [{ id: '2026-12-28', gorunur: 2 }], sporcular: [s('1')] }), []);   // bu haftanın kendisi
});
test('bekleyen çocuğun adı bulguya düşmez', () => {
  const b = buyumeDenetle({ simdi, ozetler: [o('cocukuid')], kocler: [{ il: 'Ordu', sayilar: { veli: 1 } }] });
  assert.ok(b[0].nerede.includes('Ordu 1') && !JSON.stringify(b).includes('cocuk'));
});
test('öncelik en çok takılan adımdır', () => {
  const z = { sporcu: 5, veli: 0, gorunur: 5, hazir: 5, sponsor: 0, tercihli: 0 };
  assert.match(oncelik({ ...z, sporcu: 0 }), /ilk sporcu/);
  assert.match(oncelik({ ...z, veli: 3 }), /veli onayı: 3/);
  assert.match(oncelik({ ...z, hazir: 3, veli: 1 }), /kart bilgisi: 2/);
  assert.match(oncelik(z), /5 sporcu kaldı/);
  assert.match(oncelik({ ...z, hazir: 10 }), /3 sponsor kaldı/);
  assert.match(oncelik({ ...z, hazir: 10, sponsor: 3 }), /tamam/);
});
test('her kuralın vakası var', () => {
  const v = new Set(VAKALAR.flatMap((x) => x.beklenen));
  assert.deepEqual(Object.keys(KURALLAR).filter((k) => !v.has(k)), []);
});
test('tahmin: azalan, çok yavaş ve sayısı eksik haftalar', () => {
  const h = (id, hazir) => ({ id, hazir }), b = '2026-12-28';
  assert.match(tahmin([h('2026-12-14', 9)], { hazir: 7 }, b), /2 azaldı/);
  assert.match(tahmin([h('2026-11-30', 3.9)], { hazir: 4 }, b), /bir yıldan/);
  assert.equal(tahmin([h('2026-12-21', undefined)], { hazir: 4 }, b), '');
});
test('tahmin yalnız ölçülen hızdan çıkar', () => {
  const h = (id, hazir) => ({ id, hazir }), b = '2026-12-28';
  assert.equal(tahmin([], { hazir: 2 }, b), '');
  assert.equal(tahmin([h(b, 1)], { hazir: 2 }, b), '');
  assert.match(tahmin([h('2026-12-14', 2)], { hazir: 4 }, b), /6 haftada/);
  assert.match(tahmin([h('2026-12-14', 4)], { hazir: 4 }, b), /artmadı/);
  assert.equal(tahmin([h('2026-12-14', 2)], { hazir: HEDEF.sporcu }, b), '');
  assert.match(tahmin([h('2026-01-05', 0), h('2026-11-30', 4), h('2026-12-07', 4), h('2026-12-14', 4), h('2026-12-21', 4)], { hazir: 4 }, b), /Son 4 haftada/);
});
test('kulübe veli hatırlatması', () => {
  assert.ok(veliBekliyor({}) && veliBekliyor({ isMinor: true, consentStatus: 'revoked' }) && !veliBekliyor({ isMinor: false }) && !veliBekliyor({ consentStatus: 'approved' }));
  const k = { onayli: true, kulupAdi: 'A', sehir: 'Ordu' };
  assert.equal(bugunIsleri({ role: 'kulup', kurum: k, veli: 2 })[0].hedef.params.filtre, 'veli');
  for (const veli of [0, null]) assert.equal(bugunIsleri({ role: 'kulup', kurum: k, veli }).length, 0);
  assert.equal(bugunIsleri({ role: 'federasyon', kurum: { onayli: true, fedAdi: 'F', sporDali: 'x' }, veli: 2 }).length, 0);
  assert.ok(VELI_MESAJI.length < 500);
});
