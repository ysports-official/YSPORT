import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ajanDenetle } from './ajanDenetimi.js';
import { basDenetle, denetciSina } from './bolumDenetimi.js';

const simdi = 1e12, G = 864e5, once = (g) => simdi - g * G;
const T = (ek) => [{ id: 't', ad: 'Can', il: 'Ordu', onayli: true, onayMs: once(60), ...ek }], K = (ek) => [{ id: 't', il: 'Ordu', atMs: once(1), hedefler: [], gecmis: [], ...ek }];
const bos = [3, 3, 3].map((verilen) => ({ verilen, biten: 0 })), oy = (n, iyi) => Array.from({ length: n }, () => ({ bilgi: 'yok', iyi, atMs: once(1) }));
/** Bilinen durum ve denetçinin söylemesi gereken: buraya yeni vaka ekle. */
const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'okunamayan listeler', bilgiler: null, geri: null, destek: null, temsilciler: null, kocler: null, beklenen: [] },
  { ad: 'üç gündür cevapsız soru', destek: [{ soru: 'x', atMs: once(3) }], beklenen: ['SORU_BEKLIYOR'] },
  { ad: 'tarihi olmayan soru', destek: [{ soru: 'x' }], beklenen: ['SORU_BEKLIYOR'] },
  { ad: 'cevaplanmış soru', destek: [{ soru: 'x', cevap: 'y', atMs: once(9) }], beklenen: [] },
  { ad: 'tam iki gündür bekleyen soru', destek: [{ soru: 'x', atMs: once(2) }], beklenen: [] },
  { ad: 'düzgün temsilci', temsilciler: T(), kocler: K(), beklenen: [] },
  { ad: 'paneli hiç açmamış', temsilciler: T(), beklenen: ['TEMSILCI_SESSIZ'] },
  { ad: 'yeni onaylanmış', temsilciler: T({ onayMs: once(3) }), beklenen: [] },
  { ad: 'onaysız temsilci', temsilciler: T({ onayli: false }), beklenen: [] },
  { ad: 'ileri tarihli koç kaydı', temsilciler: T(), kocler: K({ atMs: simdi + 40 * G }), beklenen: ['TEMSILCI_SESSIZ'] },
  { ad: 'hedeften çok biten iş', temsilciler: T(), kocler: K({ hedefler: [{ hedef: 2, biten: 3 }] }), beklenen: ['PLAN_TUTARSIZ'] },
  { ad: 'sayı olmayan hedef', temsilciler: T(), kocler: K({ hedefler: [{ hedef: NaN, biten: 0 }] }), beklenen: ['PLAN_TUTARSIZ'] },
  { ad: 'eski ilin planı', temsilciler: T(), kocler: K({ il: 'Rize', hedefler: [{ hedef: 1, biten: 4 }], gecmis: bos }), beklenen: [] },
  { ad: 'denetçisi hata ve eksik bulmuş', temsilciler: T(), kocler: K({ denetim: { OLCUMSUZ_ONAY: 1, KART_EKSIK: 2 } }), beklenen: ['TEMSILCI_HATASI', 'TEMSILCI_EKSIGI'] },
  { ad: 'tanınmayan ve sıfır olan kod', temsilciler: T(), kocler: K({ denetim: { YOK: 3, KART_EKSIK: 0 } }), beklenen: [] },
  { ad: 'üç haftadır bitiremiyor', temsilciler: T(), kocler: K({ gecmis: bos }), beklenen: ['TEMSILCI_ZORLANIYOR'] },
  { ad: 'üç olumsuz oy', geri: oy(3, false), beklenen: ['COK_YARAMADI'] },
  { ad: 'iki olumsuz oy', geri: oy(2, false), beklenen: [] },
  { ad: 'yarı yarıya oy', geri: [...oy(3, false), ...oy(3, true)], beklenen: [] },
];
test('ajan denetçisi', () => assert.deepEqual(denetciSina(ajanDenetle, VAKALAR, { simdi }), []));

const b = (kod, nerede = 'x', seviye = 'hata') => ({ kod, seviye, baslik: kod, yap: '', nerede }), M = (...bulgular) => ({ ad: 'M', bulgular });
test('baş denetçi: iki bölümün aynı adlı kodu tek satırda karışmaz', () => {
  const { isler } = basDenetle([M(b('KAYIT_BOZUK', 'm'), b('KAYIT_BOZUK', 'n')), { ad: 'H', ekran: 'Hukuk', bulgular: [b('KAYIT_BOZUK', 'h')] }]);
  assert.deepEqual(isler.map((x) => [x.bolumAdi, x.yerler]), [['M', ['m', 'n']], ['H', ['h']]]);
});
test('baş denetçi: çocuk güvenliği hangi bölümden gelirse gelsin önce', () => {
  assert.equal(basDenetle([M(b('KASA')), { ad: 'K', bulgular: [b('YAS_CELISKI')] }]).isler[0].kod, 'YAS_CELISKI');
});
test('baş denetçi: emin değilken "sorun yok" demez', () => {
  for (const [bolumler, sinav] of [[[]], [[{ ad: 'M' }]], [[M(), { ad: 'H', okunamadi: true }]], [[M()], [{ ad: 'x', soru: 0, yanlis: [] }]], [[M()], [{ ad: 'x', soru: 3, yanlis: ['a'] }]]]) {
    const r = basDenetle(bolumler, sinav); assert.notEqual(r.seviye, 'iyi'); assert.notEqual(r.durum, 'Sorun bulunmadı');
  }
  assert.equal(basDenetle([M()], [{ ad: 'x', soru: 3, yanlis: [] }]).durum, 'Sorun bulunmadı');
});
