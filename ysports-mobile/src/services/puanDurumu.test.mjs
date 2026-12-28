import { test } from 'node:test';
import assert from 'node:assert/strict';
import { olcumSayisi, puanBekliyor, puanlanabilir } from './puanDurumu.js';
import { olayKimligi } from './odemeTakip.js';

test('genel puan çıkmayan dalda doğrulama yeter, çıkan dalda puan beklenir', () => {
  assert.equal(puanlanabilir('Judo'), true); assert.equal(puanlanabilir('Okçuluk'), false); assert.equal(puanlanabilir(undefined), true);
  assert.equal(puanBekliyor({ sporDali: 'Judo', sgdScore: null, sgdDogrulayan: 't' }), true);
  assert.equal(puanBekliyor({ sporDali: 'Judo', sgdScore: 0 }), false);
  assert.equal(puanBekliyor({ sporDali: 'Okçuluk', sgdScore: null, sgdDogrulayan: 't' }), false);
  assert.equal(puanBekliyor({ sporDali: 'Okçuluk', sgdScore: null }), true);
  assert.equal(olcumSayisi('Judo', { mac: 3, dikey_sicrama: 40, mekik_30sn: 20 }), 2);
  assert.equal(olcumSayisi('Okçuluk', { puan: 3 }), 1);
});
test('aynı belge aynı kimliği alır; iptal edilen yeniden girilebilir', () => {
  const o = { tur: 'odeme', anlasmaId: 'a', belgeNo: 'D/1' }, k = olayKimligi(o, []);
  assert.equal(k, 'odeme_D%2F1'); assert.equal(olayKimligi(o, [{ ...o, id: k }]), k);
  assert.equal(olayKimligi(o, [{ ...o, id: k }, { tur: 'iptal', hedef: k, id: 'i' }]), 'odeme_D%2F1#1');
  assert.equal(olayKimligi({ tur: 'fatura', anlasmaId: 'a' }, []), 'fatura_a');
  assert.equal(olayKimligi({ tur: 'iptal', hedef: 'x' }, []), 'iptal_x');
});
