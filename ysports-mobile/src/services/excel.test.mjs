import assert from 'node:assert';
import { crc32 } from 'node:zlib';
import { xlsxYap } from './excel.js';
import { testSayfalari } from './testTablosu.js';
const g = (d) => new Date(2026, 11, d, 10, 0).getTime();
const s = testSayfalari([
  { test: 'sprint_30', deger: 4.62, yontem: 'elle', createdAt: g(1) }, { test: 'sprint_30', deger: 4.52, yontem: 'video', belirsizlik: 0.02, createdAt: g(8) },
  { test: 'tek_bacak_dikey', deger: 21, taraf: 'sag', yontem: 'elle', createdAt: g(8) }, { test: 'tek_bacak_dikey', deger: 23, taraf: 'sol', yontem: 'elle', createdAt: g(8) }, { test: 'yok', deger: 1 }]);
const kosu = s[0].satirlar.find((x) => x[1] === '30 m sprint');
assert.deepEqual(kosu.slice(3, 8), [4.52, 4.52, 4.62, 'sn', 2]);
assert.equal(s[0].satirlar.length, 3); assert.equal(s[1].satirlar.length, 4);
const a = Buffer.from(xlsxYap([...s, { ad: 'A&B', genislik: [9], basliklar: ['<x>'], satirlar: [['=1+1 "ş"'], [NaN]] }]));
// ZIP'i merkezi dizinden geri oku, sağlamalarını doğrula
const son = a.length - 22; assert.equal(a.readUInt32LE(son), 0x06054b50);
let i = a.readUInt32LE(son + 16), adlar = {};
for (let n = a.readUInt16LE(son + 10); n--;) {
  assert.equal(a.readUInt32LE(i), 0x02014b50); const boy = a.readUInt32LE(i + 24), al = a.readUInt16LE(i + 28), yer = a.readUInt32LE(i + 42), ad = a.toString('utf8', i + 46, i + 46 + al);
  assert.equal(a.readUInt32LE(yer), 0x04034b50); const v = a.subarray(yer + 30 + al, yer + 30 + al + boy);
  assert.equal(crc32(v), a.readUInt32LE(i + 16), ad); adlar[ad] = v.toString('utf8'); i += 46 + al;
}
assert.equal(i, son); assert.equal(Object.keys(adlar).length, 8);
assert.ok(adlar['xl/worksheets/sheet3.xml'].includes('=1+1 &quot;ş&quot;') && adlar['xl/workbook.xml'].includes('A&amp;B'));
assert.ok(adlar['xl/worksheets/sheet1.xml'].includes('<v>4.52</v>'));
if (process.argv[2]) (await import('node:fs')).writeFileSync(process.argv[2], a);
console.log('excel ok');
