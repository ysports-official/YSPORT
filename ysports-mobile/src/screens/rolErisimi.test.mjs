/**
 * node src/screens/rolErisimi.test.mjs
 *
 * HER ROL KENDİ EKRANINA ULAŞABİLMELİ.
 *
 * 4 Eyl 2026'da bulunan hata: KulupPanel, FederasyonPanel ve
 * IlTemsilcisiPanel navigatöre kayıtlıydı, ekranları yazılmıştı,
 * sözleşmeleri ve gelir payları tanımlıydı — ama ÜRETİMDE HİÇBİR YOLDAN
 * AÇILAMIYORDU. Tek giriş, yalnızca yöneticiye ve 'preview' kanalına açık
 * olan Panel Gezgini test aracıydı. Gerçek bir kulüp hesabı giriş yapıp
 * sporcu ana sayfasına düşüyor, panelini hiç göremiyordu.
 *
 * Bu tür hata testle yakalanmazsa geri gelir: yeni bir rol eklenir, ekranı
 * yazılır, navigatöre konur ve giriş kapısı unutulur. Kimse hata almaz,
 * özellik sessizce ölür.
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = dirname(fileURLToPath(import.meta.url));
const oku = (p) => readFileSync(join(BURASI, p), 'utf8');

const rolSecim = oku('RoleSelectScreen.js');
const anaSayfa = oku('main/HomeScreen.js');
const navigator = oku('MainScreen.js');

/* ── 1. Rol listesi ─────────────────────────────────────────────── */
const roller = [...rolSecim.matchAll(/key:\s*'([a-z]+)'/g)].map((m) => m[1]);
assert.ok(roller.length >= 4, `RoleSelectScreen'den rol okunamadi (bulunan: ${roller})`);
assert.ok(roller.includes('sporcu'), 'sporcu rolu yok');

/* ── 2. Her rolün bir giriş kapısı olmalı ───────────────────────── */
// Kapılar üç türlü olabilir:
//   sporcu -> ana sayfanın kendisi (ayrı panel yok)
//   admin  -> role === 'admin' koşullu düğme
//   kurum  -> KURUM_PANELLERI tablosu
const kurumPanelli = [...anaSayfa.matchAll(/^\s{2}([a-z]+):\s*\{\s*ekran:/gm)].map((m) => m[1]);

const kapisiz = [];
for (const rol of roller) {
  if (rol === 'sporcu') continue;                       // paneli ana sayfanın kendisi
  if (rol === 'izleyici') {                             // kendi ekranı Keşfet sekmesi
    if (!/izleyici:\s*\['Kesfet'/.test(navigator)) kapisiz.push(rol);
    continue;
  }
  if (rol === 'admin') {
    if (!/role === 'admin'/.test(anaSayfa)) kapisiz.push(rol);
    continue;
  }
  if (!kurumPanelli.includes(rol)) kapisiz.push(rol);
}
assert.deepStrictEqual(
  kapisiz, [],
  `Bu roller uygulamada kendi ekranina ULASAMIYOR: ${kapisiz.join(', ')}.\n`
  + 'HomeScreen icindeki KURUM_PANELLERI tablosuna giris eklenmeli. '
  + 'Panel Gezgini SAYILMAZ: o yalnizca yoneticiye ve preview kanalina acik bir test aracidir.',
);

/* ── 3. Gösterilen ekran navigatörde GERÇEKTEN kayıtlı olmalı ───── */
// Kayıtsız bir ekrana navigate etmek çalışma anında hata verir; kullanıcı
// düğmeye basar ve uygulama patlar. Testte yakalanması gereken tam bu.
const ekranlar = [...anaSayfa.matchAll(/ekran:\s*'([A-Za-z]+)'/g)].map((m) => m[1]);
for (const e of ekranlar) {
  assert.ok(
    new RegExp(`Screen\\s+name="${e}"`).test(navigator),
    `HomeScreen '${e}' ekranina yonlendiriyor ama MainScreen'de kayitli DEGIL — dugme cokerdi`,
  );
}

/* ── 4. Panel Gezgini üretimde açılmamalı ───────────────────────── */
// Test aracı; içinde her panele atlama var. Üretimde açık kalırsa yetki
// kapısı görsel olarak delinir (veri yine kurallarla korunur ama olmaz).
const gezgin = oku('main/PanelGezginiScreen.js');
assert.ok(/preview/.test(gezgin), 'PanelGezgini kanal kontrolunu kaybetmis');
assert.ok(/admin/i.test(gezgin), 'PanelGezgini yonetici kontrolunu kaybetmis');

console.log(`OK — rol erisimi: ${roller.length} rol, ${kurumPanelli.length} kurum paneli, hepsi ulasilabilir`);
