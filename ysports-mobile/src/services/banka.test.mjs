import { test } from 'node:test';
import assert from 'node:assert/strict';
import { adaylar, anlasmaAdaylari, bankaDurumu, dokumOku, metneCevir, otomatikler, satirFisi, satirlariBirlestir, turler } from './banka.js';
import { HESAP, ayOzeti, giderBelgesi, giderOdemesi, tersKayit } from './muhasebe.js';
import { DOKUM, ONERI, OTOMATIK, TARIH, TUTAR } from './muhasebeSinavi.mjs';
import { kurusOku, tarihOku } from './muhasebe.js';

const B = '2026-12-28';
const TR = 'Örnek Banka A.Ş.\nHesap;TR12 0001 0002 0003 0004 0005 06\n\nİşlem Tarihi;Dekont No;Açıklama;Tutar;Bakiye\n03.12.2026;D1;"EFT; MARKA";1.200,00;6.200,00\n04.12.2026 10:15;D2;EFT ÜCRETİ;-12,50;6.187,50\n05/12/2026;D2;BSMV;-0,63;6.186,87\nToplam;;;;\n';
const bek = [120000, -1250, -63];

test('noktalı virgüllü Türkçe döküm', () => {
  const d = dokumOku(TR, B);
  assert.deepEqual(d.satirlar.map((s) => s.kurus), bek);
  assert.deepEqual([d.bas, d.son, d.acilis, d.kapanis], ['2026-12-03', '2026-12-05', 500000, 618687]);
  assert.equal(d.satirlar[0].aciklama, 'EFT; MARKA');
});
test('yeniden eskiye, sekmeli, borç/alacak sütunlu, İngilizce sayılı ve sonda eksili döküm', () => {
  for (const m of [
    'Tarih\tFiş No\tAçıklama\tTutar\tBakiye\n05.12.2026\tD2\tx\t-0,63\t6186,87\n04.12.2026\tD2\tx\t-12,5\t6187,5\n03.12.2026\tD1\tx\t1200\t6200',
    'Tarih;Borç;Alacak;Bakiye\n03.12.2026;;1.200,00;6.200,00\n04.12.2026;12,50;;6.187,50\n05.12.2026;0,63;0,00;6.186,87',
    'Tarih,Referans,Tutar,Bakiye\n2026-12-03,1,"1,200.00","6,200.00"\n2026-12-04,2,-12.50,"6,187.50"\n2026-12-05,3,-0.63,6186.87',
    'TARİH;TUTAR;BAKİYE\n03.12.2026;1.200,00 TL;6.200,00 TL\n04.12.2026;12,50-;6.187,50 TL\n05.12.2026;0,63-;6.186,87 TL',
  ]) assert.deepEqual(dokumOku(m, B).satirlar.map((s) => s.kurus), bek, m);
});
test('şüpheli döküm hiç alınmaz', () => {
  const satirSil = TR.split('\n').filter((x) => !x.startsWith('04')).join('\n');
  for (const [m, h] of [['', /seç/], ['merhaba', /Başlık/], [satirSil, /tutmuyor/], [TR.replace('-12,50', '12,50'), /tutmuyor/], [TR.replace('-0,63', '-0,64'), /tutmuyor/],
    [TR.replace('-12,50', 'abc'), /okunamadı/], [TR.replace('04.12.2026', '34.12.2026'), /okunamadı/], [TR.replaceAll('12.2026', '12.2027').replace('05/12/2026', '05/12/2027'), /ileri/],
    [TR.replaceAll(';Bakiye', ''), /Başlık/], ['Tarih;Tutar;Bakiye;Döviz\n03.12.2026;1,00;1,00;USD', /TL/], ['Tarih;Tutar;Bakiye\n', /yok/]]) assert.throws(() => dokumOku(m, B), h);
});
test('hesap numarası saklanmaz', () => {
  const d = dokumOku('Tarih;Açıklama;Tutar;Bakiye\n03.12.2026;Gönderen TR12 0001 0002 0003 0004 0005 06 kimlik 12345678901;1,00;1,00', B);
  assert.doesNotMatch(d.satirlar[0].aciklama, /0001|1234567/);
});
test('karakter kodlaması ve yanlış dosya türü', () => {
  assert.equal(metneCevir(new TextEncoder().encode('İşlem ğ')), 'İşlem ğ');
  assert.equal(metneCevir(Uint8Array.from([0xdd, 0xfe, 0x6c, 0x65, 0x6d, 0x20, 0xf0, 0xe7])), 'İşlem ğç');
  assert.equal(metneCevir(Uint8Array.from([0xff, 0xfe, 0x30, 0x01, 0x41, 0])), 'İA');
  assert.throws(() => metneCevir(Uint8Array.from([0x50, 0x4b, 3, 4])), /Excel/);
  assert.throws(() => metneCevir(Uint8Array.from([0x25, 0x50, 0x44])), /PDF/);
});

