import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sinavlar } from './sinavlar.js';

test('bütün denetçiler sınavını geçer', () => {
  assert.equal(sinavlar().length, 10);
  for (const s of sinavlar()) { assert.ok(s.soru > 0, s.ad); assert.deepEqual(s.yanlis, [], s.ad); }
});
