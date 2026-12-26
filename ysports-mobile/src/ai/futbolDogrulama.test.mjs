// node src/ai/futbolDogrulama.test.mjs — doğrulama betiğinin hesapları
import assert from 'node:assert';
import { oku, ozet, rapor, svg } from '../../scripts/futbolDogrulama.mjs';
const l = oku('sporcu,test,deneme,uygulama,referans\na,cmj,1,x,30\na,cmj,1,32,30\na,cmj,2,28,30\nb,sprint_10,1,1.90,1.85\n');
assert.equal(oku('sporcu;test;deneme;uygulama;referans\nb;sprint_10;1;1,90;1,85')[0].uygulama, 1.9, 'Excel biçimi');
assert.equal(l.length, 3);
const s = ozet(l.filter((o) => o.test === 'cmj'));
assert.equal(s.sapma, 0); assert.equal(s.mae, 2); assert.ok(Math.abs(s.sd - Math.SQRT2 * 2) < 1e-9);
assert.match(rapor(l).md, /\| cmj \| 2 \| 0,0 \| 2,0 \|/);
assert.match(svg(l.filter((o) => o.test === 'cmj'), 'cmj', 'cm'), /^<svg[\s\S]*<\/svg>$/);
console.log('futbolDogrulama: tamam');
