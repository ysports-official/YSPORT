// node src/theme/ikon.test.mjs
//
// EMOJİ İKON KORUMASI — "cırcır" testi
//
// Arayüzde ikonlar EMOJİ idi (🏃 🏛️ 🛡️ 🔥 💰). Emoji her Android sürümünde ve
// her üreticide farklı çiziliyor; boyutu, ağırlığı ve rengi kontrol edilemiyor.
// Kıyaslama araştırmasının bulgusu: genç kitle emojiyi KENDİ İÇERİĞİNDE sever,
// ama NAVİGASYON İKONU olarak emoji "ucuzluk sinyali".
//
// Emoji tek seferde temizlenemiyor (metinlerin içinde de var, onlar sorun değil).
// Bu test SAYIYI TAVANDA tutuyor: azalabilir, ARTAMAZ.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(BURASI, '..');

// Ikon.js JSX içerdiği için node doğrudan import EDEMEZ; sözlüğü kaynaktan
// çıkarıyoruz. (Aynı desen AiSeansService testinde de kullanıldı.)
const ikonKaynak = fs.readFileSync(path.join(BURASI, 'Ikon.js'), 'utf8');
const sozlukMetni = ikonKaynak.slice(
  ikonKaynak.indexOf('export const IKONLAR = {') + 'export const IKONLAR ='.length,
  ikonKaynak.indexOf('};', ikonKaynak.indexOf('export const IKONLAR')) + 1,
);
// eslint-disable-next-line no-new-func
const IKONLAR = new Function(`return ${sozlukMetni}`)();

/**
 * Bu sayı YALNIZCA AZALABİLİR. Ekran temizlendikçe güncelle.
 *
 * 308 -> 320 (4 Eyl 2026): katalog 64'ten 75 dala çıktı ve 11 yeni dalın
 * SİMGESİ eklendi (bazıları iki kod noktası olduğu için sayı 12 arttı).
 * Bunlar navigasyon ikonu DEĞİL, her sporun kendi simgesi — yani aşağıdaki
 * HARIC listesinin `data/` için saydığı gerekçenin aynısı. Spor listesi
 * SportsScreen.js içinde durduğu için o dışlamanın kapsamına girmiyor.
 *
 * DİKKAT: bu tavan yükseltmesi arayüze emoji ikon eklemek için mazeret
 * değildir. Ikon.js'te karşılığı olan bir şey için emoji kullanılırsa
 * (kurum panelleri düğmesinde olduğu gibi) düzeltilecek yer koddur,
 * burası değil.
 *
 * 320 -> 322 (21 Ara 2026): Buz Pateni ikiye ayrıldı, 76. dalın simgesi
 * (⛸️ = 2 kod noktası) SportsScreen.js'e eklendi.
 */
const TAVAN = 322;

/**
 * `data/` KAPSAM DIŞI. Oradaki emoji İÇERİKTİR, ikon değil:
 * spor kataloğunda 64 dalın simgesi, hukuki metinlerde uyarı işaretleri var.
 * Sorun olan şey emojinin NAVİGASYON İKONU olarak kullanılması.
 */
const HARIC = ['data'];

// Emoji aralıkları — metin içindeki emojiyi de sayar, o yüzden tavan yüksek.
// Amaç sıfırlamak değil, GERİ ARTMASINI engellemek.
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}]/gu;

const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

let toplam = 0;
const enKotu = [];
for (const f of jsDosyalari(SRC)) {
  if (HARIC.some(h => path.relative(SRC, f).startsWith(h))) continue;
  const n = (fs.readFileSync(f, 'utf8').match(EMOJI) || []).length;
  if (n) { toplam += n; enKotu.push([path.relative(SRC, f), n]); }
}
enKotu.sort((a, b) => b[1] - a[1]);

assert.ok(toplam <= TAVAN,
  `Emoji sayısı ARTMIŞ: ${toplam} > ${TAVAN}.\n`
  + 'İkon olarak emoji kullanma — src/theme/Ikon.js kullan.\n'
  + 'En çok emoji içeren dosyalar:\n'
  + enKotu.slice(0, 5).map(([f, n]) => `  ${n}  ${f}`).join('\n'));

// ── Kritik ekranlarda ikon olarak emoji KALMAMALI ──────────────────────
// Alt sekme çubuğu ve rol seçimi kullanıcının en çok baktığı yerler.
for (const dosya of ['screens/MainScreen.js', 'screens/RoleSelectScreen.js']) {
  const s = fs.readFileSync(path.join(SRC, dosya), 'utf8');
  assert.equal(/icon:\s*'[^']*[\u{1F300}-\u{1FAFF}]/u.test(s), false,
    `${dosya}: ikon tanımında hâlâ emoji var`);
  assert.match(s, /theme\/Ikon/, `${dosya}: Ikon bileşenini kullanmalı`);
}

// ── İkon sözlüğü tutarlı mı ────────────────────────────────────────────
const adlar = Object.keys(IKONLAR);
assert.ok(adlar.length >= 15, 'ikon sözlüğü fazla küçük görünüyor');
for (const [anahtar, isim] of Object.entries(IKONLAR)) {
  assert.match(isim, /^[a-z0-9-]+$/,
    `${anahtar}: MaterialCommunityIcons adı küçük harf ve tire olmalı ("${isim}")`);
  // Emoji sözlüğe sızmasın
  assert.equal(EMOJI.test(isim), false, `${anahtar}: ikon adı emoji olamaz`);
}
// Alt sekmelerin hepsi tanımlı olmalı — biri eksikse o sekme ikonsuz kalır
for (const sekme of ['anasayfa', 'piyasa', 'kesfet', 'yetenekAvi', 'sporDallari', 'canli']) {
  assert.ok(IKONLAR[sekme], `sekme ikonu eksik: ${sekme}`);
}

// ── EN ÖNEMLİSİ: isimler GERÇEKTEN var mı? ────────────────────────────
// MaterialCommunityIcons'ta olmayan bir ad verilirse ikon SESSİZCE boş kare
// olarak çizilir — derlemede hata çıkmaz, ancak ekranda görülür. Paketin
// kendi glyph listesine bakarak baştan yakalıyoruz.
const glyphYolu = path.resolve(
  SRC, '..', 'node_modules', '@expo', 'vector-icons', 'build', 'vendor',
  'react-native-vector-icons', 'glyphmaps', 'MaterialCommunityIcons.json');

if (fs.existsSync(glyphYolu)) {
  const glyph = JSON.parse(fs.readFileSync(glyphYolu, 'utf8'));
  const eksik = Object.entries(IKONLAR)
    .filter(([, isim]) => !(isim in glyph))
    .map(([k, v]) => `${k} → "${v}"`);
  assert.deepEqual(eksik, [],
    'MaterialCommunityIcons içinde OLMAYAN ikon adı (ekranda boş kare çizilir):\n  '
    + eksik.join('\n  '));
} else {
  // Bağımlılık kurulu değilse testi çökertme, ama sessiz de kalma.
  console.warn('  ⚠ glyphmap bulunamadı, ikon adları doğrulanamadı');
}

console.log(`OK — ikon: ${toplam}/${TAVAN} emoji (tavan asilmadi), ${adlar.length} ikon tanimli`);
