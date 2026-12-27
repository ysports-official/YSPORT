import { test } from 'node:test';
import assert from 'node:assert/strict';
import { odemePlani, vergiTuru, hizmetFaturasi, giderBelgesi, tahsilat, giderOdemesi, tersKayit, kaydet, mutabakat, ayOzeti } from './muhasebe.js';

// Oranlar DENEME değeridir; gerçek oranları mali müşavir verir.
const ayar = { onaylayan: 'deneme', baslangic: '2026-01-01', bitis: '2026-12-31', turler: {
  fatura: { belge: 'fatura', kdv: 2000, stopaj: 0 }, pusula: { belge: 'gider pusulası', kdv: 0, stopaj: 1500 } } };
const tam = { sporcu: { tur: 'pusula' }, platform: { tur: 'fatura' }, kulup: { tur: 'fatura' }, temsilci: { tur: 'pusula' } };
const plan = (x = {}) => odemePlani({ brutKurus: 1_000_000, secenek: 'sozlesme', alicilar: tam, tarih: '2026-12-28', ayar, ...x });

test('10.000 TL: elle hesaplanan sonuç', () => {
  const p = plan();
  assert.deepEqual(p.kalemler.map((k) => [k.alici, k.brut, k.kdv, k.stopaj, k.net]), [
    ['sporcu', 800_000, 0, 120_000, 680_000], ['platform', 120_000, 24_000, 0, 144_000],
    ['kulup', 50_000, 10_000, 0, 60_000], ['temsilci', 30_000, 0, 4_500, 25_500]]);
  assert.equal(p.sponsorMaliyeti, 1_034_000);
  assert.equal(p.net + p.stopaj, p.sponsorMaliyeti);
});

test('kulüp ve temsilci yoksa sporcu 88 alır', () => {
  const p = plan({ alicilar: { sporcu: tam.sporcu, platform: tam.platform } });
  assert.deepEqual(p.kalemler.map((k) => k.brut), [880_000, 120_000]);
});

test('1..20000 kuruş ve büyük tutarlar: kuruş kaybolmaz, platform oranını aşmaz', () => {
  const dene = (t) => {
    for (const secenek of ['sozlesme', 'kod']) {
      const alicilar = secenek === 'kod' ? { ...tam, federasyon: { tur: 'pusula' } } : tam;
      const p = plan({ brutKurus: t, secenek, alicilar });
      assert.equal(p.kalemler.reduce((s, k) => s + k.brut, 0), t);
      assert.equal(p.net + p.stopaj, t + p.kdv);
      const pl = p.kalemler.find((k) => k.alici === 'platform')?.brut || 0;
      assert.ok(pl * 100 <= t * (secenek === 'kod' ? 10 : 12));
      for (const k of p.kalemler) for (const n of [k.brut, k.kdv, k.stopaj, k.net]) assert.ok(Number.isSafeInteger(n) && n >= 0);
    }
  };
  for (let t = 1; t <= 20000; t++) dene(t);
  for (const t of [99_999_999_999, 1e11, 12_345_678_901]) dene(t);
});

test('eksik bilgiyle tahmin yapmaz, durur', () => {
  assert.throws(() => plan({ secenek: undefined }), /Pay oranı/);
  assert.throws(() => plan({ secenek: 'toString' }), /Pay oranı/);
  assert.throws(() => plan({ ayar: { ...ayar, onaylayan: '' } }), /mali müşavir/);
  assert.throws(() => plan({ tarih: '2027-01-01' }), /geçerli değil/);
  assert.throws(() => plan({ tarih: '2026-02-30' }), /YYYY/);
  assert.throws(() => plan({ alicilar: { ...tam, sporcu: { tur: 'yok' } } }), /tanımsız/);
  assert.throws(() => plan({ alicilar: { ...tam, federasyon: { tur: 'pusula' } } }), /alıcı yok: federasyon/);
  assert.throws(() => plan({ secenek: 'kod' }), /eksik: federasyon/);
  for (const t of [0, -1, 1.5, NaN, '100', 1e11 + 1]) assert.throws(() => plan({ brutKurus: t }));
  assert.throws(() => vergiTuru({ ...ayar, turler: { x: { belge: 'b', kdv: 0.2, stopaj: 0 } } }, 'x', '2026-05-01'), /oran/);
});

