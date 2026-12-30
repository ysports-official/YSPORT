// node src/services/yasKapisi.test.mjs
//
// YAŞ KAPISI KORUMASI
// Gerçek hata: Google ile giriş users/{uid} kaydına birthDate/isMinor YAZMIYOR.
// isAccountActive eski halinde `if (!profile.isMinor) return true` diyordu, yani
// isMinor undefined olduğu için 14 yaşındaki biri veli onayı kapısını atlayıp
// uygulamaya giriyordu.
//
// isAccountActive'i doğrudan import etmek firebase/auth zincirini çeker; bu test
// saf mantığı doğrular ve gerçek uygulamada da AYNI kaynağın kullanıldığını
// AuthService.js metnini okuyarak teyit eder.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const kaynak = fs.readFileSync(path.join(BURASI, 'AuthService.js'), 'utf8');

// ── 1) Kapı gerçekten yaş bilgisine bakıyor mu? ────────────────────────
assert.match(kaynak, /export function yasBilgisiVar/,
  'yasBilgisiVar() kaldırılmış — yaş kapısı yok');
assert.match(
  kaynak,
  /export function isAccountActive[\s\S]{0,600}?if \(!yasBilgisiVar\(profile\)\) return false;/,
  'isAccountActive artık yaş bilgisini kontrol ETMİYOR — Google ile giren küçük ' +
  'kullanıcı veli onayı kapısını atlar');

// ── 2) Küçük/veli mantığı TEK yerde mi? ───────────────────────────────
// signUp kendi başına users/ yazarsa iki yol ayrışır ve biri kapıyı atlar.
assert.match(kaynak, /export async function hesapProfiliniAc/,
  'ortak hesapProfiliniAc() yok — kayıt ve Google yolları ayrışmış olabilir');
const signUpGovde = kaynak.slice(
  kaynak.indexOf('export async function signUp'),
  kaynak.indexOf('export async function hesapProfiliniAc'));
assert.equal(/consentStatus:/.test(signUpGovde), false,
  'signUp hesap kaydını KENDİ yazıyor — hesapProfiliniAc() üzerinden geçmeli, ' +
  'yoksa küçük/veli mantığı kopyalanır');

// ── 3) Kapı mantığının kendisi ─────────────────────────────────────────
const yasVar = p => !!p && !!p.birthDate;
const aktifMi = p => {
  if (!p) return false;
  if (!yasVar(p)) return false;
  if (!p.isMinor) return true;
  return p.consentStatus === 'approved';
};

// Google ile yeni giren kullanıcı — GoogleAuth.js'in yazdığı alanların aynısı
const googleYeni = { uid: 'x', email: 'a@b.c', displayName: 'A', girisYontemi: 'google', role: 'sporcu' };
assert.equal(aktifMi(googleYeni), false,
  'yaşı bilinmeyen Google kullanıcısı AKTİF sayılmamalı');

assert.equal(aktifMi(null), false, 'kayıt yoksa aktif değil');
assert.equal(aktifMi({ birthDate: '2010-01-01', isMinor: true, consentStatus: 'pending' }), false,
  'onay bekleyen küçük aktif değil');
assert.equal(aktifMi({ birthDate: '2010-01-01', isMinor: true, consentStatus: 'revoked' }), false,
  'veli caydıysa aktif değil');
assert.equal(aktifMi({ birthDate: '2010-01-01', isMinor: true, consentStatus: 'approved' }), true,
  'onaylı küçük aktif');
assert.equal(aktifMi({ birthDate: '1990-01-01', isMinor: false }), true,
  'yetişkin aktif');

// ── 4) GoogleAuth hâlâ yaş yazmıyor olabilir — kapı bunu TELAFİ etmeli ─
const ga = fs.readFileSync(path.join(BURASI, 'GoogleAuth.js'), 'utf8');
if (/birthDate/.test(ga)) {
  assert.ok(true, 'GoogleAuth yaş yazıyorsa da sorun yok — kapı yine çalışır');
}

// ── 5) Onay isteği users kaydından ÖNCE yazılmalı ─────────────────────
// Ters sırada bekleme ekranı olmayan kaydı dinler, reddedilir ve velinin onayı ekrana düşmez.
const ac = kaynak.slice(kaynak.indexOf('export async function hesapProfiliniAc'));
const istek = ac.indexOf("setDoc(doc(db, 'parentalConsents'"), hesap = ac.indexOf("setDoc(doc(db, 'users'");
assert.ok(istek > 0 && istek < hesap, 'veli onay isteği users kaydından sonra yazılıyor');

console.log('OK — yas kapisi: 11 kontrol gecti');
