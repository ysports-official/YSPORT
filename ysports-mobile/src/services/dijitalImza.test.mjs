import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { sha256 } from './sha256.js';
import { imzaDogrula, imzaKaydi, imzaKimligi } from './dijitalImza.js';
import { BELGELER, SOZLESMELER } from '../data/legalTexts.js';

test('özet, Node ile her uzunlukta aynı', () => {
  for (let n = 0; n < 200; n++) { const m = 'ağşİ€😀x'.repeat(n).slice(0, n).replace(/[\ud800-\udfff]/g, 'q'); assert.equal(sha256(m), createHash('sha256').update(m).digest('hex'), String(n)); }
  for (const b of [...Object.values(BELGELER), ...Object.values(SOZLESMELER).filter(Boolean)]) {
    const o = createHash('sha256').update(b.metin).digest('hex');
    assert.equal(sha256(b.metin), o); assert.equal(o.slice(0, 8), b.surum, 'sürüm = metnin özeti');
  }
});
const G = { uid: 'u1', rol: 'sporcu', belge: { anahtar: 'sporcu', surum: 's1' }, metin: 'Madde 1', ad: ' Ali  Kaya ', imza: 'M 1 1 L 2 2', cihaz: 'android 34', kucuk: false };
test('sağlam imza doğrulanır', () => {
  const k = imzaKaydi(G);
  assert.equal(k.ad, 'Ali Kaya'); assert.match(k.kod, /^[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
  assert.equal(imzaDogrula(k, 'Madde 1'), 'gecerli'); assert.equal(imzaDogrula(k, 'Madde 2'), 'metinDegisti');
  assert.equal(imzaKimligi('u1', 'sporcu', 's1'), 'u1_sporcu_s1');
});
test('imzadan sonra değişen her alan yakalanır', () => {
  const k = imzaKaydi(G);
  for (const [a, d] of [['ad', 'Veli Kaya'], ['surum', 's2'], ['imza', 'M 9 9'], ['uid', 'u2'], ['belge', 'kulup'], ['metinOzeti', 'x'], ['kod', 'AAAA-BBBB-CCCC'], ['ozet', 'ff']]) assert.equal(imzaDogrula({ ...k, [a]: d }, 'Madde 1'), 'bozuk', a);
  assert.equal(imzaDogrula(null), 'bozuk');
});
test('eksik imza kaydedilmez', () => {
  for (const e of [{ ad: 'Ali' }, { ad: '' }, { imza: '' }, { metin: '' }]) assert.throws(() => imzaKaydi({ ...G, ...e }));
  assert.equal(imzaKaydi({ ...G, ad: 'A|B C' }).ad, 'A B C', 'ayraç ada giremez');
  assert.equal(imzaKaydi({ ...G, kucuk: undefined }).cocuk, true, 'yaşı bilinmeyen çocuk sayılır');
});