const fatura = hizmetFaturasi({ belgeNo: 'YS1', tarih: '2026-12-05', matrah: 120_000, kdv: 2000 });
const gider = giderBelgesi({ satici: 'Sunucu', belgeNo: 'G1', tarih: '2026-12-06', matrah: 50_000, kdvKurus: 10_000 });
const tah = tahsilat({ bankaNo: 'B1', tarih: '2026-12-10', kurus: 144_000 });
const od = giderOdemesi({ bankaNo: 'B2', tarih: '2026-12-11', kurus: 60_000 });
const defter = [fatura, gider, tah, od].reduce((d, f) => kaydet(d, f), []);
const banka = [{ no: 'B1', kurus: 144_000 }, { no: 'B2', kurus: -60_000 }];

test('ay özeti: gelir, gider, KDV', () => {
  assert.deepEqual(ayOzeti(defter, '2026-12', { banka }), { ay: '2026-12', gelir: 120_000, gider: 50_000, vergiOncesiSonuc: 70_000, odenecekKdv: 14_000, sonrakiAyaDevredenKdv: 0, kapanir: true, hatalar: [] });
  const d = ayOzeti(defter, '2026-12', { banka, devredenKdv: 20_000 });
  assert.deepEqual([d.odenecekKdv, d.sonrakiAyaDevredenKdv], [0, 6_000]);
});

test('aynı işlem iki kez yazılmaz; değişik içerik ve kapalı ay reddedilir', () => {
  assert.equal(kaydet(defter, structuredClone(tah)), defter);
  assert.throws(() => kaydet(defter, tahsilat({ bankaNo: 'B1', tarih: '2026-12-10', kurus: 1 })), /farklı içerik/);
  assert.throws(() => kaydet([], fatura, ['2026-12']), /kapalı/);
  assert.throws(() => kaydet([], { ...fatura, satirlar: fatura.satirlar.slice(1) }), /eşit değil/);
});

test('iade ters kayıtla sıfırlanır, bir kez', () => {
  const t = tersKayit(fatura, { belgeNo: 'IADE1', tarih: '2026-12-20' });
  const d = kaydet(defter, t);
  const o = ayOzeti(d, '2026-12', { banka });
  assert.deepEqual([o.gelir, o.odenecekKdv, o.sonrakiAyaDevredenKdv], [0, 0, 10_000]);
  assert.equal(kaydet(d, t), d);
  assert.throws(() => tersKayit(t, { belgeNo: 'x', tarih: '2026-12-21' }));
  assert.throws(() => tersKayit(fatura, { belgeNo: 'x', tarih: '2026-12-01' }), /önce/);
});

test('banka farkında ay kapanmaz', () => {
  assert.deepEqual(mutabakat(defter, banka), []);
  assert.deepEqual(mutabakat(defter, [{ no: 'B1', kurus: 143_999 }, { no: 'B3', kurus: 5 }, { no: 'B3', kurus: 5 }]),
    ['Tutar farklı: B1', 'Defterde yok: B3', 'Bankada iki kez: B3', 'Bankada yok: B2']);
  assert.equal(ayOzeti(defter, '2026-12', { banka: [] }).kapanir, false);
  assert.deepEqual(ayOzeti(defter, '2026-12').hatalar, ['Banka dökümü yok']);
  assert.throws(() => ayOzeti(defter, '2026-13', { banka }));
});

test('belgesiz ya da bozuk gider girmez', () => {
  const g = { satici: 'S', belgeNo: 'G', tarih: '2026-12-01', matrah: 100, kdvKurus: 20 };
  for (const x of [{ belgeNo: '' }, { satici: '' }, { kdvKurus: 101 }, { kdvKurus: 1.5 }, { matrah: 0 }]) assert.throws(() => giderBelgesi({ ...g, ...x }));
});