const d = dokumOku(TR, B), l = satirlariBirlestir([d]);
test('aynı dekont numaralı iki satır ayrı fiş olur ve ikisi de eşleşir', () => {
  const defter = [], eslesmeler = [];
  for (const [s, t] of [[l[0], 'ortak'], [l[1], 'masraf'], [l[2], 'masraf']]) { const f = satirFisi(s, t, defter); defter.push(f); eslesmeler.push({ satir: s.id, anahtar: f.anahtar }); }
  assert.equal(new Set(defter.map((f) => f.anahtar)).size, 3);
  assert.equal(bankaDurumu({ defter, dokumler: [d], eslesmeler }).eslesmeyen.length, 0);
  const o = ayOzeti(defter, '2026-12', { banka: [] });
  assert.deepEqual([o.gelir, o.gider], [0, 1313], 'ortağın parası gelir sayılmaz');
  const y = [...defter, tersKayit(defter[1], { belgeNo: 'I', tarih: B })];
  assert.deepEqual(bankaDurumu({ defter: y, dokumler: [d], eslesmeler }).eslesmeyen.map((s) => s.kurus), [-1250], 'iptal edilen kayıt satırı yeniden açar');
});
test('yön yanlışsa fiş çıkmaz', () => {
  assert.throws(() => satirFisi(l[0], 'gider', [])); assert.throws(() => satirFisi(l[1], 'tahsilat', [])); assert.throws(() => satirFisi(l[1], 'x', []));
  assert.equal(satirFisi(l[1], 'vergi', []).satirlar[0].hesap, HESAP.vergi);
});
test('öneriler', () => {
  const v = { defter: [], anlasmalar: [], olaylar: [] };
  assert.equal(turler(l[1], v, B)[0], 'masraf');
  assert.equal(turler({ ...l[1], aciklama: 'GİB VERGİ' }, v, B)[0], 'vergi');
  assert.equal(turler(l[1], { ...v, defter: [giderBelgesi({ satici: 'S', belgeNo: '1', tarih: '2026-12-01', matrah: 1250, kdvKurus: 0 })] }, B)[0], 'gider');
  const a = { id: 'a', sporcu: 'x', brutKurus: 1000000, imza: '2026-12-01' }, fat = { id: 'f', anlasmaId: 'a', tur: 'fatura', tarih: '2026-12-01', kurus: 100000, kdvKurus: 20000 };
  assert.deepEqual(turler(l[0], { ...v, anlasmalar: [a], olaylar: [fat] }, B), ['anlasma', 'ortak']);
  assert.equal(turler(l[0], v, B)[0], null, 'dayanak yoksa öneri yok');
  assert.equal(turler({ ...l[1], aciklama: 'KENDİ HESABIMA' }, v, B)[0], null);
  assert.equal(anlasmaAdaylari({ ...l[0], kurus: 119999 }, [a], [fat], B).length, 0);
});
test('elle bağlama yalnız aynı tutar ve yakın tarih için', () => {
  const p = (bankaNo, kurus, tarih) => giderOdemesi({ bankaNo, kurus, tarih });
  const u = bankaDurumu({ defter: [p('Z1', 1250, '2026-12-04'), p('Z2', 1250, '2026-12-20'), p('Z3', 1251, '2026-12-04')], dokumler: [d] });
  assert.deepEqual(adaylar(u, u.satirlar[1]).map((f) => f.belgeNo), ['Z1']);
});

