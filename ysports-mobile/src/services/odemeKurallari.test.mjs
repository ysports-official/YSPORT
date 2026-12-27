import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sponsorGorebilirMi, itirazYukseltilsinMi, uyariGonderilsinMi, gosterilecekHesaplar, kartMesaji } from './odemeKurallari.js';

test('18 altı kart sponsora yalnızca veli onayıyla görünür', () => {
  assert.equal(sponsorGorebilirMi({ yas: 16, veliOnayli: false }), false);
  assert.equal(sponsorGorebilirMi({ yas: 16 }), false);
  assert.equal(sponsorGorebilirMi({ yas: 16, veliOnayli: true }), true);
  assert.equal(sponsorGorebilirMi({ yas: 18 }), true);
  assert.equal(sponsorGorebilirMi({ yas: undefined, veliOnayli: true }), false);
});

test('itiraz 14 gün çözülmezse admin\'e yükselir', () => {
  const g = 86400000;
  assert.equal(itirazYukseltilsinMi({ itirazMs: 0, cozuldu: false, simdiMs: 13 * g }), false);
  assert.equal(itirazYukseltilsinMi({ itirazMs: 0, cozuldu: false, simdiMs: 14 * g }), true);
  assert.equal(itirazYukseltilsinMi({ itirazMs: 0, cozuldu: true, simdiMs: 30 * g }), false);
});

test('aynı hata için tek uyarı', () => {
  const s = new Set();
  assert.equal(uyariGonderilsinMi(s, 'OD-1', 'IBAN'), true);
  assert.equal(uyariGonderilsinMi(s, 'OD-1', 'IBAN'), false);
  assert.equal(uyariGonderilsinMi(s, 'OD-1', 'baska'), true);
});

test('doğrulanmamış sosyal hesap gösterilmez', () => {
  const r = gosterilecekHesaplar([{ ag: 'instagram', kullanici: '@a', dogrulandi: true }, { ag: 'tiktok', kullanici: '@b', dogrulandi: false }, null]);
  assert.deepEqual(r.map((h) => h.ag), ['instagram']);
});

test('kart paylaşım metninde bağlantı yok', () => {
  assert.equal(kartMesaji('Buğra Şükrü'), 'Buğra Şükrü — Y SPORTS sporcu kartı');
  assert.equal(kartMesaji(''), 'Sporcu — Y SPORTS sporcu kartı');
  assert.ok(!/https?:|\.app/.test(kartMesaji('İlkin Öz')), 'bize ait olmayan adres paylasilmaz');
});
