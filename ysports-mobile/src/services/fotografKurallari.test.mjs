/**
 * node src/services/fotografKurallari.test.mjs
 *
 * En kritik iddia: uygulamadaki sayılar storage.rules ile AYNI olmalı.
 * Ayrışırsa kullanıcı "yükleniyor" görür, sunucu reddeder, kimse sebebini
 * anlamaz. Bu yüzden test kural dosyasını GERÇEKTEN okuyup karşılaştırıyor.
 */
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

import {
  MAKS_BAYT, MIN_KENAR, IZINLI_UZANTILAR,
  dosyaUzantisi, icerikTuru, yolOlustur, dogrulaGorsel,
} from './fotografKurallari.js';

const KOK = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const kurallar = readFileSync(join(KOK, 'storage.rules'), 'utf8');

/* ── storage.rules ile eşitlik ─────────────────────────────────── */
{
  const m = kurallar.match(/profil\/\{uid\}\/\{file\}[\s\S]*?request\.resource\.size\s*<\s*(\d+)\s*\*\s*1024\s*\*\s*1024/);
  assert.ok(m, 'storage.rules icinde profil yolu icin boyut siniri bulunamadi');
  assert.strictEqual(
    Number(m[1]) * 1024 * 1024, MAKS_BAYT,
    `storage.rules ${m[1]} MB diyor, kod ${MAKS_BAYT / 1024 / 1024} MB diyor — ayrisma`,
  );

  // SVG kabul edilmemeli: 'image/*' yazilirsa SVG de gecer ve icine betik gomulebilir.
  assert.ok(
    /profil\/\{uid\}\/\{file\}[\s\S]*?image\/\(jpeg\|png\|webp\)/.test(kurallar),
    'storage.rules profil yolunda tur beyaz listesi yok (image/* SVG kabul eder)',
  );
  assert.ok(!('svg' in IZINLI_UZANTILAR), 'kodda SVG izinli — betik gomulebilir');
}

/* ── Video okuma sıkılaştırması geri alınmasın ─────────────────── */
{
  const videoBlok = kurallar.slice(kurallar.indexOf('/videos/{uid}/{file}'), kurallar.indexOf('/profil/{uid}/{file}'));
  assert.ok(
    !/allow read:\s*if\s+request\.auth\s*!=\s*null\s*;/.test(videoBlok),
    'videos okuma yeniden "giris yapan herkes" olmus — 18 yas alti videosu acilir',
  );
  assert.ok(/allow read:.*acikProfil\(uid\)/.test(videoBlok), 'videos okumasi visibility kontrolu yapmiyor');
}

/* ── dosyaUzantisi ─────────────────────────────────────────────── */
assert.strictEqual(dosyaUzantisi('file:///a/b/foto.JPG'), 'jpg', 'buyuk harf uzanti');
assert.strictEqual(dosyaUzantisi('file:///a/b/foto.png?x=1'), 'png', 'sorgu dizesi temizlenmeli');
assert.strictEqual(dosyaUzantisi('content://media/12345'), 'jpg', 'uzantisiz URI varsayilana dusmeli');
assert.strictEqual(dosyaUzantisi('file:///a/b/foto.gif'), 'jpg', 'izinsiz uzanti varsayilana dusmeli');
// En onemlisi: sonuc ASLA '/' icermemeli, yoksa storage.rules kalibi eslesmez.
for (const u of ['content://media/12345', 'file:///a/b/c', 'foto']) {
  assert.ok(!dosyaUzantisi(u).includes('/'), `uzanti icinde '/' var: ${u}`);
}

/* ── yolOlustur: tek seviye olmali ─────────────────────────────── */
{
  const y = yolOlustur('abc123', 'png');
  assert.ok(y.startsWith('profil/abc123/'), 'yol profil/{uid}/ ile baslamali');
  assert.strictEqual(y.split('/').length, 3, 'storage.rules tek seviye dosya bekliyor');
}

/* ── icerikTuru ────────────────────────────────────────────────── */
assert.strictEqual(icerikTuru('jpg'), 'image/jpeg');
assert.strictEqual(icerikTuru('WEBP'), 'image/webp');
assert.strictEqual(icerikTuru('bilinmeyen'), 'image/jpeg');

/* ── dogrulaGorsel ─────────────────────────────────────────────── */
assert.strictEqual(dogrulaGorsel({ uri: 'a/b.jpg', fileSize: 1000, width: 800, height: 800 }), null, 'gecerli gorsel reddedildi');
assert.ok(dogrulaGorsel({ uri: 'a/b.jpg', fileSize: MAKS_BAYT }), 'sinirdaki dosya kabul edildi (storage < kullaniyor)');
assert.ok(dogrulaGorsel({ uri: 'a/b.svg', fileSize: 10 }), 'SVG kabul edildi');
assert.ok(dogrulaGorsel({ uri: 'a/b.jpg', fileSize: 10, width: 100, height: 400 }), 'cok kucuk gorsel kabul edildi');
// Bilgi eksikse engelleme: bazi cihazlar fileSize/width dondurmuyor.
assert.strictEqual(dogrulaGorsel({ uri: 'a/b.jpg' }), null, 'olcu bilgisi yoksa engellememeli');

console.log('fotografKurallari: tum testler gecti');
