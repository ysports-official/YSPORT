import test from 'node:test';
import assert from 'node:assert/strict';
import { enIyiPencere, klipSuresi } from './otoEdit.js';

test('en hareketli pencereyi seçer', () => {
  const kareler = Array.from({ length: 80 }, (_, i) => ({ t: i / 10, puan: i >= 50 && i < 70 ? 0.9 : 0.01 }));
  assert.equal(enIyiPencere(kareler, 8, 2), 5);
});

test('kısa klipte kenarı aşmaz', () => {
  assert.equal(enIyiPencere([], 1.5, 2), 0);
  assert.ok(enIyiPencere([{ t: 7.9, puan: 1 }], 8, 3) <= 4.7 + 1e-9);
});

test('klip süresi 2–5 sn aralığında', () => {
  assert.equal(klipSuresi(1), 5);
  assert.equal(klipSuresi(20), 2);
  assert.ok(klipSuresi(5) > 4 && klipSuresi(5) <= 5);
});
