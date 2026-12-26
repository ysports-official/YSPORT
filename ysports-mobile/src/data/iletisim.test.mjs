// node src/data/iletisim.test.mjs
//
// İLETİŞİM ADRESİ KORUMASI
//
// `destek@ysports.com.tr` kodda ve hukuki metinlerde 10 ayrı yerde sabit
// yazılıydı — ama BÖYLE BİR ADRES YOK, alan adı alınmadı. Bu bir yazım hatası
// değil, işlevsel kusurdu:
//   - KVKK metni onu VERİ SAHİBİ BAŞVURU adresi gösteriyordu
//   - Veliye "onayını geri almak için buraya yaz" deniyordu
// Çalışmayan adres, adres olmamasından kötüdür: kullanıcı yazdığını sanar.
//
// Adres artık tek kaynakta. Bu test onun tekrar dağılmasını engelliyor.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DESTEK_EPOSTA, UNVAN, SEHIR, GIZLILIK_URL, HESAP_SILME_URL } from './iletisim.js';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(BURASI, '..');
const PROJE = path.resolve(SRC, '..', '..');

// ── Adres geçerli ve gerçek olmalı ─────────────────────────────────────
assert.match(DESTEK_EPOSTA, /^[^@\s]+@[^@\s]+\.[a-z]{2,}$/i, 'destek adresi geçersiz');
assert.ok(UNVAN.length > 5, 'unvan boş görünüyor');
assert.ok(SEHIR.length > 3, 'şehir boş görünüyor');

// ALINMAMIŞ alan adı hiçbir yerde kullanılmamalı.
assert.equal(DESTEK_EPOSTA.includes('ysports.com.tr'), false,
  'ysports.com.tr alan adı HENÜZ ALINMADI — çalışmayan adres kullanılamaz');

// ── Kodda tekrar sabitlenmemeli ────────────────────────────────────────
const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

const sizinti = [];
for (const f of jsDosyalari(SRC)) {
  const goreli = path.relative(SRC, f);
  // Tek kaynağın kendisi ve ÜRETİLMİŞ metin dosyası hariç.
  if (goreli === path.join('data', 'iletisim.js')) continue;
  if (goreli === path.join('data', 'legalTexts.js')) continue;

  const s = fs.readFileSync(f, 'utf8');
  // HERHANGİ bir @ysports.* adresi yasak, yalnızca .com.tr değil.
  // 4 Eyl 2026: MarketScreen sponsora `info@ysports.com` veriyordu ve bu test
  // onu KAÇIRDI — yalnızca 'ysports.com.tr' metnini arıyordu. Oysa ne
  // ysports.com'un ne de ysports.com.tr'nin MX kaydı var: ikisi de e-posta
  // ALAMIYOR. Sponsor "başvurdum" sanıp bekliyordu.
  const ysportsAdres = s.match(/[a-zA-Z0-9._%-]+@ysports\.[a-zA-Z.]+/g);
  if (ysportsAdres) sizinti.push(goreli + `  (çalışmayan adres: ${[...new Set(ysportsAdres)].join(', ')})`);
  // Adresin kendisi de elle yazılmamalı — sabit değişmeli, kopyası değil.
  if (s.includes(DESTEK_EPOSTA)) sizinti.push(goreli + '  (adres elle yazılmış)');
}
assert.deepEqual(sizinti, [],
  'İletişim adresi kodda TEKRAR yazılmış — src/data/iletisim.js kullan:\n  '
  + sizinti.join('\n  '));

// ── Hukuki metinlerde de çalışmayan adres kalmamalı ────────────────────
const legalDizin = path.join(PROJE, 'legal');
if (fs.existsSync(legalDizin)) {
  const kotu = fs.readdirSync(legalDizin)
    .filter(f => f.endsWith('.md'))
    .filter(f => /@ysports\.[a-z.]+/i.test(fs.readFileSync(path.join(legalDizin, f), 'utf8')));
  assert.deepEqual(kotu, [],
    'Hukuki metinlerde ALINMAMIŞ alan adı var — veri sahibi başvuru yapamaz:\n  '
    + kotu.join('\n  '));
}

// ── Gizlilik politikası: Play Store zorunluluğu ────────────────────────
// Boş olması ŞU AN kabul ediliyor (henüz yayınlanmadı) ama sessiz kalmasın.
if (!GIZLILIK_URL) {
  console.warn('  ⚠ GIZLILIK_URL boş — Play Store bunu ZORUNLU tutuyor, başvuru reddedilir');
} else {
  assert.match(GIZLILIK_URL, /^https:\/\//, 'gizlilik politikası adresi https olmalı');
}

// ── Hesap silme sayfası: Play Store zorunluluğu ────────────────────────
// Uygulama İÇİ akış hazır (HesapSilScreen). Play ayrıca uygulamayı KURMADAN
// erişilebilen bir web adresi istiyor — uygulamayı silmiş kullanıcı da
// hesabını kapatabilmeli.
if (!HESAP_SILME_URL) {
  console.warn('  ⚠ HESAP_SILME_URL boş — site/hesap-silme.html yayınlanınca doldurulmalı');
} else {
  assert.match(HESAP_SILME_URL, /^https:\/\//, 'hesap silme adresi https olmalı');
}

console.log(`OK — iletisim: tek kaynak (${DESTEK_EPOSTA}), kodda ve metinlerde tekrar yok`);
