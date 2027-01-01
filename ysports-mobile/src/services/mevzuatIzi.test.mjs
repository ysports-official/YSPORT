import assert from 'node:assert/strict';
import test from 'node:test';
import { bizimMaddeler, degisenMaddeler, maddeMetinleri, maddeNolari } from './mevzuatIzi.js';

test('madde numarası yazıdan çıkar', () => {
  assert.deepEqual(maddeNolari('12, 14 ve 15'), ['12', '14', '15']);
  assert.deepEqual(maddeNolari('10/1-b'), ['10']); assert.deepEqual(maddeNolari('ek 4/7'), ['ek 4']);
  assert.ok(bizimMaddeler('medeni').includes('345'));
});
test('maddeler ayrılır, dipnot numarası izi bozmaz', () => {
  const a = maddeMetinleri('<p>Madde 14- Küçük</p><p>ikinci satır[19]</p><p>Ek Madde 4 – Sosyal</p><p>Madde 15- Son</p>');
  assert.equal(a['14'], 'Madde 14- Küçük\nikinci satır'); assert.ok(a['ek 4']); assert.ok(a['15']);
  assert.equal(maddeMetinleri('<p>Madde 14- Küçük</p><p>ikinci satır[20]</p>')['14'], a['14']);
  const b = maddeMetinleri('<p>I. Genel kural MADDE 12- Şekil</p><p>GEÇİCİ MADDE 2- Ek</p>'); assert.ok(b['12'] && b['geçici 2']);
});
test('yalnız bizim maddemiz değişince haber verilir; bulunamayan madde değişti sayılır', () => {
  assert.deepEqual(degisenMaddeler(['14'], { 14: 'x', 99: 'a' }, { 14: 'x', 99: 'b' }), []);
  assert.deepEqual(degisenMaddeler(['14', '24'], { 14: 'x', 24: 'y' }, { 14: 'z' }), ['14', '24']);
  assert.deepEqual(degisenMaddeler(['14'], undefined, { 14: 'x' }), ['14']);
});
