// Bir sekmedeki sayfanın düğmesi, o sekmede (ya da üst sekmelerde) kayıtlı olmayan sayfaya gidemez.
// Hata sessizdir: düğmeye basınca hiçbir şey olmaz (27 Ara 2026, Destek düğmesi telefonda böyle bulundu).
import { readFileSync, existsSync } from 'node:fs';
import { dirname, join, basename } from 'node:path';
import { fileURLToPath } from 'node:url';
const KOK = dirname(fileURLToPath(import.meta.url));
const ana = readFileSync(join(KOK, 'MainScreen.js'), 'utf8');
const sekmeler = new Set([...ana.matchAll(/<Tab\.Screen\s+name="(\w+)"/g)].map((m) => m[1]));
const yiginlar = { HomeStack: ana.slice(ana.indexOf('function HomeStack('), ana.indexOf('function BanaOzelStack(')),
  BanaOzelStack: ana.slice(ana.indexOf('function BanaOzelStack('), ana.indexOf('function TabIcon(')),
  // Sekmenin içine yazılmış yığınlar: 29 Aralık 2026'da Piyasa'daki tercih satırı böyle kaçmıştı.
  Sports: ana.slice(ana.indexOf('name="SportsList"') - 20, ana.indexOf('name="Ekle"')), Market: ana.slice(ana.indexOf('name="MarketList"') - 20, ana.indexOf('name="Live"')) };
let hata = 0, bakilan = 0;
for (const [ad, govde] of Object.entries(yiginlar)) if ((govde.match(/<Stack\.Screen/g) || []).length < 3) { console.log(`${ad}: sayfalar okunamadı`); hata++; }
if (sekmeler.size < 5) { console.log('sekmeler okunamadı', [...sekmeler]); hata++; }
for (const [ad, govde] of Object.entries(yiginlar)) {
  const kayit = [...govde.matchAll(/<Stack\.Screen\s+name="(\w+)"([\s\S]*?)\/>/g)];
  const adlar = new Set(kayit.map((m) => m[1]));
  for (const [, sayfa, ozellik] of kayit) {
    const bil = /component=\{(\w+)\}/.exec(ozellik)?.[1];
    const yol = /require\('\.\/([^']+)'\)/.exec(ozellik)?.[1]
      || (bil && new RegExp(`import (?:\\w+, )?(?:\\{ )?${bil}(?: \\})?(?:, \\{[^}]*\\})?\\s+from '\\./([^']+)'`).exec(ana)?.[1]);
    const dosya = yol && join(KOK, yol + '.js');
    if (!dosya || !existsSync(dosya)) { console.log(`${ad}/${sayfa}: dosyası bulunamadı`); hata++; continue; }
    const kod = readFileSync(dosya, 'utf8');
    const hedefler = [...kod.matchAll(/(?:navigate|push|replace)\(\s*'(\w+)'/g), ...kod.matchAll(/\{[^{}]*\bekran: '(\w+)'/g)]
      .filter((m) => !/sekme: '/.test(m[0])).map((m) => m[1]);
    for (const h of new Set(hedefler)) {
      bakilan++;
      if (!adlar.has(h) && !sekmeler.has(h)) { console.log(`${ad}: ${basename(dosya)} → ${h} açılmaz`); hata++; }
    }
  }
}
console.log(`${bakilan} düğme hedefi, ${hata} hata`);
process.exit(hata ? 1 : 0);
