import { test } from 'node:test';
import assert from 'node:assert/strict';
import { odemeDagit, dagitilabilirMi, dagitimTarihi, sponsorGorebilirMi, VARSAYILAN_ORANLAR } from './odemeKurallari.js';

const tam = {
  sporcu: { id: 's', ibanOnayli: true },
  kulup: { id: 'k', ibanOnayli: true },
  federasyon: { id: 'f', ibanOnayli: true },
  temsilci: { id: 't', ibanOnayli: true },
};
const topla = (p) => Object.values(p).reduce((a, b) => a + b, 0);

test('varsayılan oranlar 75/5/5/5/10 ve toplam 100', () => {
  assert.deepEqual({ ...VARSAYILAN_ORANLAR }, { sporcu: 75, kulup: 5, federasyon: 5, temsilci: 5, platform: 10 });
});

test('10.000 TL doğru bölünür', () => {
  const r = odemeDagit(1_000_000, tam);
  assert.equal(r.ok, true);
  assert.deepEqual(r.paylar, { sporcu: 750_000, kulup: 50_000, federasyon: 50_000, temsilci: 50_000, platform: 100_000 });
});

test('yuvarlama artığı platforma, toplam her zaman tutara eşit', () => {
  for (const t of [1, 7, 99, 333, 100_001, 123_457]) {
    const r = odemeDagit(t, tam);
    assert.equal(r.ok, true);
    assert.equal(topla(r.paylar), t);
  }
});

test('kulübü olmayan sporcuda kulüp payı sporcuya geçer', () => {
  const r = odemeDagit(1_000_000, { ...tam, kulup: null });
  assert.equal(r.paylar.sporcu, 800_000);
  assert.equal(r.paylar.kulup, 0);
  assert.equal(topla(r.paylar), 1_000_000);
});

test('IBAN onaylı değilse dağıtım başlamaz', () => {
  const r = odemeDagit(1_000_000, { ...tam, federasyon: { id: 'f', ibanOnayli: false } });
  assert.equal(r.ok, false);
});

test('temsilci yoksa dağıtım başlamaz (para başkasına kaymaz)', () => {
  assert.equal(odemeDagit(1_000_000, { ...tam, temsilci: null }).ok, false);
});

test('geçersiz tutar ve oranlar reddedilir', () => {
  assert.equal(odemeDagit(10.5, tam).ok, false);
  assert.equal(odemeDagit(0, tam).ok, false);
  assert.equal(odemeDagit(100, tam, { ...VARSAYILAN_ORANLAR, platform: 11 }).ok, false);
});

test('10 gün dolmadan ve itirazda dağıtılmaz', () => {
  const odeme = Date.UTC(2026, 11, 1);
  const gun = 86_400_000;
  assert.equal(dagitimTarihi(odeme), odeme + 10 * gun);
  assert.equal(dagitilabilirMi({ odemeMs: odeme, itirazVar: false, simdiMs: odeme + 9 * gun }), false);
  assert.equal(dagitilabilirMi({ odemeMs: odeme, itirazVar: false, simdiMs: odeme + 10 * gun }), true);
  assert.equal(dagitilabilirMi({ odemeMs: odeme, itirazVar: true, simdiMs: odeme + 30 * gun }), false);
});

test('18 altı kart sponsora yalnızca veli onayıyla görünür', () => {
  assert.equal(sponsorGorebilirMi({ yas: 16, veliOnayli: false }), false);
  assert.equal(sponsorGorebilirMi({ yas: 16 }), false);
  assert.equal(sponsorGorebilirMi({ yas: 16, veliOnayli: true }), true);
  assert.equal(sponsorGorebilirMi({ yas: 18 }), true);
  assert.equal(sponsorGorebilirMi({ yas: undefined, veliOnayli: true }), false);
});
