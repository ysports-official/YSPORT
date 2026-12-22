// Notu baştan sona ölçer: sayıları çevir → testleri işaretle → model → denetle.
// node scripts/gemma/olc.mjs gelistirme|son [model]   (Ollama açık olmalı)
import { readFileSync } from 'node:fs';
import { sayilariCevir, testleriIsaretle, kayitlariDenetle } from '../../src/services/hizliKayit.js';
import { takimNotuAyikla } from '../../src/services/takimNotu.js';
const oku = (f) => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const { liste, notlar } = oku('notlar.json')[process.argv[2] ?? 'son'], model = process.argv[3] ?? 'ysports-kayit';
const sporcular = liste.map((ad) => ({ ad })), g = {}, sure = [], ayni = [], farkli = [];
const isaretsiz = process.argv.includes('--isaretsiz');
const format = (testler) => ({ type: 'object', required: ['kayitlar'], properties: { kayitlar: { type: 'array', maxItems: 12, items: { type: 'object', required: ['sporcu', 'test', 'deger'], properties: { sporcu: { type: 'string' }, test: { type: 'string', enum: testler.length ? testler : oku('testler.json') }, deger: { type: 'number' } } } } } });
const yaz = (l) => l.map(([s, t, d]) => `${s ?? '?'}/${t}/${d}`).sort().join(' ');
for (const [grup, ham, bek] of notlar) {
  const not = sayilariCevir(ham), { not: girdi, testler } = isaretsiz ? { not, testler: [] } : testleriIsaretle(not), t = Date.now(); let bul, cevap;
  try {
    const r = await fetch('http://127.0.0.1:11434/api/chat', { method: 'POST', body: JSON.stringify({ model, stream: false, format: format(testler), options: { num_predict: 300 }, messages: [{ role: 'user', content: girdi }] }) });
    cevap = (await r.json()).message.content;
    bul = yaz(kayitlariDenetle(JSON.parse(cevap).kayitlar, not, sporcular).map((k) => [k.sporcu?.ad, k.test, k.deger]));
  } catch (e) { bul = 'HATA ' + e.message; }
  sure.push(Date.now() - t); const ok = bul === yaz(bek);
  // Kurallar ile model aynı tabloyu veriyorsa güven yüksek; farklıysa antrenöre gösterilecek nottur.
  const kural = yaz(takimNotuAyikla(ham, sporcular).map((k) => [k.sporcu?.ad, k.test, k.deger])); (kural === bul ? ayni : farkli).push(ok || kural === yaz(bek));
  if (kural === bul && !ok) console.log('İKİSİ DE YANLIŞ', ham); (g[grup] ??= []).push(ok);
  if (!ok) console.log('X', grup, '|', not, '| bulunan:', bul || 'yok', '| model:', cevap);
}
for (const [k, v] of Object.entries(g)) console.log(k, v.filter(Boolean).length, '/', v.length);
console.log('TOPLAM', Object.values(g).flat().filter(Boolean).length, '/', notlar.length, 'ortanca sn', (sure.sort((a, b) => a - b)[sure.length >> 1] / 1000).toFixed(1));
console.log('kural = model', ayni.length, 'not, doğru', ayni.filter(Boolean).length, '| farklı', farkli.length);
