import { test } from 'node:test';
import assert from 'node:assert/strict';
import { guncelleniyor, onayIstenen, METIN_NOTU } from './metinDurumu.js';
import { BELGELER, SOZLESMELER, gerekenBelgeler } from '../data/legalTexts.js';
import { metinleriOku } from './hukukAjani.js';
import { PAY_ORANLARI } from './ajanKurallari.js';

test('KVKK metinleri hiçbir zaman kapanmaz, her rolde istenir', () => {
  for (const b of Object.values(BELGELER)) assert.equal(guncelleniyor(b), false);
  for (const rol of ['sporcu', 'kulup', 'federasyon', 'temsilci', 'sponsor', 'izleyici', 'admin']) assert.ok(onayIstenen(rol).some((b) => b.anahtar === 'aydinlatma'), rol);
});

test('oranı eski sözleşme istenmez, oranı doğru sözleşme istenir', () => {
  for (const m of metinleriOku(SOZLESMELER, PAY_ORANLARI)) {
    assert.equal(guncelleniyor(SOZLESMELER[m.belge]), m.celiskiler.length > 0, m.belge);
    assert.equal(onayIstenen(m.belge).length, gerekenBelgeler(m.belge).length - (m.celiskiler.length ? 1 : 0), m.belge);
  }
  assert.equal(guncelleniyor(null), false);
});

test('not, uygulamanın oranlarını söyler ve kesin demez', () => {
  assert.match(METIN_NOTU, new RegExp(`il temsilcisi %${PAY_ORANLARI.temsilci}`));
  assert.match(METIN_NOTU, /Planlanan/);
});
