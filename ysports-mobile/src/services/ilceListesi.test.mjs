import assert from 'node:assert';
import { ILCELER } from '../data/ilceler.js';
import { ILLER } from './kartKurallari.js';
import { ILCE_YOK, ilceBul, ilcelereBol } from './ilceListesi.js';
assert.deepStrictEqual([...ILLER].filter((i) => !ILCELER[i]), []);
assert.equal(Object.keys(ILCELER).length, 81);
assert.equal(Object.values(ILCELER).flat().length, 973);
for (const [il, l] of Object.entries(ILCELER)) { assert.equal(new Set(l).size, l.length, il); for (const i of l) assert.equal(ilceBul(il, i.toLocaleUpperCase('tr-TR')), i); }
assert.equal(ilceBul('Samsun', ' atakum '), 'Atakum');
assert.equal(ilceBul('Sivas', 'Merkez'), 'Sivas');
assert.equal(ilceBul('Samsun', 'merkez'), '');      // Samsun'un merkez adlı ilçesi yok
assert.equal(ilceBul('Samsun', 'Kadıköy'), '');
assert.equal(ilceBul('', ''), '');
const K = [{ kulupAdi: 'Işık SK', sehir: 'Samsun', ilce: 'Atakum', onayli: true }, { kulupAdi: 'Işık SK', sehir: 'Ordu', ilce: 'Ünye', onayli: true },
  { kulupAdi: 'Yeni SK', sehir: 'Samsun', ilce: 'Canik', onayli: true }, { kulupAdi: 'Onaysız', sehir: 'Samsun', ilce: 'Bafra', onayli: false }, { kulupAdi: 'Uydurma', sehir: 'Samsun', ilce: 'Kadıköy', onayli: true }];
const S = [{ id: 1, sehir: 'Samsun', kulup: null }, { id: 2, sehir: 'Samsun', kulup: 'Yeni SK' }, { id: 3, sehir: 'Samsun', kulup: 'ışık  sk' }, { id: 4, il: 'Samsun', kulup: 'Işık SK' },
  { id: 5, sehir: 'Samsun', kulup: 'Onaysız' }, { id: 6, sehir: 'Samsun', kulup: 'Uydurma' }];
assert.deepStrictEqual(ilcelereBol(S, K).map((g) => [g.baslik, g.data.map((s) => s.id)]), [['Atakum', [3, 4]], ['Canik', [2]], [ILCE_YOK, [1, 5, 6]]]);
const cok = ilcelereBol([...S, { id: 7, sehir: 'Ordu', kulup: 'Işık SK' }, { id: 8 }], K);
assert.deepStrictEqual(cok.map((g) => g.baslik), [`İli yazılmamış · ${ILCE_YOK}`, 'Ordu · Ünye', 'Samsun · Atakum', 'Samsun · Canik', `Samsun · ${ILCE_YOK}`]);
assert.equal(cok.reduce((n, g) => n + g.data.length, 0), 8, 'hiçbir sporcu listeden düşmez');
assert.deepStrictEqual(ilcelereBol(), []);
console.log('OK — ilceListesi');
