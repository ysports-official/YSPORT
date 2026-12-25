// node src/screens/rotalar.test.mjs
//
// NAVİGASYON KORUMASI
// navigation.navigate('X') çağrılıp da navigator'a kaydedilmemiş her ekran
// çalışma anında hata verir — uygulama denenmeden fark edilmez.
// Gerçekten yaşandı: SporcuDashboard 'ScoutFeed'e gidiyordu ama ekranın
// navigator'daki adı 'Scout'tu (alt sekme). Düğme çalışmıyordu.
//
// Bu test kaynak metnini tarar; bundler/emulator gerektirmez.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const KOK = path.resolve(BURASI, '..', '..');   // ysports-mobile/

const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.(js|jsx)$/.test(e.name) ? [p] : [];
});

const dosyalar = jsDosyalari(path.join(KOK, 'src'))
  .concat([path.join(KOK, 'App.js')].filter(fs.existsSync));

const tanimli = new Set();   // <Stack.Screen name="X" /> ve <Tab.Screen name="X" />
const cagrilan = new Map();  // 'X' → onu çağıran dosyalar

for (const f of dosyalar) {
  const kaynak = fs.readFileSync(f, 'utf8');

  for (const m of kaynak.matchAll(/<(?:Stack|Tab|Drawer)\.Screen[^>]*?\bname=["']([A-Za-z0-9_]+)["']/gs)) {
    tanimli.add(m[1]);
  }

  // navigate('X') / replace('X') / push('X') — yorum satırları elenir
  for (const m of kaynak.matchAll(/\.(?:navigate|replace|push)\(\s*["']([A-Za-z0-9_]+)["']/g)) {
    const satirBasi = kaynak.lastIndexOf('\n', m.index) + 1;
    const satir = kaynak.slice(satirBasi, kaynak.indexOf('\n', m.index));
    if (satir.trimStart().startsWith('//') || satir.trimStart().startsWith('*')) continue;
    if (!cagrilan.has(m[1])) cagrilan.set(m[1], new Set());
    cagrilan.get(m[1]).add(path.relative(KOK, f));
  }
}

assert.ok(tanimli.size > 5, `navigator ekranları okunamadı (bulunan: ${tanimli.size})`);
assert.ok(cagrilan.size > 5, `navigate çağrıları okunamadı (bulunan: ${cagrilan.size})`);

const eksik = [...cagrilan.keys()].filter(ad => !tanimli.has(ad));
assert.deepEqual(eksik, [],
  `Navigator'da TANIMSIZ ekrana gidiliyor:\n` +
  eksik.map(ad => `  '${ad}'  ←  ${[...cagrilan.get(ad)].join(', ')}`).join('\n') +
  `\nTanımlı olanlar: ${[...tanimli].sort().join(', ')}`);

console.log(`OK — ${cagrilan.size} rota cagrisi, ${tanimli.size} tanimli ekran; eslesmeyen yok`);
