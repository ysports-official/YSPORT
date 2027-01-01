/**
 * OTOMASYON — zamanlanmış tek iş; her saat Windows çağırır. Ücretsiz, bu bilgisayarda çalışır.
 *  1) Kodunu YAYINDAKİ sürüme getirir ki ajanların eski hâli sınanmasın (yalnız kendi ayrı klasöründe, dalsız ve temizse).
 *  2) Saatlik eğitimi yapar.
 *  3) Günü geçmiş işlerden birini yapar: nöbetçi denetimi, federasyon taraması. Bilgisayar kapalıysa kaçan iş sonraki saatte tamamlanır.
 *  4) Sonucu OTOMASYON.md ve otomasyon.json'a yazar; nöbetçi hatayı oradan görür.
 * YAPMAZ: yayın, GitHub'a gönderme, kod yazma, dal değiştirme, telefona dokunma.
 *   node scripts/otomasyon.mjs <defter klasörü>
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const KOK = dirname(dirname(fileURLToPath(import.meta.url))), SAAT = 36e5;
export const ISLER = [
  { ad: 'yayın', baslik: 'Yayındaki sürüme geçiş', saat: 6 },
  { ad: 'saatlik', baslik: 'Saatlik eğitim', saat: 0 },
  { ad: 'nobetci', baslik: 'Nöbetçi denetimi', saat: 20 },
  { ad: 'federasyon', baslik: 'Federasyon taraması', saat: 20 },
];
/** Bir işin zamanı geldi mi? Başarısız iş bir saat sonra yeniden denenir. */
export const zamani = (is, d, simdi) => !d?.son || simdi - d.son >= (d.tamam ? is.saat : 0.9) * SAAT;
/** Bu turda yapılacaklar: kısa işler hep, uzun günlük işlerden yalnız en çok gecikeni (Windows süre sınırı aşılmasın). */
export function buTur(durum, simdi) {
  const hazir = ISLER.filter((i) => zamani(i, durum[i.ad], simdi)), uzun = hazir.filter((i) => i.saat >= 20);
  uzun.sort((a, b) => (durum[a.ad]?.son || 0) - (durum[b.ad]?.son || 0));
  return [...hazir.filter((i) => i.saat < 20), ...uzun.slice(0, 1)].map((i) => i.ad);
}
/** `eas update:list --json` çıktısı → yayındaki kaydın kısa kimliği. */
export function yayinKaydi(cikti) {
  try { return JSON.parse(cikti.slice(cikti.indexOf('{'))).currentPage?.[0]?.message?.match(/^"?([0-9a-f]{7,40})\b/)?.[1] || null; } catch { return null; }
}
export function rapor(durum, an) {
  const t = (ms) => (ms ? new Date(ms).toLocaleString('sv').slice(0, 16) : 'hiç');
  const bozuk = ISLER.filter((i) => durum[i.ad] && !durum[i.ad].tamam);
  return [`# Otomasyon, ${t(an)}`, '', bozuk.length ? `**${bozuk.length} iş son denemede bitmedi.**` : 'Bütün işler son denemede bitti.', '',
    '| İş | Son deneme | Son başarı | Sonuç |', '|---|---|---|---|',
    ...ISLER.map((i) => { const d = durum[i.ad] || {}; return `| ${i.baslik} | ${t(d.son)} | ${t(d.iyi)} | ${String(d.not || 'henüz çalışmadı').replace(/\|/g, '/').replace(/\s+/g, ' ')} |`; }), ''].join('\n');
}

const kos = (k, a, dk, ek = {}) => { const r = spawnSync(k, a, { cwd: KOK, encoding: 'utf8', timeout: dk * 6e4, windowsHide: true, maxBuffer: 2e7, ...ek }); return { kod: r.status, yazi: `${r.stdout || ''}`.trim(), hata: r.error?.code === 'ETIMEDOUT' ? 'süre doldu' : r.error?.code || `${r.stderr || ''}`.trim().slice(-200) }; };
const git = (...a) => kos('git', a, 1);
const son = (r) => r.yazi.split('\n').at(-1) || r.hata;

function yayinaGec() {
  if (git('symbolic-ref', '-q', 'HEAD').kod === 0) return { tamam: true, not: 'bu klasör bir dalda; kod değiştirilmedi' };   // geliştirme klasörüne dokunulmaz
  const r = kos('npx eas-cli update:list --branch preview --limit 1 --json --non-interactive', [], 2, { shell: true }), k = yayinKaydi(r.yazi);
  if (!k) return { tamam: false, not: `yayın listesi okunamadı (${r.hata.slice(0, 80) || 'boş'})` };
  const tam = git('rev-parse', '--verify', '-q', `${k}^{commit}`).yazi;
  if (!tam) return { tamam: false, not: `yayındaki ${k} bu bilgisayarda yok` };
  if (git('rev-parse', 'HEAD').yazi === tam) return { tamam: true, not: `${k}, güncel` };
  if (git('cat-file', '-e', `${tam}:ysports-mobile/scripts/otomasyon.mjs`).kod !== 0) return { tamam: true, not: `yayındaki ${k} bu aracı içermiyor; eldeki sürümle sürüyor` };
  if (git('status', '--porcelain', '--untracked-files=no').yazi) return { tamam: false, not: 'klasörde kaydedilmemiş değişiklik var, dokunulmadı' };
  const c = git('checkout', '--detach', '-q', tam);
  return c.kod === 0 ? { tamam: true, not: `${k} sürümüne geçildi`, degisti: true } : { tamam: false, not: c.hata };
}

function calistir(ad, K) {
  if (ad === 'yayın') return yayinaGec();
  if (ad === 'saatlik') { const r = kos(process.execPath, ['--no-warnings', 'scripts/saatlikEgitim.mjs', K], 5); return { tamam: r.kod === 0 && !/Gemma çalışmadı/.test(r.yazi), not: son(r) }; }
  if (ad === 'nobetci') {
    const r = kos('python', ['-X', 'utf8', 'scripts/nobetci.py', K, '--telefonsuz'], 8);
    return { tamam: r.kod === 0, not: r.kod === 0 ? `${(r.yazi.match(/^- .*\. kez, ilk/gm) || []).length} açık sorun, SORUNLAR.md` : son(r) };
  }
  const arac = join(K, 'FEDERASYONLAR', 'arac', 'tara.py');
  if (!existsSync(arac)) return { tamam: false, not: 'tara.py bulunamadı' };
  const r = kos('python', ['-X', 'utf8', arac], 4); return { tamam: r.kod === 0, not: son(r) };
}

function ana() {
  const K = process.argv[2]; if (!K || !existsSync(K) || !statSync(K).isDirectory()) { console.error('Defter klasörünü ver.'); process.exit(2); }
  const D = join(K, 'otomasyon.json'); let durum = {};
  try { durum = JSON.parse(readFileSync(D, 'utf8')); } catch { /* ilk çalışma ya da bozuk dosya: baştan başlar */ }
  const yaz = (ad, v) => { writeFileSync(join(K, ad + '.yeni'), v); renameSync(join(K, ad + '.yeni'), join(K, ad)); };
  let kotu = 0;
  for (const ad of buTur(durum, Date.now())) {
    const basla = Date.now(), { tamam, not, degisti } = calistir(ad, K), an = Date.now();
    durum[ad] = { son: an, iyi: tamam ? an : durum[ad]?.iyi, tamam, not: String(not).slice(0, 400), sure: Math.round((an - basla) / 1000) };
    if (degisti) delete durum.nobetci;   // yeni sürüm gelince denetim beklemez
    if (!tamam) kotu++;
    yaz('otomasyon.json', JSON.stringify(durum, null, 1)); yaz('OTOMASYON.md', rapor(durum, an));   // her işten sonra: yarıda kesilse de iz kalır
    console.log(`${tamam ? 'tamam' : 'BİTMEDİ'} | ${ad} | ${durum[ad].sure} sn | ${not}`);
  }
  process.exitCode = kotu ? 1 : 0;
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) ana();
