import { test } from 'node:test';
import assert from 'node:assert/strict';
import { denetle, KURALLAR, SOZLESME_METNI_GUNCEL } from './denetimAjani.js';
import { VAKALAR } from './denetimVakalari.js';
import { anlasmaDurumu, anlasmaOlustur, olayOlustur } from './odemeTakip.js';
import { SOZLESMELER } from '../data/legalTexts.js';

for (const { ad, beklenen, bugun = '2026-12-15', ...g } of VAKALAR) {
  test(`vaka: ${ad}`, () => {
    const once = JSON.stringify(g);
    assert.deepEqual([...new Set(denetle({ ...g, bugun }).map((x) => x.kod))].sort(), [...beklenen].sort());
    assert.equal(JSON.stringify(g), once, 'ajan kayıtları değiştirmez');
  });
}
test('her kuralın en az bir vakası var', () => {
  const v = new Set(VAKALAR.flatMap((x) => x.beklenen));
  assert.deepEqual(Object.keys(KURALLAR).filter((k) => !v.has(k)), []);
});
test('sözleşme metni işareti gerçek metinle aynı', () => {
  const m = JSON.stringify(SOZLESMELER);
  assert.equal(SOZLESME_METNI_GUNCEL, !/%80/.test(m) && /%75/.test(m));
});

const B = '2026-12-28';
const v = { sporcu: 'Ali', sponsor: 'Marka', federasyon: 'TFF', kulup: 'K', temsilci: 'T', brutKurus: 1000000, imza: '2026-12-01', kucuk: false };
const a = { id: 'a1', ...anlasmaOlustur(v, B) };
test('anlaşma denetimi', () => {
  for (const x of [{ federasyon: '' }, { brutKurus: 0 }, { brutKurus: 1.5 }, { imza: '2026-12-29' }, { imza: '2026-02-30' }, { kucuk: undefined }, { kucuk: true }, { kucuk: true, veliOnay: '2026-12-02' }]) assert.throws(() => anlasmaOlustur({ ...v, ...x }, B), undefined, JSON.stringify(x));
  assert.equal(anlasmaOlustur({ ...v, kucuk: true, veliOnay: '2026-11-30' }, B).veliOnay, '2026-11-30');
  assert.deepEqual(anlasmaDurumu(a, [], B).kalemler.map((k) => [k.alici, k.kurus]), [['sporcu', 750000], ['platform', 100000], ['kulup', 50000], ['federasyon', 50000], ['temsilci', 50000]]);
});
test('ödeme olayı: fazla, mükerrer, faturasız ve tarihsiz ödeme girmez', () => {
  const o = (x, l = []) => olayOlustur(a, l, { tur: 'odeme', alici: 'sporcu', tarih: '2026-12-10', belgeNo: 'D1', kurus: 637500, kesintiKurus: 112500, kdvKurus: 0, ...x }, B);
  const ilk = { id: '1', ...o() };
  assert.equal(anlasmaDurumu(a, [ilk], B).kalemler[0].kalan, 0);
  assert.throws(() => o({ belgeNo: 'D2' }, [ilk]), /fazla/);
  assert.throws(() => o({ alici: 'kulup', kurus: 1, kesintiKurus: 0 }, [ilk]), /zaten kayıtlı/);
  assert.equal(o({}, [ilk, { id: '2', anlasmaId: 'a1', tur: 'iptal', hedef: '1' }]).belgeNo, 'D1', 'iptalden sonra yeniden girilir');
  assert.throws(() => o({ alici: 'platform', kurus: 1, kesintiKurus: 0 }), /faturasını/);
  for (const x of [{ kurus: 0 }, { kurus: 637501 }, { belgeNo: '' }, { alici: 'menajer' }, { tarih: '2026-11-30' }, { tarih: '2026-12-29' }, { kdvKurus: 999999 }]) assert.throws(() => o(x), undefined, JSON.stringify(x));
});
test('fatura tutarı paydan gelir, iş iki kez işlenmez, fesihten sonra kayıt yok', () => {
  const f = olayOlustur(a, [], { tur: 'fatura', tarih: '2026-12-05', belgeNo: 'YS1', kdvKurus: 20000, kurus: 1 }, B);
  assert.equal(f.kurus, 100000);
  assert.throws(() => olayOlustur(a, [{ id: 'f', ...f }], { tur: 'fatura', tarih: '2026-12-06', belgeNo: 'YS2', kdvKurus: 0 }, B), /zaten/);
  assert.throws(() => olayOlustur(a, [], { tur: 'rapor', tarih: '2026-12-06' }, B), /bitiş/);
  assert.throws(() => olayOlustur(a, [{ id: 'x', anlasmaId: 'a1', tur: 'fesih', tarih: '2026-12-06' }], { tur: 'bildirim', tarih: '2026-12-07' }, B), /feshedilmiş/);
});
