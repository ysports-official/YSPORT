// ÖLÇÜM EĞİTİMİ — gözle sayılmış gerçek kliplerin poz verisini zor koşullarda yeniden ölçer; yanlış sayan hareketi bulur.
//   node --no-warnings scripts/olcumEgitimi.mjs [hareket düzeni]     (AYRINTI=1: her hatayı yazar)
// Veri yalnız bu bilgisayarda (YouTube kaynaklı poz depoya girmez): YSPORTS_EGITIM/yerel_poz/*.json.gz → { klip: { hareket, az, cok, kareler } }
// Yeni klip: gözle ÖLÇMEDEN ÖNCE say, az-cok yaz, dosyaya ekle. Yanlış sayı hatadır; ölçmeyi reddetmek hata değil, ayrı yazılır.
import fs from 'node:fs'; import zlib from 'node:zlib'; import { homedir } from 'node:os'; import { join } from 'node:path';
import { analizEt } from '../src/ai/motor.js'; import { HAREKETLER, dalHareketleri } from '../src/data/aiHareketler.js'; import { SPORTS_CATALOG } from '../src/data/sportsCatalog.js';
const K = process.env.POZ || join(homedir(), 'Desktop/YSPORTS_EGITIM/yerel_poz'), suz = new RegExp(process.argv[2] || '.');
if (!fs.existsSync(K)) { console.log('Klip verisi yok:', K); process.exit(0); }
const V = {}; for (const f of fs.readdirSync(K).filter((x) => x.endsWith('.json.gz')).sort()) Object.assign(V, JSON.parse(zlib.gunzipSync(fs.readFileSync(join(K, f)))));
let tohum = 7; const rs = () => { tohum = (tohum * 16807) % 2147483647; return tohum / 2147483647; }, g = () => (rs() + rs() + rs() + rs() - 2) * 1.73;
const nokta = (f, n, w = (v) => v) => ({ ...f, n: f.n && f.n.map(n), w: f.w && f.w.map(w), ...(f.k && { k: f.k.map((x) => x.map(n)) }) });
const ES = (i) => (i === 0 ? 0 : i <= 6 ? (i <= 3 ? i + 3 : i - 3) : i <= 10 ? (i % 2 ? i + 1 : i - 1) : i % 2 ? i + 1 : i - 1);
const tak = (a) => a && a.map((_, i) => a[ES(i)]);
const HAL = {
  asil: (k) => k,
  titreme: (k) => k.map((f) => nokta(f, ([x, y, v]) => [x + g() * 0.003, y + g() * 0.003, v], (w) => w.map((x) => x + g() * 0.01))),
  '15 kare/sn': (k) => { let son = -1e9; return k.filter((f) => (f.t - son >= 62 ? ((son = f.t), true) : false)); },
  'kayıp kare': (k) => k.map((f) => (rs() < 0.08 ? { ...f, n: null, w: null } : f)),
  ayna: (k) => k.map((f) => { const a = nokta(f, ([x, y, v]) => [1.8 - x, y, v], ([x, y, z]) => [-x, y, z]); return { ...a, n: tak(a.n), w: tak(a.w), ...(a.k && { k: a.k.map(tak) }) }; }),
  uzak: (k) => k.map((f) => nokta(f, ([x, y, v]) => [x * 0.6 + 0.3 + g() * 0.0015, y * 0.6 + 0.2 + g() * 0.0015, v])),
  'el titremesi': (k) => k.map((f) => { const dx = Math.sin(f.t / 170) * 0.006, dy = Math.sin(f.t / 230) * 0.006; return nokta(f, ([x, y, v]) => [x + dx, y + dy, v]); }),
};
const T = {}, hata = []; let top = 0, yan = 0, red = 0;
for (const [klip, { hareket, az, cok, kareler }] of Object.entries(V)) {
  if (!suz.test(hareket) || !HAREKETLER[hareket]) continue;
  const t = (T[hareket] ||= { klip: 0, n: 0, yanlis: 0, red: 0, asil: 0, kanit: 0 }); t.klip++;
  for (const [ad, f] of Object.entries(HAL)) {
    const r = analizEt(f(kareler), HAREKETLER[hareket]); t.n++; top++;
    if (!r.gecerli) { if (az > 0) { t.red++; red++; hata.push(`${hareket} ${klip} [${ad}] reddetti (göz ${az}-${cok}): ${r.neden}`); } continue; }
    if (r.sayac < az || r.sayac > cok) { t.yanlis++; yan++; if (ad === 'asil') t.asil++; hata.push(`${hareket} ${klip} [${ad}] ${r.sayac}, göz ${az}-${cok}`); } else if (ad === 'asil') t.kanit++;
  }
}
for (const [h, t] of Object.entries(T).sort((a, b) => b[1].yanlis / b[1].n - a[1].yanlis / a[1].n)) console.log(`${t.yanlis ? 'YANLIŞ' : t.red ? 'red   ' : 'tamam '} ${h.padEnd(14)} klip ${t.klip}  deneme ${t.n}  yanlış ${t.yanlis}${t.asil ? ` (asıl klipte ${t.asil})` : ''}  reddetti ${t.red}`);
if (process.env.AYRINTI) hata.forEach((x) => console.log('  ' + x));
const klipsiz = Object.keys(HAREKETLER).filter((h) => !T[h]);
if (!process.argv[2]) {
  console.log(`KLİBİ OLMAYAN HAREKET ${klipsiz.length}: ${klipsiz.join(' ')}`);
  const kanitsiz = SPORTS_CATALOG.filter((s) => !dalHareketleri(s.name).ozel.some((h) => T[h.key]?.kanit && !T[h.key].asil)).map((s) => s.name);
  console.log(`KENDİ TEKNİĞİ KANITSIZ DAL ${kanitsiz.length}/${SPORTS_CATALOG.length}: ${kanitsiz.join(', ')}`);
}
console.log(`KLİP ${Object.values(T).reduce((a, t) => a + t.klip, 0)}, DENEME ${top}: doğru %${(100 * (top - yan - red) / top).toFixed(1)}, yanlış %${(100 * yan / top).toFixed(1)}, reddetti %${(100 * red / top).toFixed(1)}`);
