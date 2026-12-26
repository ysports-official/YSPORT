// node src/services/bundle.test.mjs
//
// WEBVIEW PAKETİ SÖZDİZİMİ KORUMASI
//
// assets/app_bundle.html, AI Kamera ekranının TAMAMINI taşıyor (MediaPipe poz
// tespiti, Firebase başlatma, sayfa geçişi). Metro bu dosyayı derlemez —
// düz bir varlık olarak paketlenir. Yani içindeki bir sözdizimi hatası
// derlemede YAKALANMAZ, yalnızca çalışma anında ortaya çıkar.
//
// GERÇEKTEN OLDU: `let _gTarget` aynı kapsamda İKİ KEZ tanımlanmıştı.
// Aynı kapsamda ikinci `let` parse zamanı SyntaxError'udur ve tarayıcı o
// script bloğunu HİÇ çalıştırmaz — dosyadaki tüm JavaScript ölüydü.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const paketYolu = path.resolve(BURASI, '..', '..', 'assets', 'app_bundle.html');

assert.ok(fs.existsSync(paketYolu), 'assets/app_bundle.html bulunamadı');
const kaynak = fs.readFileSync(paketYolu, 'utf8');

// Yalnızca gömülü script'ler; src= ile dışarıdan gelenler bizim değil.
const bloklar = [...kaynak.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g)]
  .map(m => m[1]);

assert.ok(bloklar.length > 0, 'gömülü <script> bloğu bulunamadı — tarayıcı bozuk olabilir');

const hatalar = [];
bloklar.forEach((govde, i) => {
  try {
    // new Function gövdeyi PARSE eder ama ÇALIŞTIRMAZ — tam istediğimiz şey.
    // eslint-disable-next-line no-new-func
    new Function(govde);
  } catch (e) {
    hatalar.push(`  script bloğu #${i}: ${e.message}`);
  }
});

assert.deepEqual(hatalar, [],
  'app_bundle.html içinde SÖZDİZİMİ HATASI — tarayıcı bu bloğu HİÇ çalıştırmaz,\n'
  + 'yani AI Kamera ve WebView içindeki her şey ölü olur:\n' + hatalar.join('\n'));

// Sahte ölçüm nöbeti: katalogdaki `yasak_alanlar` uygulamada geri gelmesin.
// "Kuvvet (kg)" ve "Hız (m/s)" etiketleri bir kez kaldırıldı; geri eklenirse
// bu test çöksün.
// Yalnızca EKRANDA GÖRÜNEN etiketlere bakılır (>...< arası). Kod yorumlarında
// "Kuvvet (kg) diye gösteriliyordu" gibi açıklamalar geçebilir; onlar sorun değil.
const gorunenEtiketler = [...kaynak.matchAll(/>([^<>{}]{2,40})</g)].map(m => m[1].trim());
for (const yasak of ['Kuvvet (kg)', 'Hız (m/s)', 'Maks Kuvvet (kg)', 'Maks Hız (m/s)']) {
  assert.equal(gorunenEtiketler.includes(yasak), false,
    `Yasak birim etiketi ekranda geri gelmiş: "${yasak}". Tek kameradan mutlak `
    + 'birim ölçülemez; sports_catalog.json → yasak_alanlar.');
}

// ── AÇILIŞTA PATLAYAN DOM ERİŞİMİ ──────────────────────────────────────
// `recalcSgdSim()` HTML'de HİÇ OLMAYAN dört öğenin `.value`'sunu okuyordu
// (slSgs, slYas, slMedal, slMedia — kaldırılmış bir simülatörden kalma).
// getElementById null döndüğü için TypeError fırlıyor, initApp tam orada
// kesiliyor ve kullanıcı sonsuza kadar "YÜKLENİYOR..." ekranında kalıyordu.
//
// Bu dosya Metro tarafından DERLENMEZ; böyle bir hatayı yakalayacak başka
// hiçbir koruma yok. Açılış zincirindeki fonksiyonları burada denetliyoruz.
const ACILIS_FONKSIYONLARI = [
  'buildTicker', 'updateMobileComm', 'recalcSgdSim',
  'renderSportsMob', 'buildAthletesListMob',
];

const kayipErisim = [];
for (const fn of ACILIS_FONKSIYONLARI) {
  const bas = kaynak.indexOf(`function ${fn}`);
  if (bas < 0) continue;                       // fonksiyon kaldırılmışsa sorun değil
  const son = kaynak.indexOf('\nfunction ', bas + 1);
  const govde = kaynak.slice(bas, son < 0 ? bas + 3000 : son);

  // KORUMA TANIMA: fonksiyon, öğe yoksa erken çıkıyorsa güvenlidir.
  // Aranan desen: `const x = document.getElementById(...)` ardından
  // `if (!x) return;`. Böyle bir çıkış varsa sonraki erişimler o noktaya
  // hiç ulaşmaz, dolayısıyla patlamaz.
  if (/if\s*\(\s*!\s*[A-Za-z_$][\w$]*\s*\)\s*return\s*;/.test(govde)) continue;

  for (const m of govde.matchAll(
    /getElementById\('([a-zA-Z0-9_]+)'\)\s*\.\s*(value|textContent|innerHTML)/g)) {
    const [, id, ozellik] = m;
    // Guard varsa (erken return ile korunuyorsa) sorun değil; burada yalnızca
    // HTML'de HİÇ BULUNMAYAN kimlikleri arıyoruz.
    if (!kaynak.includes(`id="${id}"`)) {
      kayipErisim.push(`${fn}() → getElementById('${id}').${ozellik}`);
    }
  }
}

assert.deepEqual([...new Set(kayipErisim)], [],
  'Açılış zincirinde HTML\'de OLMAYAN öğeye erişim — AI ekranı açılışta patlar:\n  '
  + [...new Set(kayipErisim)].join('\n  '));

console.log(`OK — app_bundle.html: ${bloklar.length} script blogu gecerli, `
  + 'yasak birim etiketi yok, acilis zincirinde kayip DOM erisimi yok');
