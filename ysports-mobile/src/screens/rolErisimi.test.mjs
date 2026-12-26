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
  if (rol === 'sponsor') {                              // kendi ekranı Piyasa sekmesi
    if (!/sponsor:\s*\['Market'/.test(navigator)) kapisiz.push(rol);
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

/* ── 2b. Her rolün "Bana Özel" sekmesi olmalı ─────────────────────── */
// Çıkış, sözleşme ve hesap silme her rolde AYNI yerde (21 Ara 2026).
// Yeni rol eklenip bu sekme unutulursa o rol çıkış yapamaz / hesabını silemez.
for (const rol of roller) {
  const m = navigator.match(new RegExp(`\\b${rol}:\\s*\\[([^\\]]*)\\]`));
  assert.ok(m, `ROL_SEKMELERI icinde '${rol}' yok`);
  assert.ok(/'BanaOzel'\s*$/.test(m[1].trim()), `'${rol}' rolunun son sekmesi 'BanaOzel' degil: [${m[1]}]`);
}
assert.ok(/Tab\.Screen\s+name="BanaOzel"/.test(navigator), 'BanaOzel sekmesi navigatorde kayitli degil');

// Sponsora ölçüm/puan gösteren sekme açılmamalı (Sponsor Aracılık Sözleşmesi m.8.2).
// Yetenek Avı ve Branşlar puan gösterir; sponsora eklenecekse önce süzgeç gerekir.
assert.match(navigator, /sponsor:\s*\['Market', 'BanaOzel'\]/, 'sponsorun sekmeleri degisti: puan gosteren ekran acilmis olabilir');

/* ── 2c. Bana Özel satırları kayıtlı ekrana gitmeli ───────────────── */
// Satırın `ekran`ı BanaOzelStack'te, `sekme`si Tab'da kayıtlı değilse dokununca
// uygulama hata verir. Kayıt listesi MainScreen'deki BanaOzelStack fonksiyonundan okunur.
const banaOzel = oku('main/BanaOzelScreen.js');
const yigin = navigator.slice(navigator.indexOf('function BanaOzelStack'), navigator.indexOf('// ─── Sekme ikonu'));
const yiginEkran = new Set([...yigin.matchAll(/name="([A-Za-z]+)"/g)].map((m) => m[1]));
const sekmeler = new Set([...navigator.matchAll(/Tab\.Screen\s+name="([A-Za-z]+)"/g)].map((m) => m[1]));
const tablo = banaOzel.slice(banaOzel.indexOf('const KURUM ='), banaOzel.indexOf('const KURUM_KOLEKSIYONU'));
for (const m of tablo.matchAll(/\{[^{}]*baslik: '([^']+)'[^{}]*\}/g)) {
  const satir = m[0];
  const sekme = satir.match(/sekme: '([A-Za-z]+)'/)?.[1];
  const ekran = satir.match(/ekran(?:: '|: panel)([A-Za-z]*)/)?.[1];
  if (sekme) assert.ok(sekmeler.has(sekme), `Bana Ozel '${m[1]}': '${sekme}' sekmesi yok`);
  else if (ekran) assert.ok(yiginEkran.has(ekran), `Bana Ozel '${m[1]}': '${ekran}' BanaOzelStack'te kayitli degil`);
}
for (const e of ['KulupPanel', 'FederasyonPanel', 'IlTemsilcisiPanel', 'ProfileSettings', 'ContractView', 'HesapSil', 'SporcuListesi', 'Paketler', 'SozlesmeImza']) {
  assert.ok(yiginEkran.has(e), `BanaOzelStack'te '${e}' kayitli degil`);
}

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
