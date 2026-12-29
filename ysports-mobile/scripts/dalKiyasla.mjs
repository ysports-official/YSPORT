import { readFileSync, readdirSync } from 'node:fs'; import assert from 'node:assert/strict';
const [e, y] = process.argv.slice(2), E = await import('file:///' + e + '/src/services/dalAjani.js'), Y = await import('file:///' + y + '/src/services/dalAjani.js');
const { SPORTS_CATALOG } = await import('file:///' + y + '/src/data/sportsCatalog.js'), { ANSIKLOPEDI } = await import('file:///' + y + '/src/data/dalAnsiklopedi/index.js');
const t = readFileSync(y + '/src/services/dalAjani.test.mjs', 'utf8') + readdirSync(y + '/src/services/dalSinavi').map((f) => readFileSync(y + '/src/services/dalSinavi/' + f, 'utf8')).join('\n');
const q = [...new Set([...E.DAL_SINAVI.map((x) => x[0]), ...[...t.matchAll(/'((?:[^'\\\n]|\\.){4,90})'/g)].map((m) => m[1])])];
let n = 0, fark = 0, g = 0, gf = 0; const GUV = new Set(['acil', 'saglik', 'tahmin', 'yonetici', 'engelli']);
const [parca, kac] = (process.env.PARCA || '0/1').split('/').map(Number);   // 4 parçayı aynı anda çalıştır: PARCA=0/4 … 3/4
for (const s of SPORTS_CATALOG.filter((_, i) => i % kac === parca)) for (const x of q) {
  const a = E.dalCevapla(s.id, x), b = Y.dalCevapla(s.id, x);
  if (ANSIKLOPEDI[s.id]) { if (GUV.has(a.tur)) { g++; if (a.tur !== b.tur) { gf++; if (gf < 25) console.log(s.id, x, a.tur, '→', b.id || b.tur); } } continue; }
  n++; try { assert.deepEqual(b, a); } catch { fark++; if (fark < 5) console.log('FARK', s.id, x); }
}
console.log({ soru: q.length, karsilastirma: n, fark, guvenlikSorusu: g, guvenlikFarki: gf });
