import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sponsoraGorunurMu, sponsorProfili } from './sponsorGorunum.js';

test('18 yaş altı yalnız veli onayıyla görünür; yaşı bilinmeyen çocuk sayılır', () => {
  assert.equal(sponsoraGorunurMu({ visibility: 'public', isMinor: false }), true);
  assert.equal(sponsoraGorunurMu({ visibility: 'public', isMinor: true, consentStatus: 'pending' }), false);
  assert.equal(sponsoraGorunurMu({ visibility: 'public', isMinor: true, consentStatus: 'approved' }), true);
  assert.equal(sponsoraGorunurMu({ visibility: 'public' }), false);
  assert.equal(sponsoraGorunurMu({ visibility: 'restricted', isMinor: false }), false);
});

test('profil izin listesi: sağlık, ölçüm, kulüp, puan, e-posta, doğum tarihi geçmez; doğrulanmamış sosyal gizli', () => {
  const p = sponsorProfili('u1', {
    ad: 'Ali', kulup: 'X SK', siklet_kg: 60, maglubiyet: 2, olcumler: { a: 1 }, soyad: 'Kaya', sporDali: 'Boks', sehir: 'İzmir', isMinor: false,
    birthDate: '2000-01-01', email: 'a@b.c', parentEmail: 'v@b.c', sgdScore: 80, piyasaBandi: 'x',
    uyku_suresi: 7, agri_siddet: 3, dinlenik_nabiz: 60,
    sosyal: { instagram: 'ali', tiktok: 'alik' }, sosyalDogrulama: { instagram: true },
  });
  for (const k of ['birthDate', 'email', 'parentEmail', 'sgdScore', 'piyasaBandi', 'uyku_suresi', 'agri_siddet', 'dinlenik_nabiz', 'kulup', 'siklet_kg', 'maglubiyet', 'olcumler']) {
    assert.ok(!(k in p), `${k} sponsora gitmemeli`);
  }
  assert.deepEqual(p.sosyal, { instagram: 'ali' });
  assert.equal(p.ad, 'Ali Kaya');
});
