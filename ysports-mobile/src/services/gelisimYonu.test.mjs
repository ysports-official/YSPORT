import { test } from 'node:test';
import assert from 'node:assert/strict';
import { egilim, gelisimYonu, GELISIM_NOTU, KOSUL } from './gelisimYonu.js';
import { aiSerileri } from './aiSeansKurallari.js';

const G = 864e5, T0 = 1.8e12;
const seri = (d, ara = 7) => d.map((deger, i) => ({ t: T0 + i * ara * G, deger }));
const rs = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;

test('yön: süre düşünce iyileşir, hız düşünce geriler', () => {
  assert.equal(egilim(seri([2.2, 2.15, 2.08, 2.0, 1.95]), -1, 4).durum, 'yukseliyor');
  assert.equal(egilim(seri([24, 23, 22, 21]), 1, 4).durum, 'geriledi');
  assert.equal(egilim(seri([20, 20.2, 19.9, 20.1, 20]), 1, 4).durum, 'ayni');
});
test('az ölçüm, tek güne sıkışan ölçüm ve boş veri karar üretmez', () => {
  for (const s of [[], seri([1, 2, 3]), seri([10, 12, 14, 16], 0.01), seri([10, 11, 12, 13], 4), seri([0, 0, 0, 0]), [{ t: NaN, deger: 1 }, null, { t: 1 }]]) assert.equal(egilim(s, 1, 4).durum, 'yetersiz');
});
test('tek bozuk çekim sonucu değiştirmez', () => {
  assert.equal(egilim(seri([20, 21, 60, 22.5, 23, 24]), 1, 4).durum, 'yukseliyor');
  assert.equal(egilim(seri([20, 20.1, 60, 20, 19.9, 20.1]), 1, 4).durum, 'ayni');
});
test('gelişmeyen sporcuya nadiren "yükseliyor" denir (yalnız ölçüm oynaması, 2000 deneme)', () => {
  const r = rs(11); let y = 0, g = 0;
  for (let k = 0; k < 2000; k++) { const d = egilim(seri(Array.from({ length: 6 }, () => 20 * (1 + 0.06 * (r() + r() - 1)))), 1, 4).durum; if (d === 'yukseliyor') y++; if (d === 'geriledi') g++; }
  assert.ok(y / 2000 < 0.06 && g / 2000 < 0.06, `yanlış alarm ${y} / ${g}`);
});
test('kayıttan karara: sprint kaydı da sayılır, tahmin ya da söz yok', () => {
  const k = [2.2, 2.1, 2.05, 1.95].map((v, i) => ({ hareket: 'sprint_10m', createdAt: T0 + i * 7 * G, kalite: { kareHizi: 60 }, metrikler: { sprint_10: v, hiz_ort: 36 / v }, adlar: { sprint_10: ['10 m süre', 'sn'] } }));
  const r = gelisimYonu(aiSerileri(k));
  assert.equal(r.durum, 'yukseliyor'); assert.equal(r.satirlar.length, 1); assert.equal(r.satirlar[0].boyut, 'Hız');
  assert.equal(gelisimYonu([]).durum, 'yetersiz'); assert.equal(gelisimYonu(undefined).durum, 'yetersiz');
  assert.match(gelisimYonu([]).metin, new RegExp(`${KOSUL.olcum} kez`));
  assert.doesNotMatch(r.baslik + r.metin, /yetenekli|yıldız|garanti|kesin/i); assert.match(GELISIM_NOTU, /geleceği tahmin etmez/);
});
