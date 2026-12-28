import { test } from 'node:test';
import assert from 'node:assert/strict';
import { denetciSina } from './bolumDenetimi.js';
import { SOZCUKLER } from '../data/yazimSozlugu.js';
import { SIK_YANLIS, VAKALAR, yazimBul, yazimDenetle } from './yazimAjani.js';
import { denetle, sozlukOku } from '../../scripts/yazimDenetle.mjs';
import { yazilariTopla } from '../../scripts/yaziTopla.mjs';

const sozluk = sozlukOku();
test('ajan kendi sınavını geçer', () => assert.deepEqual(denetciSina(yazimDenetle, VAKALAR), []));
test('sık yanlışların hepsi yakalanır, doğruları serbesttir', () => {
  for (const [y, d] of SIK_YANLIS) { assert.ok(yazimBul(y.replace('*', '')).length, y); assert.equal(yazimBul(d).length, 0, d); }
});
test('uygulamadaki ve sitedeki bütün yazılar temiz', () => {
  const y = yazilariTopla();
  assert.ok(y.length > 6000, `yalnız ${y.length} yazı toplandı`);
  assert.deepEqual(denetle(y, sozluk), []);
});
test('ölçüm: bozulan sözcüklerin en az %95’i yakalanır', (t) => {
  // Her 5 sözcükten biri; harf eksik, iki harf yer değişmiş, Türkçe harfi unutulmuş. Rastgele yok: sonuç her çalışmada aynı.
  const l = [...sozluk].filter((w) => /^\p{L}{5,}$/u.test(w)).filter((_, i) => i % 5 === 0), bul = (m) => denetle([{ yer: 'd', metin: m }], sozluk).length > 0;
  const boz = { 'eksik harf': (w, i) => w.slice(0, i) + w.slice(i + 1), 'yer değişmiş': (w, i) => w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2) };
  for (const [ad, f] of Object.entries(boz)) {
    const b = l.map((w) => [w, f(w, 1 + (w.length % (w.length - 3)))]).filter(([w, x]) => w !== x), n = b.filter(([, x]) => bul(x)).length;
    t.diagnostic(`${ad}: ${n}/${b.length}`); assert.ok(n / b.length > 0.95, `${ad} ${n}/${b.length}`);
  }
  const h = SOZCUKLER.split(' '), n = h.filter((w) => yazimBul(w.replace(/[çğıöşü]/g, (c) => ({ ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u' })[c])).length).length;
  t.diagnostic(`Türkçe harfi unutulmuş: ${n}/${h.length}`); assert.equal(n, h.length);
  assert.equal(h.filter((w) => yazimBul(w).length).length, 0, 'doğru yazılış yanlış sayıldı');
});
