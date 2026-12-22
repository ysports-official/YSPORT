// Notu baştan sona ölçer: sayıları çevir → model → denetle.
// node scripts/gemma/olc.mjs gelistirme|son [model]   (Ollama açık olmalı)
import { readFileSync } from 'node:fs';
import { sayilariCevir, kayitlariDenetle } from '../../src/services/hizliKayit.js';
const oku = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const { liste, notlar } = oku('notlar.json')[process.argv[2] ?? 'son'], model = process.argv[3] ?? 'ysports-kayit';
const sporcular = liste.map((ad) => ({ ad })), g = {}, sure = [];
const format = { type: 'object', required: ['kayitlar'], properties: { kayitlar: { type: 'array', maxItems: 12, items: { type: 'object', required: ['sporcu', 'test', 'deger'], properties: { sporcu: { type: 'string' }, test: { type: 'string', enum: oku('testler.json') }, deger: { type: 'number' } } } } } };
const yaz = (l) => l.map(([s, t, d]) => `${s ?? '?'}/${t}/${d}`).sort().join(' ');
for (const [grup, ham, bek] of notlar) {
  const not = sayilariCevir(ham), t = Date.now(); let bul, cevap;
  try {
    const r = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', body: JSON.stringify({ model, stream: false, format, options: { num_predict: 300 }, messages: [{ role: 'user', content: not }] }) });
    cevap = (await r.json()).message.content;
    bul = yaz(kayitlariDenetle(JSON.parse(cevap).kayitlar, not, sporcular).map((k) => [k.sporcu?.ad, k.test, k.deger]));
  } catch (e) { bul = 'HATA ' + e.message; }
  sure.push(Date.now() - t); const ok = bul === yaz(bek); (g[grup] ??= []).push(ok);
  if (!ok) console.log('X', grup, '|', not, '| bulunan:', bul || 'yok', '| model:', cevap);
}
for (const [k, v] of Object.entries(g)) console.log(k, v.filter(Boolean).length, '/', v.length);
console.log('TOPLAM', Object.values(g).flat().filter(Boolean).length, '/', notlar.length, 'ortanca sn', (sure.sort((a, b) => a - b)[sure.length >> 1] / 1000).toFixed(1));
