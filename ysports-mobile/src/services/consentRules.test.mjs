// node src/services/ConsentService.test.mjs
import assert from 'node:assert';
import { eksikHesapla } from './consentRules.js';
import { gerekenBelgeler, BELGELER, SOZLESMELER } from '../data/legalTexts.js';

// Roller elle yazilmaz — legalTexts'ten gelir, boylece anahtar degisirse
// test kendiliginde yeni role bakar (iltemsilcisi/temsilci karisikligi boyle cikti).
const ROLLER = Object.keys(SOZLESMELER);
assert.ok(ROLLER.includes('temsilci'), 'il temsilcisi rol anahtari RoleSelectScreen ile ayni olmali');
assert.ok(ROLLER.includes('admin'), 'admin rolu tanimli olmali');

// Sozlesmesi olan roller 3 belge, ic personel (admin) 2 belge onaylar.
const SOZLESMELI = ROLLER.filter(r => SOZLESMELER[r] !== null);
const SOZLESMESIZ = ROLLER.filter(r => SOZLESMELER[r] === null);
assert.ok(SOZLESMELI.length >= 4, 'en az 4 sozlesmeli rol olmali');
assert.deepStrictEqual(SOZLESMESIZ, ['admin'], 'yalnizca admin sozlesmesiz olmali');

// Admin: 2 belge (aydinlatma + acik riza), SPORCU SOZLESMESI GOSTERILMEMELI
const adminBelge = gerekenBelgeler('admin');
assert.strictEqual(adminBelge.length, 2, 'admin 2 belge onaylamali');
assert.ok(!adminBelge.some(b => b.anahtar === 'sozlesme'), 'admine sozlesme gosterilmemeli');
assert.ok(!adminBelge.some(b => b.metin === SOZLESMELER.sporcu.metin),
  'admine SPORCU sozlesmesi sizmamali');

// Bilinmeyen rol de sporcu sozlesmesine DUSMEMELI
const bilinmeyen = gerekenBelgeler('uydurma_rol');
assert.ok(!bilinmeyen.some(b => b.anahtar === 'sozlesme'),
  'taninmayan rol sporcu sozlesmesine dusmemeli');

// 1) Dört rolün hepsi 3 belge istemeli — biri eksikse o girişte kapı çalışmaz
for (const rol of SOZLESMELI) {
  const g = gerekenBelgeler(rol);
  assert.strictEqual(g.length, 3, `${rol}: 3 belge bekleniyor, ${g.length} geldi`);
  assert.deepStrictEqual(g.map(b => b.anahtar), ['aydinlatma', 'acik_riza', 'sozlesme'], rol);
  for (const b of g) {
    assert.ok(b.metin && b.metin.length > 500, `${rol}/${b.anahtar}: metin bos veya kisa`);
    assert.match(b.surum, /^[0-9a-f]{8}$/, `${rol}/${b.anahtar}: surum bicimi bozuk`);
  }
}

// 2) Hiç onay yoksa üçü de eksik
for (const rol of SOZLESMELI) {
  assert.strictEqual(eksikHesapla(null, rol).length, 3, rol);
  assert.strictEqual(eksikHesapla({}, rol).length, 3, rol);
}
assert.strictEqual(eksikHesapla({}, 'admin').length, 2, 'admin 2 eksik belge');

// 3) Doğru sürümler kayıtlıysa eksik YOK
const tamKayit = rol => Object.fromEntries(
  gerekenBelgeler(rol).map(b => [b.anahtar, { surum: b.surum }]));
for (const rol of ROLLER) {
  assert.strictEqual(eksikHesapla(tamKayit(rol), rol).length, 0, `${rol}: kapi acilmali`);
}

// 4) EN KRİTİK: metin değişince (sürüm eskiyince) kapı YENİDEN açılmalı
const eski = tamKayit('sporcu');
eski.sozlesme.surum = 'deadbeef';
const eksik = eksikHesapla(eski, 'sporcu');
assert.strictEqual(eksik.length, 1, 'eskimis sozlesme yeniden onay istemeli');
assert.strictEqual(eksik[0].anahtar, 'sozlesme');

// 5) Rolün sözleşmesi gerçekten farklı — sporcuya kulüp metni gösterilmemeli
assert.notStrictEqual(SOZLESMELER.sporcu.surum, SOZLESMELER.kulup.surum);
assert.notStrictEqual(SOZLESMELER.sporcu.surum, SOZLESMELER.temsilci.surum);

// 6) Bir rolün onayı diğer role geçmemeli (sözleşme sürümleri farklı)
const sporcuKaydi = tamKayit('sporcu');
assert.ok(eksikHesapla(sporcuKaydi, 'kulup').length >= 1,
  'sporcu onayi kulup girisini acmamali');

// 7) Aydınlatma ve açık rıza ayrı belgeler olmalı
assert.notStrictEqual(BELGELER.aydinlatma.surum, BELGELER.acik_riza.surum);

// 8) v2 kararı metinde: sporcu payı %80
assert.ok(SOZLESMELER.sporcu.metin.includes('%80'), 'sporcu sozlesmesi v2 olmali (%80)');
assert.ok(!SOZLESMELER.sporcu.metin.includes('%72'), 'v1 orani (%72) kalmamali');

console.log('OK — 15 kontrol gecti');
