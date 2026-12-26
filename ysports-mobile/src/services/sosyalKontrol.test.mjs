import { test } from 'node:test';
import assert from 'node:assert/strict';
import { bioKoduDurumu, takipciSupheliMi, kontrolZamaniMi, gunlukSonuc } from './sosyalKontrol.js';

test('biyografide kod bulunur, parça eşleşme sayılmaz', () => {
  assert.equal(bioKoduDurumu('Güreşçi 🇹🇷 108402', '108402'), 'dogrulandi');
  assert.equal(bioKoduDurumu('kod:108402.', '108402'), 'dogrulandi');
  assert.equal(bioKoduDurumu('11084021', '108402'), 'kod_yok');
  assert.equal(bioKoduDurumu('', '108402'), 'kod_yok');
  assert.equal(bioKoduDurumu(undefined, '108402'), 'okunamadi');
  assert.equal(bioKoduDurumu('108402', 'abc'), 'okunamadi');
});

test('şüpheli takipçi sıçraması', () => {
  assert.equal(takipciSupheliMi(1000, 1100), false);
  assert.equal(takipciSupheliMi(1000, 2000), true);
  assert.equal(takipciSupheliMi(100000, 101000), false);
  assert.equal(takipciSupheliMi(0, 400), false);
  assert.equal(takipciSupheliMi(0, 600), true);
  assert.equal(takipciSupheliMi(null, 600), false);
});

test('günlük kontrol zamanı', () => {
  const saat = 3600000;
  assert.equal(kontrolZamaniMi(undefined, 0), true);
  assert.equal(kontrolZamaniMi(0, 19 * saat), false);
  assert.equal(kontrolZamaniMi(0, 20 * saat), true);
});

test('kod silinirse doğrulama düşer', () => {
  const a = gunlukSonuc({ ag: 'youtube', bio: 'kanal 123456', takipci: 10, oncekiTakipci: 9, kod: '123456', simdiMs: 1 });
  const b = gunlukSonuc({ ag: 'youtube', bio: 'kanal', takipci: 10, oncekiTakipci: 10, kod: '123456', simdiMs: 2 });
  assert.equal(a.dogrulandi, true);
  assert.equal(b.dogrulandi, false);
  assert.equal(b.durum, 'kod_yok');
});

test('tekrar tekrar: 10.000 rastgele biyografi asla yanlış pozitif vermez', () => {
  let x = 7;
  const r = () => ((x = (x * 48271) % 2147483647) / 2147483647);
  for (let i = 0; i < 10000; i++) {
    const kod = String(Math.floor(r() * 1e6)).padStart(6, '0');
    let bio = '';
    for (let j = 0; j < 30; j++) bio += 'ab 1'[Math.floor(r() * 4)];
    const beklenen = bio.includes(kod) ? 'dogrulandi' : 'kod_yok';
    assert.equal(bioKoduDurumu(bio, kod), beklenen);
  }
});
