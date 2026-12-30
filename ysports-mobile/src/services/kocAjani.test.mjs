import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLER, durumMetni, haftaBasi, ilerle, kocMesaji, neIseYariyor, ogren, olc, planMetni, planYap, raporMetni } from './kocAjani.js';
import { BILGI } from '../data/ajanBilgi.js';
import { readFileSync } from 'node:fs';

const T = (s) => new Date(`${s}T12:00:00`).getTime();
const uid = 't1', S = (ek) => ({ createdAt: T('2026-01-01'), sgdScore: 50, kocPuani: 3, isMinor: false, ...ek });
const ham = (ek) => ({ sporcular: [], adaylar: [], duyurular: [], kulup: 2, ...ek });
const kur = (o, h, gun) => ilerle(o, h, uid, 'Ordu', gun, T(gun));

test('hafta pazartesi başlar, yıl sonunda da', () => {
  assert.equal(haftaBasi('2026-12-28'), '2026-12-28'); assert.equal(haftaBasi('2027-01-03'), '2026-12-28'); assert.equal(haftaBasi('2027-01-04'), '2027-01-04');
});
test('plan en çok üç iş verir, bekleyen aday ve veli onayı öne gelir', () => {
  const o = kur(null, ham({ sporcular: [S({ isMinor: true }), S({ sgdScore: null }), S()], adaylar: [{ durum: 'bekliyor' }, {}] }), '2026-12-28');
  assert.deepEqual(o.hedefler.map((h) => [h.tip, h.hedef]), [['aday', 2], ['veli', 1], ['dogrula', 1]]);
});
test('ihtiyaç yoksa iş uydurmaz; boş ilde sporcu ve kulüple başlar', () => {
  const o = kur(null, ham({ kulup: 0 }), '2026-12-28');
  assert.deepEqual(o.hedefler.map((h) => h.tip), ['sporcu', 'kulup', 'duyuru']);
  assert.equal(o.sayilar.aday, 0);
});
test('ilerlemeyi kayıtlardan sayar; başkasının ve başka haftanın işini saymaz', () => {
  const h0 = ham({ adaylar: [{}, {}, {}] }), o = kur(null, h0, '2026-12-28');
  const adaylar = [{ durum: 'onaylandi', kararVeren: uid, kararTarihi: T('2026-12-29') }, { durum: 'onaylandi', kararVeren: 'x', kararTarihi: T('2026-12-29') }, { durum: 'onaylandi', kararVeren: uid, kararTarihi: T('2026-12-20') }];
  assert.equal(kur(o, ham({ adaylar }), '2026-12-30').hedefler.find((x) => x.tip === 'aday').biten, 1);
  assert.equal(kur(o, ham({ adaylar: adaylar.map((a) => ({ ...a, kararTarihi: { toMillis: () => a.kararTarihi } })) }), '2026-12-30').hedefler[0].biten, 1, 'Firestore tarihi');
});
test('ölçümü yetmeyen sporcuyu doğrulamak iş sayılmaz', () => {
  const s = S({ sgdScore: null, sgdDogrulayan: uid, sgdGuncelleme: T('2026-12-29') });
  assert.equal(olc(ham({ sporcular: [s] }), uid, '2026-12-28', T('2026-12-29')).yapilan.dogrula, 0);
});
test('haftanın planı hafta içinde değişmez', () => {
  const o = kur(null, ham({ adaylar: [{}] }), '2026-12-28'), y = kur(o, ham({ adaylar: [{}, {}, {}, {}] }), '2027-01-02');
  assert.deepEqual(y.hedefler.map((h) => [h.tip, h.hedef]), o.hedefler.map((h) => [h.tip, h.hedef]));
});
test('öğrenme: bitince büyür, bitmeyince küçülür, en az 1', () => {
  const cok = ham({ sporcular: Array.from({ length: 30 }, () => S({ sgdScore: null })) });
  let o = kur(null, cok, '2026-12-28'); assert.equal(o.hedefler.find((h) => h.tip === 'dogrula').hedef, 5);
  const bitti = { ...cok, sporcular: cok.sporcular.map((s, i) => (i < 5 ? S({ sgdDogrulayan: uid, sgdGuncelleme: T('2026-12-30') }) : s)) };
  const b = kur(o, bitti, '2027-01-04');
  assert.equal(b.hedefler.find((h) => h.tip === 'dogrula').hedef, 8); assert.equal(b.gecmis.length, 1);
  for (const g of ['2027-01-04', '2027-01-11', '2027-01-18', '2027-01-25']) o = kur(o, cok, g);
  assert.equal(o.ogrenme.dogrula.k, 1); assert.equal(o.gecmis.length, 4); assert.match(kocMesaji(o), /küçülttüm/);
});
test('öğrenme: işe yaramayan iş geriye düşer, aday ve veli düşmez', () => {
  const d = olc(ham({ sporcular: [S({ isMinor: true }), S({ sgdScore: null, kocPuani: 0 })], adaylar: [{}] }), uid, '2026-12-28', T('2026-12-28'));
  const kotu = { v: 8, b: 0, k: 1 }, iyi = { v: 8, b: 8, k: 5 };
  assert.deepEqual(planYap(d, { aday: kotu, veli: kotu, dogrula: kotu, degerlendir: iyi }).map((x) => x.tip), ['aday', 'veli', 'degerlendir']);
});
test('öğrenme sayıları sınırsız büyümez', () => {
  let g = {}; for (let i = 0; i < 100; i++) g = ogren(g, [{ tip: 'sporcu', hedef: 1, bas: 0 }], { yapilan: { sporcu: 1 }, sayi: {} });
  assert.ok(g.sporcu.v <= 9 && g.sporcu.b <= g.sporcu.v && g.sporcu.k <= 20);
});
test('il değişince eski hedef ölçülmez, yeni plan yapılır; aylar sonra dönen de bozulmaz', () => {
  const o = kur(null, ham({ adaylar: [{}] }), '2026-12-28'), y = ilerle(o, ham(), uid, 'Samsun', '2026-12-29', T('2026-12-29'));
  assert.equal(y.il, 'Samsun'); assert.equal(y.gecmis.length, 0); assert.ok(!y.hedefler.some((h) => h.tip === 'aday'));
  assert.equal(kur(o, ham(), '2027-06-01').gecmis.length, 1);
});
test('etkinlik temsilcinin işaretiyle sayılır, yılda dörtten sonra istenmez', () => {
  const s = [S()], dy = [{ createdBy: uid, createdAt: T('2026-12-27') }];
  const tip = (e) => kur({ il: 'Ordu', hafta: 'x', hedefler: [], gecmis: [], ogrenme: {}, etkinlikler: e }, ham({ sporcular: s, duyurular: dy }), '2026-12-28').hedefler.map((h) => h.tip);
  assert.ok(tip([]).includes('etkinlik')); assert.ok(!tip(['2026-01-01', '2026-02-01', '2026-03-01', '2026-04-01']).includes('etkinlik'));
});
test('özete sporcu adı ve kişisel bilgi girmez; tanımsız alan yok (Firestore reddeder)', () => {
  const o = kur(null, ham({ sporcular: [S({ fullName: 'Gizli Ad', isMinor: true, sgdScore: null })], adaylar: [{ ad: 'Gizli' }] }), '2026-12-28');
  assert.ok(!JSON.stringify(o).includes('Gizli')); assert.deepEqual(JSON.parse(JSON.stringify(o)), o);
});
test('veli onayı gelmeden çocuğa ölçüm ve yıldız önerilmez; yaşı bilinmeyen çocuk sayılır', () => {
  const say = (ek) => kur(null, ham({ sporcular: [S({ sgdScore: null, kocPuani: 0, ...ek })] }), '2026-12-28').sayilar;
  for (const ek of [{ isMinor: true }, { isMinor: true, consentStatus: 'revoked' }, { isMinor: undefined }]) { const y = say(ek); assert.deepEqual([y.veli, y.dogrula, y.degerlendir], [1, 0, 0]); }
  for (const ek of [{}, { isMinor: true, consentStatus: 'approved' }]) { const y = say(ek); assert.deepEqual([y.veli, y.dogrula, y.degerlendir], [0, 1, 1]); }
});
test('bozuk ya da eski özet koçu durdurmaz', () => {
  const O = (ek) => ({ il: 'Ordu', hafta: '2026-12-21', hedefler: [], gecmis: [], ogrenme: {}, etkinlikler: [], ...ek }), g = '2026-12-30';
  assert.equal(kur(O({ hedefler: [{ tip: 'eskiIs', hedef: 2, bas: 0 }] }), ham(), g).gecmis.length, 0, 'kaldırılmış iş türü');
  assert.equal(kur(O({ gecmis: null, ogrenme: null, hedefler: null, etkinlikler: null }), ham(), g).il, 'Ordu');
  assert.equal(kur(O({ hafta: '2027-03-01', hedefler: [{ tip: 'aday', hedef: 2, bas: 0 }] }), ham(), g).gecmis.length, 0, 'telefonun saati geri alınmış');
  assert.ok(kur(O({ ogrenme: { aday: { v: 1, b: 1 } }, hedefler: [{ tip: 'aday', hedef: 1, bas: 0 }] }), ham(), g).ogrenme.aday.k >= 1);
  assert.equal(kur(O({ etkinlikler: [undefined, 'dün', '2026-12-29', '2026-12-31'] }), ham(), g).sayilar.etkinlik, 1, 'yarınki etkinlik yapılmış sayılmaz');
  assert.deepEqual(neIseYariyor([{ ogrenme: null }, { ogrenme: { aday: { v: 0, b: 0 }, kulup: { v: 2, b: 2 } } }]).map((x) => x.tip), ['kulup']);
});
test('konuşma: emir, bedel ve ceza yok; üç durumda da anlamlı', () => {
  const o = kur(null, ham({ adaylar: [{}] }), '2026-12-28');
  assert.match(kocMesaji(o, 'Ayşe'), /^Merhaba Ayşe\. Bu ilk haftamız.*1 aday/); assert.match(planMetni(o), /1\. 1 aday/); assert.match(durumMetni(o), /Bekleyen aday: 1/);
  assert.match(kocMesaji({ ...o, hedefler: o.hedefler.map((h) => ({ ...h, biten: h.hedef })) }), /planı bitti/);
  const hepsi = Object.values(ISLER).map((x) => `${x.ad(2)} ${x.neden} ${x.nasil}`).join(' ');
  assert.doesNotMatch(hepsi, /zorunda|ceza|TL|garanti|%/);
  for (const x of Object.values(ISLER)) assert.ok(BILGI.some((b) => b.id === x.bilgi));
});
test('aylık rapor yalnız sayı taşır', () => {
  const h = ham({ sporcular: [S({ fullName: 'Gizli', createdAt: T('2026-12-05') })] }), r = raporMetni(kur(null, h, '2026-12-28'), h, uid, '2026-12-28');
  assert.match(r, /12\.2026/); assert.match(r, /bu ay yeni: 1/); assert.ok(!r.includes('Gizli'));
});
test('yönetici işe yarayan önerileri görür', () => assert.deepEqual(neIseYariyor([{ ogrenme: { aday: { v: 2, b: 2 }, kulup: { v: 2, b: 0 } } }, { ogrenme: { kulup: { v: 2, b: 1 } } }]).map((x) => [x.tip, x.b, x.v]), [['aday', 2, 2], ['kulup', 1, 4]]));
test('iş türleri kuraldaki listeyle aynı', () => { const k = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8'); assert.ok(k.includes(`ogrenme.keys().hasOnly([${Object.keys(ISLER).sort((a, b) => ['aday', 'veli', 'dogrula', 'degerlendir', 'sporcu', 'kulup', 'etkinlik', 'duyuru'].indexOf(a) - ['aday', 'veli', 'dogrula', 'degerlendir', 'sporcu', 'kulup', 'etkinlik', 'duyuru'].indexOf(b)).map((x) => `'${x}'`).join(', ')}])`)); });
