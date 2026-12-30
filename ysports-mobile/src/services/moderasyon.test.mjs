// node src/services/moderasyon.test.mjs
//
// ŞİKÂYET SÜRESİ KORUMASI — taahhüt ile ekran metni ayrışmasın
//
// GERÇEKTEN YAŞANDI: Sporcu sözleşmesi m.8.5 "şikâyetleri 48 saat içinde
// değerlendirir" derken şikâyet ekranı kullanıcıya "24 saat içinde bakacak"
// diyordu. İki farklı süre taahhüdü hukuken tehlikelidir: uyuşmazlıkta
// kullanıcıya EKRANDA gösterilen kısa süre esas alınır (güven ilkesi), yani
// sözleşme fiilen 24 saate çekilmiş olur — üstelik kimsenin haberi olmadan.
//
// Bu test sayıyı tek kaynağa bağlar: ModerasyonService.SIKAYET_INCELEME_SAAT
// sözleşmedeki sayıyla aynı olmalı ve ekranlarda elle yazılmış başka bir süre
// bulunmamalı.
//
// Bundler/emulator gerektirmez; kaynak metnini tarar.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(BURASI, '..');
const PROJE = path.resolve(SRC, '..', '..');

// ── 1. Tek kaynaktaki sayıyı oku ───────────────────────────────────────
// ModerasyonService firebase import ettiği için node ile doğrudan import
// EDİLEMEZ; sabiti kaynaktan çıkarıyoruz. (Aynı desen ikon.test.mjs'te de var.)
const servisKaynak = fs.readFileSync(path.join(BURASI, 'ModerasyonService.js'), 'utf8');
const eslesme = fs.readFileSync(path.join(BURASI, 'sikayetKurallari.js'), 'utf8').match(/export const SIKAYET_INCELEME_SAAT\s*=\s*(\d+)/);
assert.ok(eslesme, 'sikayetKurallari.js icinde SIKAYET_INCELEME_SAAT bulunamadi');
const SAAT = Number(eslesme[1]);
assert.ok(SAAT > 0 && SAAT <= 72, `sikayet inceleme suresi mantiksiz: ${SAAT} saat`);

// ── 2. Sözleşmedeki taahhütle aynı mı ──────────────────────────────────
const sozlesme = path.join(PROJE, 'legal', '01_Sporcu_Sozlesmesi_v2.md');
if (fs.existsSync(sozlesme)) {
  const metin = fs.readFileSync(sozlesme, 'utf8');
  // m.8.5 satırı: "Platform, şikâyetleri **48 saat içinde** değerlendirir"
  const satir = metin.split('\n').find(l => /şikâyetleri.*saat içinde/.test(l));
  assert.ok(satir, 'Sporcu sozlesmesinde sikayet suresi maddesi (m.8.5) bulunamadi');
  const sozlesmeSaat = Number(satir.match(/(\d+)\s*saat/)[1]);
  assert.equal(SAAT, sozlesmeSaat,
    `Ekranda ${SAAT} saat, sozlesmede ${sozlesmeSaat} saat vaat ediliyor.\n`
    + `Kullaniciya gosterilen KISA sure esas alinir — ikisi ayni olmali.\n`
    + `  sozlesme: legal/01_Sporcu_Sozlesmesi_v2.md\n`
    + `  kod:      src/services/sikayetKurallari.js`);
}

// ── 3. Ekranlarda elle yazılmış başka süre kalmasın ────────────────────
const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

const sizinti = [];
for (const f of jsDosyalari(SRC)) {
  const goreli = path.relative(SRC, f);
  if (goreli === path.join('services', 'ModerasyonService.js')) continue;
  // Uretilmis hukuki metin dosyasi sozlesmenin kendisini tasiyor — dogal olarak
  // icinde "48 saat" gecer, sizinti degildir.
  if (goreli === path.join('data', 'legalTexts.js')) continue;

  const s = fs.readFileSync(f, 'utf8');
  // "şikâyet/sikayet" gecen bir dosyada elle yazilmis "N saat" ariyoruz.
  if (!/şikây|sikay|Sikay/i.test(s)) continue;
  for (const m of s.matchAll(/(\d+)\s*saat/g)) {
    sizinti.push(`${goreli}  →  "${m[0]}" elle yazilmis`);
  }
}
assert.deepEqual(sizinti, [],
  'Sikayet suresi ekranda ELLE yazilmis — SIKAYET_INCELEME_SAAT kullanin:\n  '
  + sizinti.join('\n  '));

// ── 4. Şikâyet sebepleri: anahtarlar benzersiz ve çocuk güvenliği var ──
const sebepler = [...servisKaynak.matchAll(/\{\s*anahtar:\s*'([^']+)'/g)].map(m => m[1]);
assert.ok(sebepler.length >= 5, `sikayet sebebi cok az: ${sebepler.length}`);
assert.equal(new Set(sebepler).size, sebepler.length,
  `Ayni sikayet sebebi anahtari iki kez tanimli: ${sebepler.join(', ')}`);
// Play "Cocuk Guvenligi" politikasi bu kategoriyi ayri bir sebep olarak istiyor;
// "diger" icine gomulemez.
assert.ok(sebepler.includes('cocuk_guvenligi'),
  'cocuk_guvenligi sikayet sebebi YOK — Play cocuk guvenligi politikasi bunu ayri kategori istiyor');

console.log(`OK — moderasyon: sikayet suresi ${SAAT} saat (sozlesme ile ayni), `
  + `${sebepler.length} sebep, elle yazilmis sure yok`);
