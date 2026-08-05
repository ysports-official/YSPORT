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

console.log(`OK — app_bundle.html: ${bloklar.length} script blogu gecerli, yasak birim etiketi yok`);
