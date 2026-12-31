import { test } from 'node:test';
import assert from 'node:assert/strict';
import { kullaniciAdiTemizle, dogrulamaKodu, kartTamamlanma, ILLER, SOSYAL_AGLAR, sosyalListe, sifirlanacakAglar } from './kartKurallari.js';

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
  assert.equal(kullaniciAdiTemizle('linkedin', 'x').ok, false);
});

test('facebook: ad, bağlantı ve numaralı profil', () => {
  const f = (x) => kullaniciAdiTemizle('facebook', x);
  assert.equal(f('@omer.yuzer').kullanici, 'omer.yuzer');
  assert.equal(f('https://m.facebook.com/omer.yuzer?mibextid=x').kullanici, 'omer.yuzer');
  assert.equal(f('https://www.facebook.com/profile.php?id=100012345678901').kullanici, '100012345678901');
  assert.equal(f('https://www.facebook.com/people/Omer-Yuzer/100012345678901/').kullanici, '100012345678901');
  for (const x of ['https://www.facebook.com/share/1AbCdE/', 'https://www.facebook.com/profile.php', 'https://facebook.com.kotu.site/omer.yuzer', 'https://instagram.com/omer.yuzer', 'Ömer Yüzer', 'ab']) assert.equal(f(x).ok, false, x);
});

test('temsilci yalnız bekleyen hesabı görür; değişen hesabın onayı düşer', () => {
  const r = sosyalListe([{ id: 'u1', ad: 'Ali', soyad: 'Can', sosyal: { instagram: 'ali', tiktok: 'ali2', x: 'ali3', youtube: '' }, sosyalDogrulama: { tiktok: true, x: false } }, { id: 'u2' }]);
  assert.deepEqual(r.bekleyen.map((h) => [h.ad, h.ag, h.url, h.kod]), [['Ali Can', 'instagram', 'https://instagram.com/ali', dogrulamaKodu('u1')]]);
  assert.deepEqual(r.onayli.map((h) => h.ag), ['tiktok']);
  assert.deepEqual(sifirlanacakAglar({ instagram: 'a', x: 'b' }, { instagram: 'unlu', x: 'b' }, { instagram: true, x: true, tiktok: false }), ['instagram', 'tiktok']);
  assert.deepEqual(sifirlanacakAglar(undefined, {}, undefined), []);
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

test('81 il ve 5 ağ', () => {
  assert.equal(ILLER.length, 81);
  assert.equal(new Set(ILLER).size, 81);
  assert.deepEqual(SOSYAL_AGLAR.map((a) => a.ag), ['instagram', 'facebook', 'tiktok', 'youtube', 'x']);
});
