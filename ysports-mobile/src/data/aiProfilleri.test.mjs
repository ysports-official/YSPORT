/**
 * node src/data/aiProfilleri.test.mjs
 *
 * Bu test bir veri doğrulaması değil, bir SÖZ DENETİMİDİR:
 * ürünün, tek kameradan ölçülemeyecek bir şeyi ölçtüğünü iddia etmediğini
 * ve "64 dalda AI" gibi tutulamayacak bir vaat vermediğini kontrol eder.
 */
import assert from 'node:assert';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import { SPORTS_CATALOG } from './sportsCatalog.js';
import {
  YASAK_ALANLAR, HALKA1, AILE_HALKA, MODELLER,
  halkaBul, aiProfili, HALKA_VAADI,
} from './aiProfilleri.js';

const SRC = join(dirname(fileURLToPath(import.meta.url)), '..');

/* ── 1. Her dalın bir halkası olmalı ───────────────────────────── */
{
  const dagilim = { 1: 0, 2: 0, 3: 0 };
  for (const s of SPORTS_CATALOG) {
    const h = halkaBul(s.name, s.aile);
    assert.ok([1, 2, 3].includes(h), `${s.name}: gecersiz halka ${h}`);
    dagilim[h]++;
  }
  assert.strictEqual(dagilim[1], Object.keys(HALKA1).length,
    'Halka 1 dal sayisi HALKA1 tanimiyla uyusmuyor');
  assert.ok(dagilim[1] <= 5,
    `Halka 1'de ${dagilim[1]} dal var. Arastirmanin sonucu 3-5 daldi: `
    + 'her derin dal kendi hareket modeli, kendi dogrulama seti ve kendi hata modu demek.');
  assert.strictEqual(dagilim[1] + dagilim[2] + dagilim[3], SPORTS_CATALOG.length);
}

/* ── 2. Katalogdaki her aile eşlenmiş olmalı ───────────────────── */
{
  const aileler = new Set(SPORTS_CATALOG.map((s) => s.aile));
  for (const a of aileler) {
    assert.ok(a in AILE_HALKA, `'${a}' ailesi AILE_HALKA'da yok — sessizce halka 3'e dusuyor`);
  }
}

/* ── 3. Halka 1 dalları katalogda GERÇEKTEN var mı ─────────────── */
{
  const adlar = new Set(SPORTS_CATALOG.map((s) => s.name));
  for (const ad of Object.keys(HALKA1)) {
    assert.ok(adlar.has(ad), `Halka 1'deki '${ad}' katalogda yok — yazim hatasi olabilir`);
  }
}

/* ── 4. Yasak alanlar üründe HİÇBİR YERDE üretilmemeli ─────────── */
{
  const dosyalar = [];
  (function tara(dizin) {
    for (const ad of readdirSync(dizin)) {
      const tam = join(dizin, ad);
      if (statSync(tam).isDirectory()) { tara(tam); continue; }
      if (/\.(js|jsx|ts|tsx|mjs)$/.test(ad)) dosyalar.push(tam);
    }
  })(SRC);

  for (const alan of YASAK_ALANLAR) {
    for (const d of dosyalar) {
      // Listenin kendisi ve bu test doğal olarak adları içerir.
      if (d.endsWith('aiProfilleri.js') || d.endsWith('aiProfilleri.test.mjs')) continue;
      const icerik = readFileSync(d, 'utf8');
      assert.ok(
        !icerik.includes(alan),
        `YASAK ALAN '${alan}' kodda geciyor: ${d.replace(SRC, 'src')}\n`
        + 'Tek kameradan mutlak birim olculemez; bu alan uretilirse urun olcum degil TAHMIN satiyor.',
      );
    }
  }
}

/* ── 5. Tutulamayacak vaat verilmemeli ─────────────────────────── */
{
  // "64 dalda AI" iddiasi arastirmada acikca reddedildi:
  // dogru cumle "64 dalda dogrulanabilir karne, 4 dalda video analizi".
  const dosyalar = [];
  (function tara(dizin) {
    for (const ad of readdirSync(dizin)) {
      const tam = join(dizin, ad);
      if (statSync(tam).isDirectory()) { tara(tam); continue; }
      if (/\.(js|jsx|tsx)$/.test(ad)) dosyalar.push(tam);
    }
  })(SRC);

  const kotuKalip = /64\s*(spor\s*)?dal[a-zçğıöşü]*\s*(da|de)?\s*(yapay\s*zek|AI|analiz)/i;
  for (const d of dosyalar) {
    // aiProfilleri.js bu vaadi YASAKLAMAK icin cumlenin kendisini yaziyor
    // ("...DEGIL, dogru cumle sudur"). Regex olumsuzlamayi goremez; 4. denetimde
    // oldugu gibi kendine referans veren dosya disarida birakiliyor.
    if (d.endsWith('aiProfilleri.js')) continue;
    const m = readFileSync(d, 'utf8').match(kotuKalip);
    assert.ok(!m, `Tutulamayacak vaat: "${m?.[0]}" — ${d.replace(SRC, 'src')}`);
  }
}

/* ── 6. AGPL model kazayla eklenmiş mi ─────────────────────────── */
{
  const pkg = JSON.parse(readFileSync(join(SRC, '..', 'package.json'), 'utf8'));
  const bagimliliklar = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies }).join(' ').toLowerCase();
  assert.ok(!bagimliliklar.includes('ultralytics'),
    'Ultralytics (AGPL-3.0) bagimlilik olarak eklenmis — ticari kapali kaynakta kullanilamaz');
  assert.ok(MODELLER.yasakli.some((m) => m.lisans === 'AGPL-3.0'),
    'Yasakli model listesi bosalmis — AGPL uyarisi kaybolmus');
}

/* ── 7. Profil üretimi tutarlı ─────────────────────────────────── */
{
  for (const s of SPORTS_CATALOG) {
    const p = aiProfili(s);
    assert.strictEqual(p.vaat, HALKA_VAADI[p.halka], `${s.name}: vaat halkayla uyusmuyor`);
    // Kamerasi olmayan dal kamera metrigi ILAN ETMEMELI.
    if (!p.kameraVar) assert.strictEqual(p.kameraOlcer.length, 0, `${s.name}: kamerasiz dalda kamera metrigi var`);
    if (p.kameraVar) assert.ok(p.kameraOlcer.length >= 3, `${s.name}: derin dalda en az 3 metrik beklenir`);
    // EN ONEMLISI: her dalda olcum vardir. Kamerasiz dal "olcumsuz" degildir.
    assert.strictEqual(p.ortakBatarya, true, `${s.name}: EUROFIT bataryasi kapali`);
  }
}

console.log(`aiProfilleri: ${SPORTS_CATALOG.length} dal denetlendi, tum testler gecti`);