test('yalnız kesin hareket otomatik kaydedilir', () => {
  const dok = (...l) => { let b = 1000000; const satirlar = l.map(([aciklama, kurus, no = '']) => ({ tarih: '2026-12-10', no, kurus, aciklama, bakiye: (b += kurus) })); return { bas: '2026-12-10', son: '2026-12-10', acilis: 1000000, kapanis: b, satirlar }; };
  const g = giderBelgesi({ satici: 'Türk Telekom A.Ş.', belgeNo: '1', tarih: '2026-12-01', matrah: 10000, kdvKurus: 2000 });
  const a = (id) => ({ id, sporcu: 'Ali', sponsor: 'M', federasyon: 'F', kulup: '', temsilci: '', brutKurus: 1000000, imza: '2026-12-01', kucuk: false });
  const f = (id) => ({ id: `f${id}`, anlasmaId: id, tur: 'fatura', tarih: '2026-12-02', belgeNo: `Y${id}`, kurus: 100000, kdvKurus: 20000 });
  const o = (dokum, ek) => otomatikler({ defter: [g], anlasmalar: [a('1')], olaylar: [f('1')], eslesmeler: [], kapanislar: [], dokumler: [dokum], ...ek }, B).map((x) => x.tur);
  assert.deepEqual(o(dok(['TÜRK TELEKOM FATURA', -12000], ['EFT ÜCRETİ', -1250], ['MARKA', 120000])), ['gider', 'masraf', 'anlasma']);
  // Şüpheliler kullanıcıya kalır
  assert.deepEqual(o(dok(['TÜRK HAVA YOLLARI', -12000], ['KOMİSYON ALİ', -5000], ['VERGİ DAİRESİ', -900], ['MASRAF', -100001], ['MARKA', 119999])), []);
  assert.deepEqual(o(dok(['M', 120000], ['M', 120000])), [], 'aynı tutar iki kez');
  assert.deepEqual(o(dok(['M', 120000]), { anlasmalar: [a('1'), a('2')], olaylar: [f('1'), f('2')] }), [], 'iki anlaşma uyuyor');
  const d = dok(['EFT ÜCRETİ', -1250]), id = satirlariBirlestir([d])[0].id;
  assert.deepEqual(o(d, { eslesmeler: [{ satir: id, anahtar: 'banka_x' }] }), [], 'iptal edilmiş kayıt yeniden yazılmaz');
  assert.deepEqual(o(d, { kapanislar: [{ ay: '2026-12', durum: 'kapali' }] }), [], 'kapalı ay');
});

const cikan = (aciklama) => ({ tarih: '2026-12-10', no: '', kurus: -1250, bakiye: 98750, aciklama });
const bosVeri = { defter: [], anlasmalar: [], olaylar: [], eslesmeler: [], kapanislar: [] };
const oku = (m) => { try { return dokumOku(m, B).satirlar.map((s) => s.kurus).join(); } catch { return 'HATA'; } };
for (const [ad, l, f] of [['tutar', TUTAR, kurusOku], ['tarih', TARIH, tarihOku], ['döküm', DOKUM, oku], ['öneri', ONERI, (a) => turler(cikan(a), bosVeri, B)[0]],
  ['otomatik', OTOMATIK, (a) => otomatikler({ ...bosVeri, dokumler: [{ bas: '2026-12-10', son: '2026-12-10', acilis: 100000, kapanis: 98750, satirlar: [cikan(a)] }] }, B)[0]?.tur || null]])
  for (const [y, b] of l) test(`${ad}: ${y}`, () => assert.equal(f(y), b));
