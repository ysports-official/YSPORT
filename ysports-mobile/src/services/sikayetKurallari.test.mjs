import assert from 'node:assert';
import { sikayetSirala, sikayetSuresi } from './sikayetKurallari.js';
const S = 3600000;
assert.deepEqual(sikayetSirala([{ id: 1, sebep: 'diger', ms: 1 }, { id: 2, sebep: 'cocuk_guvenligi', ms: 9 }, { id: 3, sebep: 'sahte', ms: 0 }]).map((x) => x.id), [2, 3, 1]);
assert.equal(sikayetSuresi(0, 0).yazi, 'Karar için 48 saat kaldı');
assert.equal(sikayetSuresi(0, 47.5 * S).yazi, 'Karar için 1 saat kaldı');
assert.equal(sikayetSuresi(0, 48 * S).gecti, true);
assert.equal(sikayetSuresi(0, 50 * S).yazi, 'Süre 2 saat önce doldu');
console.log('OK — şikâyet kuyruğu');
