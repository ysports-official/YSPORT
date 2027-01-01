import assert from 'node:assert/strict';
import test from 'node:test';
import { kuyrukEkle, kuyrukTemizle } from './soruKuyrugu.js';

const S = (soru, tur = 'emin_degil', beklenen = 'a') => ({ soru, tur, beklenen });
test('dolu kuyruk yeni eksiği alır, en eski "emin değil" düşer', () => {
  const l = kuyrukEkle([S('bir', 'yanlis'), S('iki'), S('üç')], [], S('dört'), 3);
  assert.deepEqual(l.map((x) => x.soru), ['bir', 'üç', 'dört']);
});
test('kanun değişikliği dolu kuyruğa da yazılır ve hiç düşmez', () => {
  const k = [S('KDV Kanunu değişti', 'mevzuat'), S('iki', 'yanlis')];
  let l = kuyrukEkle(k, [], S('TMK değişti', 'mevzuat'), 2);
  assert.deepEqual(l.map((x) => x.tur), ['mevzuat', 'mevzuat']);
  l = kuyrukEkle(l, [], S('KVK değişti', 'mevzuat'), 2);
  assert.equal(l.length, 3);
  assert.equal(kuyrukTemizle(l, ['KDV Kanunu değişti'], () => 'a').length, 3);
});
test('aynı soru ve bakılıp geçilen soru yeniden girmez', () => {
  const k = [S('Nasıl yaparım?')];
  assert.equal(kuyrukEkle(k, [], S('nasıl yaparım')), k);
  assert.equal(kuyrukEkle(k, ['Bu durum normal mi?'], S('bu durum normal mi')), k);
});
test('düzelen ve geçilen soru düşer, sorulamayan kalır', () => {
  const l = kuyrukTemizle([S('düzeldi'), S('hâlâ yanlış'), S('geç'), S('sorulamaz')], ['geç'], (x) => ({ düzeldi: 'a', 'hâlâ yanlış': 'b' })[x.soru]);
  assert.deepEqual(l.map((x) => x.soru), ['hâlâ yanlış', 'sorulamaz']);
});
