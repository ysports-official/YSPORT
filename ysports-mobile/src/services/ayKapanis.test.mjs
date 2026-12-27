import { test } from 'node:test';
import assert from 'node:assert/strict';
import { aySonuBakiye, kanitliBakiye, kapanisKontrol, kapat, musavirMetni, yenidenAc } from './ayKapanis.js';
import { giderBelgesi, giderOdemesi, ayKarnesi, kilitDenetle, siradaki, tahsilat, tersKayit, tersTarihi } from './muhasebe.js';

const B = '2027-01-10', AY = '2026-12';
const G = (belgeNo, tarih = '2026-12-05', matrah = 10000) => ({ ...giderBelgesi({ satici: 'S', belgeNo, tarih, matrah, kdvKurus: matrah / 5 }), giris: tarih });
const P = (bankaNo, tarih = '2026-12-06', kurus = 12000) => ({ ...giderOdemesi({ bankaNo, tarih, kurus }), giris: tarih });
const D = (acilis, ...l) => { let b = acilis; const satirlar = l.map(([tarih, no, kurus]) => ({ tarih, no, kurus, bakiye: (b += kurus), aciklama: '' })); return { bas: l[0][0], son: l.at(-1)[0], acilis, kapanis: b, satirlar }; };
const v = (ek) => ({ defter: [G('1'), P('B1')], dokumler: [D(50000, ['2026-12-06', 'B1', -12000])], eslesmeler: [], anlasmalar: [], olaylar: [], kapanislar: [], ...ek });
const e = (ek, banka = 38000, ay = AY, bugun = B) => kapanisKontrol(v(ek), ay, banka, bugun).engeller.join('|');

