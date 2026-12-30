/** Dal ajanı turunun tek komutu. Durum: docs/ajan-egitimi/durum.json, görev metni: docs/ajan-egitimi/TUR.md
 *  node scripts/dalDenetle.mjs            → kuyruğun özeti
 *  node scripts/dalDenetle.mjs --siradaki → yarım kalan ya da sıradaki dalı "suruyor" yapar ve yazar
 *  node scripts/dalDenetle.mjs 31         → 31 numaralı dalı denetler; geçerse "bitti", geçmezse "kaldi" yazar (3 kez kalan dal atlanır) */
import { readFileSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
const KOK = new URL('..', import.meta.url), DOSYA = new URL('../docs/ajan-egitimi/durum.json', KOK);
const durum = JSON.parse(readFileSync(DOSYA, 'utf8')), arg = process.argv[2];
const kaydet = () => writeFileSync(DOSYA, JSON.stringify(durum, null, 1));
const bul = (...l) => l.map((x) => durum.dallar.find((d) => d.durum === x && (d.deneme || 0) < 3)).find(Boolean);

if (!arg) {
  console.log(durum.durumlar.map((x) => `${x}: ${durum.dallar.filter((d) => d.durum === x).length}`).join(' · '));
} else if (arg === '--siradaki') {
  const d = bul('suruyor', 'denetimde', 'kaldi', 'bekliyor');
  if (d) { d.durum = 'suruyor'; kaydet(); }
  console.log(d ? `${d.id} ${d.ad}` : 'KUYRUK BOŞ');
} else {
  const d = durum.dallar.find((x) => x.id === +arg);
  if (!d) { console.log('Bu numarada dal yok:', arg); process.exit(2); }
  d.durum = 'denetimde'; kaydet();
  const sorun = [];
  try {
    const { ANSIKLOPEDI } = await import(new URL('src/data/dalAnsiklopedi/index.js', KOK));
    const l = ANSIKLOPEDI[d.id] || [];
    d.konu = l.length;
    if (l.length < 12) sorun.push(`${l.length} konu var, en az 12 olmalı (index.js içine eklendi mi?)`);
    // ponytail: kelime listesi yalnız açık sözleri yakalar; özel hayat ve sağlık anlatımını okuyan göz denetler.
    for (const [id, , , c] of l) { const m = c.match(/\b(doping|boşan|sevgilisi|tutuklan|hapis|mahkeme|uyuşturucu|kanser|intihar)\p{L}*/iu); if (m) sorun.push(`${id}: yasak konu "${m[0]}"`); }
  } catch (e) { sorun.push(`dosya okunamadı: ${e.message}`); }
  // Biçim, kaynak, uzunluk, yasak sözler ve sınav dalAnsiklopedi testinde; eski kurallar dalAjani testinde.
  for (const [ad, yol] of [['sınav', 'src/services/dalAnsiklopedi.test.mjs'], ['eski kurallar', 'src/services/dalAjani.test.mjs'], ['yazım', 'scripts/yazimDenetle.mjs']]) {
    const r = spawnSync(process.execPath, ['--no-warnings', yol], { cwd: KOK, encoding: 'utf8', env: { ...process.env, SADECE: String(d.id) } });
    const cikti = r.stdout + r.stderr;
    if (ad === 'sınav') console.log(cikti.split('\n').filter((x) => /soru,|→/.test(x)).join('\n'));
    if (r.status) sorun.push(`${ad}: ${cikti.split('\n').filter((x) => /Assertion|^- |Error/.test(x)).slice(0, 5).join(' | ')}`);
  }
  d.durum = sorun.length ? 'kaldi' : 'bitti'; d.gun = new Date().toISOString().slice(0, 10);
  if (sorun.length) { d.deneme = (d.deneme || 0) + 1; d.sorun = sorun; } else { delete d.deneme; delete d.sorun; }
  kaydet();
  console.log(sorun.length ? `KALDI ${d.id} ${d.ad}\n${sorun.join('\n')}` : `GEÇTİ ${d.id} ${d.ad}: ${d.konu} konu`);
  process.exit(sorun.length ? 1 : 0);
}
