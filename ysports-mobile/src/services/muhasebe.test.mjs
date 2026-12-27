import { test } from 'node:test';
import assert from 'node:assert/strict';
import { odemePlani, vergiTuru, hizmetFaturasi, giderBelgesi, tahsilat, giderOdemesi, tersKayit, kaydet, mutabakat, ayOzeti, siradaki, devredenKdv, kurusOku, tarihOku } from './muhasebe.js';

// Oranlar DENEME değeridir; gerçek oranları mali müşavir verir.
const ayar = { onaylayan: 'deneme', baslangic: '2026-01-01', bitis: '2026-12-31', turler: {
  fatura: { belge: 'fatura', kdv: 2000, stopaj: 0 }, pusula: { belge: 'gider pusulası', kdv: 0, stopaj: 1500 }, makbuz: { belge: 'makbuz', kdv: 0, stopaj: 0 } } };
const tam = { sporcu: { tur: 'pusula' }, platform: { tur: 'fatura' }, kulup: { tur: 'fatura' }, federasyon: { tur: 'makbuz' }, temsilci: { tur: 'pusula' } };
const plan = (x = {}) => odemePlani({ brutKurus: 1_000_000, alicilar: tam, tarih: '2026-12-28', ayar, ...x });

test('10.000 TL: elle hesaplanan sonuç', () => {
  const p = plan();
  assert.deepEqual(p.kalemler.map((k) => [k.alici, k.brut, k.kdv, k.stopaj, k.net]), [
    ['sporcu', 750_000, 0, 112_500, 637_500], ['platform', 100_000, 20_000, 0, 120_000],
    ['kulup', 50_000, 10_000, 0, 60_000], ['federasyon', 50_000, 0, 0, 50_000], ['temsilci', 50_000, 0, 7_500, 42_500]]);
  assert.equal(p.sponsorMaliyeti, 1_030_000);
  assert.equal(p.net + p.stopaj, p.sponsorMaliyeti);
});

test('kulüp yoksa payı sporcuya geçer: sporcu 80', () => {
  const p = plan({ alicilar: { ...tam, kulup: undefined } });
  assert.deepEqual(p.kalemler.map((k) => k.brut), [800_000, 100_000, 50_000, 50_000]);
});

test('1..20000 kuruş ve büyük tutarlar: kuruş kaybolmaz, platform oranını aşmaz', () => {
  const dene = (t) => {
    const p = plan({ brutKurus: t });
    assert.equal(p.kalemler.reduce((s, k) => s + k.brut, 0), t);
    assert.equal(p.net + p.stopaj, t + p.kdv);
    for (const [a, o] of [['platform', 10], ['kulup', 5], ['federasyon', 5], ['temsilci', 5]]) assert.ok((p.kalemler.find((k) => k.alici === a)?.brut || 0) * 100 <= t * o);
    for (const k of p.kalemler) for (const n of [k.brut, k.kdv, k.stopaj, k.net]) assert.ok(Number.isSafeInteger(n) && n >= 0);
  };
  for (let t = 1; t <= 20000; t++) dene(t);
  for (const t of [99_999_999_999, 1e11, 12_345_678_901]) dene(t);
});

test('eksik bilgiyle tahmin yapmaz, durur', () => {
  assert.throws(() => plan({ ayar: { ...ayar, onaylayan: '' } }), /mali müşavir/);
  assert.throws(() => plan({ tarih: '2027-01-01' }), /geçerli değil/);
  assert.throws(() => plan({ tarih: '2026-02-30' }), /YYYY/);
  assert.throws(() => plan({ alicilar: { ...tam, sporcu: { tur: 'yok' } } }), /tanımsız/);
  assert.throws(() => plan({ alicilar: { ...tam, menajer: { tur: 'pusula' } } }), /Pay almayan alıcı: menajer/);
  assert.throws(() => plan({ alicilar: { ...tam, federasyon: undefined } }), /eksik: federasyon/);
  for (const t of [0, -1, 1.5, NaN, '100', 1e11 + 1]) assert.throws(() => plan({ brutKurus: t }));
  assert.throws(() => vergiTuru({ ...ayar, turler: { x: { belge: 'b', kdv: 0.2, stopaj: 0 } } }, 'x', '2026-05-01'), /oran/);
});

const fatura = hizmetFaturasi({ belgeNo: 'YS1', tarih: '2026-12-05', matrah: 120_000, kdvKurus: 24_000 });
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

test('iptal edilen belge doğru tutarla yeniden girilir', () => {
  const g = (matrah) => giderBelgesi({ satici: 'İnternet', belgeNo: '7', tarih: '2026-12-02', matrah, kdvKurus: 0 });
  assert.equal(g(1).anahtar, giderBelgesi({ satici: 'internet', belgeNo: '7', tarih: '2026-12-02', matrah: 1, kdvKurus: 0 }).anahtar);
  let d = kaydet([], siradaki([], g(900)));
  assert.throws(() => kaydet(d, siradaki(d, g(90))), /farklı içerik/, 'iptal edilmeden ikinci kez girilemez');
  d = kaydet(d, tersKayit(d[0], { belgeNo: 'IPTAL-7', tarih: '2026-12-03' }));
  d = kaydet(d, siradaki(d, g(90)));
  assert.equal(ayOzeti(d, '2026-12', { banka: [] }).gider, 90);
  assert.throws(() => kaydet(d, siradaki(d, g(91))), /farklı içerik/);
});

test('devreden KDV aydan aya taşınır, boş ay bozmaz', () => {
  const g = giderBelgesi({ satici: 'A', belgeNo: '1', tarih: '2026-01-05', matrah: 1000, kdvKurus: 200 });
  const f = hizmetFaturasi({ belgeNo: 'F', tarih: '2026-03-05', matrah: 250, kdvKurus: 50 });
  assert.equal(devredenKdv([f, g], '2026-01'), 0);
  assert.equal(devredenKdv([f, g], '2026-03'), 200);
  assert.equal(devredenKdv([f, g], '2026-04'), 150);
});

test('tutar ve tarih okuma', () => {
  for (const [m, k] of [['1.234,56', 123456], ['1234,5', 123450], ['0,01', 1], ['12', 1200], ['1.000', 100000], [' 7 ', 700],
    ['12.50', null], ['1,234.56', null], ['-5', null], ['', null], ['abc', null], ['1,234', null], ['1e3', null], ['99999999999', null]]) assert.equal(kurusOku(m), k, m);
  for (const [m, g] of [['28.12.2026', '2026-12-28'], ['1.2.2026', '2026-02-01'], ['30.02.2026', null], ['2026-12-28', null], ['', null]]) assert.equal(tarihOku(m), g, m);
});