test('düzgün ay kapanır', () => {
  assert.equal(e(), '');
  const k = kapat(v(), AY, 38000, B, 'ad');
  assert.deepEqual(k.karne, { gelir: 0, gider: 10000, odenecekKdv: 0, devredenKdv: 2000 });
  assert.equal(k.gecmis.length, 1);
});
test('her engel tek başına durdurur', () => {
  assert.match(e({}, 38000, '2027-01'), /bitmedi/);
  assert.match(e({}, null), /bakiyesini yaz/);
  assert.match(e({}, 38001), /aynı değil/);
  assert.match(e({ dokumler: [] }), /dökümünü yükle/);
  assert.match(e({ defter: [G('1')] }), /defterde yok/);
  assert.match(e({ defter: [G('1'), P('B1', '2026-12-06', 11000)] }), /farklı/);
  assert.match(e({ defter: [...v().defter, G('0', '2026-11-05')] }), /Önce 11\.2026/);
  assert.match(e({ defter: [...v().defter, P('B7')] , dokumler: [D(50000, ['2026-12-01', 'X', -1], ['2026-12-06', 'B1', -12000])] }), /./);
  assert.match(e({ defter: [...v().defter, G('1')] }), /iki kez/);
  assert.throws(() => kapat(v({ dokumler: [] }), AY, 38000, B, 'ad'));
});
test('döküm iki parça ve arası eksikse kapanmaz', () => {
  const defter = [G('1'), G('2', '2026-12-05', 20000), P('B1'), P('B2', '2026-12-20', 24000)];
  assert.match(e({ defter, dokumler: [D(50000, ['2026-12-06', 'B1', -12000]), D(37000, ['2026-12-20', 'B2', -24000])] }, 13000), /eksik hareket/);
  assert.equal(e({ defter, dokumler: [D(38000, ['2026-12-20', 'B2', -24000]), D(50000, ['2026-12-06', 'B1', -12000])] }, 14000), '');
});
test('önceki kapanış bakiyesinden kopuk ay kapanmaz; hareketsiz ay önceki bakiyeyle kapanır', () => {
  const on = (bankaKurus) => ({ ay: '2026-11', durum: 'kapali', bankaKurus, karne: { gelir: 0, gider: 0, odenecekKdv: 0, devredenKdv: 0 }, gecmis: [] });
  assert.match(e({ kapanislar: [on(49999)] }), /eksik hareket/);
  assert.equal(e({ kapanislar: [on(50000)] }), '');
  assert.equal(e({ defter: [G('1')], dokumler: [], kapanislar: [on(700)] }, 700), '');
  assert.match(e({ defter: [G('1')], dokumler: [], kapanislar: [on(700)] }, 701), /aynı değil/);
  assert.equal(aySonuBakiye(AY, v().dokumler, []), 38000);
});
test('banka hesabı yokken 0 bakiyeyle kapanır', () => assert.equal(e({ defter: [G('1')], dokumler: [] }, 0), ''));
test('sonraki ayın sorunu bu ayı durdurmaz', () => {
  assert.equal(e({ dokumler: [D(50000, ['2026-12-06', 'B1', -12000], ['2027-01-04', 'Y', -5])] }), '');
});
test('uyarı kapatmayı durdurmaz ama gösterilir', () => {
  const r = kapanisKontrol(v({ defter: [...v().defter, G('1A')] }), AY, 38000, B);
  assert.deepEqual([r.engeller.length, r.uyarilar.map((x) => x.kod)], [0, ['BENZER_BELGE']]);
});
test('kilit: kapalı ay ve öncesi; sonraki ay açık', () => {
  const k = [{ ay: AY, durum: 'kapali' }];
  assert.throws(() => kilitDenetle(k, '2026-12-31')); assert.throws(() => kilitDenetle(k, '2026-03-01'));
  kilitDenetle(k, '2027-01-01'); kilitDenetle([{ ay: AY, durum: 'acik' }], '2026-12-31');
});
test('yeniden açma: neden ister, geçmiş kalır, yalnız son ay', () => {
  const k = kapat(v(), AY, 38000, B, 'ad'), w = v({ kapanislar: [k] });
  assert.throws(() => yenidenAc(w, AY, ' ', B, 'ad')); assert.throws(() => yenidenAc(w, '2026-11', 'eksik fatura', B, 'ad'));
  assert.throws(() => kapat(w, AY, 38000, B, 'ad'), /zaten kapalı/);
  const a = yenidenAc(w, AY, 'eksik fatura', B, 'ad');
  assert.deepEqual([a.durum, a.gecmis.map((x) => x.tur)], ['acik', ['kapat', 'ac']]);
  assert.equal(kapat(v({ kapanislar: [a] }), AY, 38000, B, 'ad').gecmis.length, 3);
});
test('sonradan iptal kapalı ayı değiştirmez', () => {
  const k = kapat(v(), AY, 38000, B, 'ad'), t = tersKayit(G('1'), { belgeNo: 'I', tarih: '2027-01-09' });
  assert.deepEqual(kapanisKontrol(v({ defter: [...v().defter, t] }), AY, 38000, B).karne, k.karne);
});
test('müşavir metni: sütun kaymaz, formül çalışmaz', () => {
  const m = musavirMetni([{ ...G('=1+1;x') }], AY, { karne: { gelir: 0, gider: 10000, odenecekKdv: 0, devredenKdv: 2000 }, bankaKurus: -5 });
  assert.match(m, /bakiyesi: -0,05 TL/); assert.match(m, /;'=1\+1 x;/);
  assert.ok(m.split('\n').slice(8).every((s) => s.split(';').length === 6));
});
test('açık ayda iptal asıl tarihe yazılır: düzeltilen gider iki kez sayılmaz', () => {
  const g = G('9', '2026-12-05', 100000), t = tersTarihi([], g, B), l = [g, tersKayit(g, { belgeNo: 'I', tarih: t })];
  assert.equal(ayKarnesi([...l, siradaki(l, G('9'))], AY).gider, 10000);
  assert.equal(tersTarihi([{ ay: AY, durum: 'kapali' }], g, B), B);
});
test('dökümü olmayan banka kaydı, tutarlar birbirini götürse de ayı kapatmaz', () => {
  const on = { ay: '2026-11', durum: 'kapali', bankaKurus: 700, karne: { gelir: 0, gider: 0, odenecekKdv: 0, devredenKdv: 0 }, gecmis: [] };
  assert.match(e({ defter: [G('1'), P('B1'), tahsilat({ bankaNo: 'B2', tarih: '2026-12-07', kurus: 12000 })], dokumler: [], kapanislar: [on] }, 700), /dökümünü yükle/);
});
test('ay sonu bakiyesi yalnız sonraki aya kopuksuz geçiliyorsa kanıtlıdır', () => {
  const a = ['2026-12-06', 'B1', -12000], s = ['2027-01-04', 'Y', -5];
  assert.equal(kanitliBakiye(AY, [D(50000, a, s)]), 38000);
  assert.equal(kanitliBakiye(AY, [D(50000, a)]), null);
  assert.equal(kanitliBakiye(AY, [D(50000, a), D(37000, s)]), null);
  assert.equal(kanitliBakiye(AY, [D(900, s)]), 900);
});
