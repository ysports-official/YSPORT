import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kullaniciAdiTemizle, dogrulamaKodu, kartTamamlanma, ILLER, SOSYAL_AGLAR } from './kartKurallari.js';

test('kullanıcı adı @, düz ve link olarak temizlenir', () => {
  assert.deepEqual(kullaniciAdiTemizle('instagram', '@omer.yuzer'), { ok: true, kullanici: 'omer.yuzer' });
  assert.deepEqual(kullaniciAdiTemizle('instagram', 'https://www.instagram.com/omer.yuzer/?igsh=x'), { ok: true, kullanici: 'omer.yuzer' });
  assert.deepEqual(kullaniciAdiTemizle('tiktok', 'https://www.tiktok.com/@eymenkosar'), { ok: true, kullanici: 'eymenkosar' });
  assert.deepEqual(kullaniciAdiTemizle('x', 'https://twitter.com/bugra10'), { ok: true, kullanici: 'bugra10' });
});

test('yanlış ağ linki ve geçersiz ad reddedilir', () => {
  assert.equal(kullaniciAdiTemizle('instagram', 'https://tiktok.com/@a').ok, false);
  assert.equal(kullaniciAdiTemizle('instagram', 'ad soyad').ok, false);
  assert.equal(kullaniciAdiTemizle('instagram', '').ok, false);
  assert.equal(kullaniciAdiTemizle('facebook', 'x').ok, false);
});

test('doğrulama kodu 6 hane ve sabit', () => {
  const k = dogrulamaKodu('uid-123');
  assert.match(k, /^\d{6}$/);
  assert.equal(dogrulamaKodu('uid-123'), k);
  assert.notEqual(dogrulamaKodu('uid-124'), k);
});

test('kart tamamlanma yüzdesi', () => {
  assert.equal(kartTamamlanma({}).yuzde, 0);
  const r = kartTamamlanma({ fotoUrl: 'u', sporDali: 'Yüzme', sehir: 'İzmir', sosyal: { instagram: '' } });
  assert.equal(r.yuzde, 50);
  assert.deepEqual(r.eksik, ['Tanıtım videosu', 'Sosyal medya hesabı']);
  assert.equal(kartTamamlanma({ fotoUrl: 'u', sporDali: 'a', sehir: 'b', videoVar: true, sosyal: { x: 'a' } }).yuzde, 100);
});

test('81 il ve 4 ağ', () => {
  assert.equal(ILLER.length, 81);
  assert.equal(new Set(ILLER).size, 81);
  assert.deepEqual(SOSYAL_AGLAR.map((a) => a.ag), ['instagram', 'tiktok', 'youtube', 'x', 'facebook']);
});
