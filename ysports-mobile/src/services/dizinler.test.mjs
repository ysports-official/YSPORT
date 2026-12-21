// node src/services/dizinler.test.mjs
//
// DİZİN KORUMASI
// Firestore, bir alanda eşitlik filtresi + BAŞKA alanda orderBy birleşimini
// otomatik dizinle karşılayamaz; o sorgu çalışma anında
// "The query requires an index" hatası verir ve ekran boş gelir.
//
// firestore.indexes.json dosyası projede HİÇ YOKTU ve 6 sorgu dizinsizdi.
// Bu test, kaynaktaki her where()+orderBy() sorgusunun bir dizin girişi
// olduğunu doğrular. Yeni sorgu eklenip dizin unutulursa burada çöker.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const APP  = path.resolve(BURASI, '..', '..');        // ysports-mobile/
const PROJE = path.resolve(APP, '..');                // ysports/

// ── Dosyalar yerinde mi ────────────────────────────────────────────────
const dizinYolu = path.join(PROJE, 'firestore.indexes.json');
assert.ok(fs.existsSync(dizinYolu), 'firestore.indexes.json yok');

const firebaseJson = JSON.parse(fs.readFileSync(path.join(PROJE, 'firebase.json'), 'utf8'));
assert.equal(firebaseJson.firestore?.indexes, 'firestore.indexes.json',
  'firebase.json dizin dosyasını göstermiyor — deploy onu HİÇ görmez');

const tanim = JSON.parse(fs.readFileSync(dizinYolu, 'utf8'));
assert.ok(Array.isArray(tanim.indexes), 'indexes dizisi yok');

// ── Kaynaktaki sorguları çıkar ──────────────────────────────────────────
const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

/** `query(` çağrısının gövdesini PARANTEZ DENGELEYEREK çıkarır.
 *  Basit non-greedy regex burada işe yaramaz: gövdenin içinde
 *  collection(db, 'x') gibi iç içe çağrılar var, regex ilkinde duruyor. */
function queryGovdeleri(s) {
  const cikti = [];
  for (const m of s.matchAll(/\bquery\(/g)) {
    let i = m.index + m[0].length, derinlik = 1;
    while (i < s.length && derinlik > 0) {
      if (s[i] === '(') derinlik++;
      else if (s[i] === ')') derinlik--;
      i++;
    }
    if (derinlik === 0) cikti.push({ govde: s.slice(m.index + m[0].length, i - 1), index: m.index });
  }
  return cikti;
}

const sorgular = [];
for (const f of jsDosyalari(path.join(APP, 'src'))) {
  const s = fs.readFileSync(f, 'utf8');
  for (const m of queryGovdeleri(s)) {
    const govde = m.govde;
    const kol = govde.match(/collection(?:Group)?\(\s*db(?:\(\))?\s*,\s*['"]([A-Za-z]+)['"]/);
    if (!kol) continue;

    const esitlik = [...govde.matchAll(/where\(\s*['"]([A-Za-z]+)['"]\s*,\s*['"]==['"]/g)].map(x => x[1]);
    const sirala  = [...govde.matchAll(/orderBy\(\s*['"]([A-Za-z]+)['"]/g)].map(x => x[1]);
    if (!esitlik.length || !sirala.length) continue;   // dizin gerekmiyor

    sorgular.push({
      dosya: path.relative(APP, f),
      satir: s.slice(0, m.index).split('\n').length,
      koleksiyon: kol[1], esitlik, sirala,
    });
  }
}

assert.ok(sorgular.length > 0, 'hiç where+orderBy sorgusu bulunamadı — tarayıcı bozuk olabilir');

// ── Her sorgunun dizini var mı? ─────────────────────────────────────────
const eksik = [];
for (const q of sorgular) {
  const gerekli = [...q.esitlik, ...q.sirala];
  const varMi = tanim.indexes.some(ix => {
    if (ix.collectionGroup !== q.koleksiyon) return false;
    const alanlar = ix.fields.map(f => f.fieldPath);
    // Eşitlik alanları sırasız olabilir, orderBy alanı SONDA olmalı.
    return q.esitlik.every(a => alanlar.includes(a))
        && q.sirala.every(a => alanlar.includes(a))
        && alanlar.length >= gerekli.length
        && alanlar[alanlar.length - 1] === q.sirala[q.sirala.length - 1];
  });
  if (!varMi) eksik.push(`  ${q.dosya}:${q.satir}  ${q.koleksiyon} [${gerekli.join(', ')}]`);
}

assert.deepEqual(eksik, [],
  `Dizini OLMAYAN sorgu(lar) — calisma aninda "requires an index" hatasi verir:\n${eksik.join('\n')}`);

// ── fieldOverrides: collectionGroup sorguları ───────────────────────────
// COLLECTION_GROUP kapsamı otomatik değildir, elle açılmalı.
const kaynakHepsi = jsDosyalari(path.join(APP, 'src'))
  .map(f => fs.readFileSync(f, 'utf8')).join('\n');

for (const m of kaynakHepsi.matchAll(
  /collectionGroup\(\s*db\s*,\s*['"]([A-Za-z]+)['"][\s\S]{0,200}?where\(\s*['"]([A-Za-z]+)['"]/g)) {
  const [, grup, alan] = m;
  const acik = (tanim.fieldOverrides || []).some(o =>
    o.collectionGroup === grup && o.fieldPath === alan &&
    o.indexes.some(i => i.queryScope === 'COLLECTION_GROUP'));
  assert.ok(acik,
    `collectionGroup('${grup}') where '${alan}' icin COLLECTION_GROUP kapsamli dizin yok`);
}

console.log(`OK — ${sorgular.length} bilesik sorgu, ${tanim.indexes.length} dizin; eksik yok`);
