// Aynı setleri yapay zekasız takım tanımayla ölçer: node scripts/gemma/kural.mjs saha
import { readFileSync } from 'node:fs';
import { takimNotuAyikla } from '../../src/services/takimNotu.js';
const { liste, notlar } = JSON.parse(readFileSync(new URL('notlar.json', import.meta.url), 'utf8'))[process.argv[2] ?? 'saha'];
const yaz = (l) => l.map(([s, t, d]) => `${s ?? '?'}/${t}/${d}`).sort().join(' ');
let ok = 0, yanlisKisi = 0;
for (const [grup, not, bek] of notlar) {
  const l = takimNotuAyikla(not, liste.map((ad) => ({ id: ad, ad }))).map((k) => [k.sporcu?.ad, k.test, k.deger]);
  yanlisKisi += l.filter((k) => k[0] && !bek.some((b) => yaz([b]) === yaz([k]))).length;
  if (yaz(l) === yaz(bek)) ok++; else console.log('X', grup, '|', not.replace(/\n/g, ' ⏎ '), '| bulunan:', yaz(l) || 'yok');
}
console.log('KURAL', ok, '/', notlar.length, 'yanlış yazılan sonuç', yanlisKisi);
