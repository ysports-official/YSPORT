import { test } from 'node:test';
import assert from 'node:assert/strict';
import { imzaYoluTemizle, yazdirmaAdresi, tarihMetni, SITE } from './imzaKurallari.js';

const cizgi = 'M 10 10 L 20 20 L 30 25 L 40 30 L 50 35 L 60 40';

test('geçerli çizgi korunur, kendi çıktısı yeniden temizlenebilir', () => {
  const t = imzaYoluTemizle(cizgi);
  assert.equal(t, cizgi);
  assert.equal(imzaYoluTemizle(t), t);
});

test('kutu dışı kırpılır, ondalık yuvarlanır', () => {
  assert.equal(imzaYoluTemizle('M -5 500 L 1.6 2.4 L 3 3 L 4 4 L 5 5 L 6 6'), 'M 0 120 L 2 2 L 3 3 L 4 4 L 5 5 L 6 6');
});

test('kötü girdi reddedilir: betik, eksik sayı, tek nokta', () => {
  assert.equal(imzaYoluTemizle('M 1 1 L 2 2"/><script>'), null);
  assert.equal(imzaYoluTemizle('M 1 L 2 2'), null);
  assert.equal(imzaYoluTemizle('M 1 1 L 2 2'), null);
  assert.equal(imzaYoluTemizle(''), null);
  assert.equal(imzaYoluTemizle(42), null);
});

test('çok uzun imza reddedilir', () => {
  assert.equal(imzaYoluTemizle('M 1 1' + ' L 100 100'.repeat(1000)), null);
});

test('yazdırma adresi: kişisel bilgi # sonrasında, sayfa yolu sabit', () => {
  const a = yazdirmaAdresi({ anahtar: 'sporcu', ad: 'Ali Kaya', ms: Date.UTC(2026, 11, 21, 7, 5), surum: 'abc', imza: cizgi });
  const [sol, sag] = a.split('#');
  assert.equal(sol, `${SITE}/sozlesme/sporcu.html`);
  const p = new URLSearchParams(sag);
  assert.equal(p.get('ad'), 'Ali Kaya');
  assert.equal(p.get('imza'), cizgi);
  assert.equal(p.get('surum'), 'abc');
  assert.ok(!sol.includes('Ali'));
});

test('imzasız adres yalnız sayfadır', () => {
  assert.equal(yazdirmaAdresi({ anahtar: 'aydinlatma' }), `${SITE}/sozlesme/aydinlatma.html`);
  assert.match(tarihMetni(Date.now()), /^\d\d\.\d\d\.\d{4} \d\d:\d\d$/);
});
