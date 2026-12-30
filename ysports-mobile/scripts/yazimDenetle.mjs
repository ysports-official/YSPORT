// YAZIM AJANI (günlük): uygulamadaki ve sitedeki bütün yazıları denetler. Hata varsa çıkış kodu 1.
//   node scripts/yazimDenetle.mjs            denetle
//   node scripts/yazimDenetle.mjs --ogren    yeni sözcükleri Windows'un Türkçe sözlüğüne sorup öğren (yalnız Windows)
// Sözlüğün bilmediği ama doğru olan özel ad ve spor terimi scripts/yazimOzel.txt'ye ELLE eklenir; --ogren onu eklemez.
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SOZCUK, KURALLAR, yazimBul } from '../src/services/yazimAjani.js';
import { yazilariTopla } from './yaziTopla.mjs';

const D = (a) => fileURLToPath(new URL(a, import.meta.url));
const SOZLUK = D('./yazimSozlugu.txt'), OZEL = D('./yazimOzel.txt'), UYG = D('../src/data/yazimSozlugu.js');
const kucuk = (s) => s.toLocaleLowerCase('tr'), HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' }, sade = (s) => s.replace(/[çğıöşü]/g, (c) => HARF[c]);
const oku = (y) => (existsSync(y) ? readFileSync(y, 'utf8').split(/\r?\n/).filter((x) => x && !x.startsWith('#')) : []);

/** Bir harf ekleme, silme, değiştirme ya da yer değiştirme uzaklığındaki en sık sözcük. */
export function enYakin(w, sozluk) {
  const a = new Set(), H = 'abcçdefgğhıijklmnoöprsştuüvyz';
  for (let i = 0; i <= w.length; i++) {
    const s = w.slice(0, i), e = w.slice(i);
    if (e) { a.add(s + e.slice(1)); if (e[1]) a.add(s + e[1] + e[0] + e.slice(2)); }
    for (const h of H) { a.add(s + h + e); if (e) a.add(s + h + e.slice(1)); }
  }
  return [...a].filter((x) => sozluk.has(x) && x.length > 2)[0];
}
const harfsizler = new WeakMap();   // sözlük başına bir kez kurulur
/** yazilar + bilinen sözcükler → [{ yer, ad, yanlis, dogru }] */
export function denetle(yazilar, sozluk) {
  const l = [], gorulen = new Set();
  if (!harfsizler.has(sozluk)) harfsizler.set(sozluk, new Map([...sozluk].map((w) => [sade(w), w])));
  const turkce = harfsizler.get(sozluk);
  for (const { yer, metin } of yazilar) {
    for (const b of yazimBul(metin)) l.push({ yer, ad: KURALLAR[b.kod], ...b });
    for (const [w] of metin.matchAll(SOZCUK)) {
      const k = kucuk(w);
      if (sozluk.has(k) || gorulen.has(k)) continue;
      gorulen.add(k);
      if (!l.some((x) => x.yer === yer && x.yanlis.includes(k))) l.push({ yer, ad: 'Sözlükte olmayan sözcük', kod: 'BILINMEYEN', yanlis: w, dogru: turkce.get(sade(k)) || enYakin(k, sozluk) || '' });
    }
  }
  return l;
}
export const sozlukOku = () => new Set([...oku(SOZLUK), ...oku(OZEL).map(kucuk)]);

/** Sözcükler dört parçada aynı anda sorulur; her sözcük tek başına denetlendiği için sonuç değişmez. */
async function windowsaSor(l) {
  const p = await Promise.all([0, 1, 2, 3].map((i) => l.filter((_, j) => j % 4 === i)).filter((x) => x.length).map(parcaSor));
  return new Map(p.flatMap((m) => [...m]));
}
async function parcaSor(l) {
  const k = mkdtempSync(join(tmpdir(), 'yazim-')), g = join(k, 'g.txt'), c = join(k, 'c.txt');
  try {
    writeFileSync(g, l.join('\n'));
    await promisify(execFile)('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', D('./yazimWindows.ps1'), g, c]);
    return new Map(oku(c).map((x) => { const [w, o] = x.split('\t'); return [w, o]; }));
  } finally { rmSync(k, { recursive: true, force: true }); }
}
async function ogren(yazilar) {
  const l = new Set(yazilar.flatMap((x) => x.metin.match(SOZCUK) || [])), ozel = new Set(oku(OZEL).map(kucuk));
  const red = await windowsaSor([...l]);
  const iyi = [...new Set([...l].filter((w) => !red.has(w)).map(kucuk))].sort((a, b) => a.localeCompare(b, 'tr'));
  const bilinmeyen = [...red].filter(([w]) => !ozel.has(kucuk(w)) && !iyi.includes(kucuk(w)));
  // Uygulamaya giren liste: Türkçe harfi unutulunca Türkçe olmayan bir şeye dönüşen sözcükler.
  const harfli = iyi.filter((w) => w.length > 3 && sade(w) !== w && /^\p{L}+$/u.test(w)), harfsiz = await windowsaSor(harfli.map(sade)), kume = new Set(iyi), cift = new Map();
  for (const w of harfli) cift.set(sade(w), (cift.get(sade(w)) || 0) + 1);
  const uyg = harfli.filter((w) => harfsiz.has(sade(w)) && !kume.has(sade(w)) && !ozel.has(sade(w)) && cift.get(sade(w)) === 1);
  writeFileSync(SOZLUK, `# scripts/yazimDenetle.mjs --ogren üretir; elle değiştirme.\n${iyi.join('\n')}\n`);
  writeFileSync(UYG, `/** Türkçe harfi unutulunca yakalanacak sözcükler. scripts/yazimDenetle.mjs --ogren üretir; elle değiştirme. */\nexport const SOZCUKLER = '${uyg.join(' ')}';\n`);
  console.log(`Öğrenildi: ${iyi.length} sözcük, uygulamaya ${uyg.length} harf kuralı.`);
  for (const [w, o] of bilinmeyen) console.log(`  sözlükte yok: ${w}  öneri: ${o || '-'}`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1].replaceAll('/', process.platform === 'win32' ? '\\' : '/')) {
  const yazilar = yazilariTopla();
  if (process.argv.includes('--ogren')) await ogren(yazilar);
  const l = denetle(yazilar, sozlukOku());
  const ozet = [`${yazilar.length} yazı denetlendi, ${l.length} yazım sorunu bulundu.`, ...l.map((x) => `- ${x.yer} · ${x.ad}: "${x.yanlis}"${x.dogru ? ` → "${x.dogru}"` : ''}`)].join('\n');
  console.log(ozet);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Yazım ajanı\n${ozet}\n`);
  process.exitCode = l.length ? 1 : 0;
}
