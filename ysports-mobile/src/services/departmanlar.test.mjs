/** Sponsor bulma, federasyon ilişkileri ve il temsilcisi desteği. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { denetciSina } from './bolumDenetimi.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import * as S from './sponsorEkibi.js';
import * as F from './federasyonIliskileri.js';
import * as T from './temsilciDestek.js';

const GUN = 864e5, YASAK = /%\s?\d|yüzde|kazanç garantisi|ceza|tazminat/i;
test('sınavlar ve her kuralın vakası', () => {
  assert.deepEqual(denetciSina(F.federasyonDenetle, F.VAKALAR, { gun: '2026-12-15' }), []);
  assert.deepEqual(denetciSina(T.sinavIcin, T.VAKALAR), []);
  for (const m of [S, F, T]) { const v = new Set(m.VAKALAR.flatMap((x) => x.beklenen)); assert.deepEqual(Object.keys(m.KURALLAR).filter((k) => !v.has(k)), []); }
});
test('76 dalın hepsi ya federasyonuyla ya federasyonsuz listede', () => {
  const l = [...F.FEDERASYONLAR.flatMap((f) => f.dallar), ...F.FEDERASYONSUZ.map((x) => x.dal)];
  assert.deepEqual([...l].sort(), SPORTS_CATALOG.map((s) => s.name).sort());
  for (const f of F.FEDERASYONLAR) { assert.match(f.id, /^[a-z0-9_]{3,120}$/); assert.match(f.web, /^[\w.-]+\.\w+$/, f.ad); }
  assert.equal(new Set(F.FEDERASYONLAR.map((f) => f.id)).size, F.FEDERASYONLAR.length);
});
test('her federasyona üç yazı: resmî olmadığını söyler, pay ve ceza geçmez', () => {
  for (const f of F.FEDERASYONLAR) for (const t of ['ilk', 'hatirlatma', 'bilgi']) {
    const m = F.mesaj(f, F.kaydi([], f.id), t);
    assert.ok(m.includes(f.ad) && /Resmî bir kurum değiliz/.test(m) && !YASAK.test(m) && !/undefined|null/.test(m), `${f.ad} ${t}`);
  }
  const k = { cevaplar: { menajer: 'x' } };
  assert.ok(!F.mesaj(F.FEDERASYONLAR[0], k, 'bilgi').includes(F.KONULAR.menajer[1]));
});
test('gelen yazıya cevap', () => {
  for (const [m, k] of [['Lütfen bize bir daha YAZMAYIN', 'istemiyor'], ['Logomuzu izinsiz kullanıyorsunuz', 'hukuk'], ['Çocukların verileri KVKK\'ya uygun mu?', 'veri'], ['Federasyonun payı ne olacak?', 'para'],
    ['Talebinizi resmî yazı ile iletiniz', 'resmi'], ['Salı günü bir toplantı yapalım', 'gorusme'], ['Menajerlik belgesi gereklidir', 'menajer'], ['Lisans talimatı sitemizde', 'bilgi'], ['İşbirliğinden memnun oluruz', 'olumlu'], ['Abc def ghi', 'bilinmiyor']]) {
    const c = F.cevapOner(m); assert.equal(c.konu, k, m); assert.ok(!YASAK.test(c.metin), m); assert.equal(!c.metin, k === 'bilinmiyor');
  }
  assert.equal(F.cevapOner(' '), null);
});
test('federasyon akışı ve takibi', () => {
  const SP = [{ sporDali: 'Judo' }, { sporDali: 'Judo' }, { sporDali: 'Futbol' }];
  assert.deepEqual(F.takip([], SP, '2026-12-15').map((x) => x.f.dallar[0]), ['Judo', 'Futbol', F.takip([], SP, '2026-12-15')[2].f.dallar[0]]);
  const id = F.FEDERASYONLAR.find((f) => f.dallar.includes('Judo')).id;
  assert.throws(() => F.ilerlet(F.kaydi([], id), 'yazildi', '2026-12-01'), /e-posta/);
  let k = { ...F.kaydi([], id), iletisim: 'x' }; k = { ...k, ...F.ilerlet(k, 'yazildi', '2026-12-01') };
  assert.equal(F.takip([k], SP, '2026-12-14').some((x) => x.f.id === id), false);
  assert.equal(F.takip([k], SP, '2026-12-15')[0].mesaj, 'hatirlatma');
  k = { ...k, ...F.ilerlet(k, 'cevapladi', '2026-12-15') };
  assert.equal(F.takip([k], SP, '2026-12-15')[0].cevap, true);
  k = { ...k, ...F.ilerlet(k, 'istemiyor', '2026-12-16') };
  assert.throws(() => F.ilerlet(k, 'yazildi', '2026-12-17'));
  for (const [a, l] of Object.entries(F.SONRAKI)) for (const d of [a, ...l]) assert.ok(F.DURUMLAR[d], d);
});
const simdi = new Date(2026, 11, 15, 12).getTime(), t = { id: 't', ad: 'Ali Can', il: 'Ordu', onayli: true, onayMs: simdi - 90 * GUN };
const koc = (ek) => ({ id: 't', il: 'Ordu', atMs: simdi, gecmis: [{ verilen: 2, biten: 1 }, { verilen: 2, biten: 1 }], hedefler: [{ tip: 'kulup', hedef: 2, biten: 0 }], ...ek });
test('temsilcinin hâli', () => {
  for (const [k, h] of [[undefined, 'sessiz'], [koc(), 'yolunda'], [koc({ gecmis: [] }), 'yeni'], [koc({ gecmis: [{ verilen: 3, biten: 0 }, { verilen: 1, biten: 0 }] }), 'zorlaniyor'], [koc({ gecmis: [{ verilen: 2, biten: 2 }, { verilen: 1, biten: 1 }] }), 'basarili'],
    [koc({ gecmis: [{ verilen: 0, biten: 0 }, { verilen: 0, biten: 0 }] }), 'yolunda'], [koc({ denetim: { ADAY_GECIKTI: 1 } }), 'hata'], [koc({ denetim: { KART_EKSIK: 1 } }), 'eksik']]) assert.equal(T.halBul(t, k, simdi), h);
  assert.equal(T.halBul({ ...t, onayMs: simdi }, undefined, simdi), 'yeni');
});
test('her hâlde mesaj: adıyla, cezasız, art arda aynı değil', () => {
  for (const h of Object.keys(T.HALLER)) for (const n of [0, 1]) { const m = T.mesaj(t, koc({ denetim: { ADAY_GECIKTI: 1, KART_EKSIK: 2 } }), h, n); assert.ok(m.startsWith('Merhaba Ali, ') && m.length > 60 && m.length < 1500 && !YASAK.test(m) && !/undefined|null/.test(m), h); }
  for (const h of ['zorlaniyor', 'sessiz', 'basarili', 'yolunda']) assert.notEqual(T.mesaj(t, koc(), h, 0), T.mesaj(t, koc(), h, 1));
});
test('liste, gönderme, boş iller', () => {
  const l = T.destekListesi([t, { ...t, id: 'u', il: 'Rize' }, { ...t, id: 'x', onayli: false }], [koc(), { ...koc(), id: 'u', il: 'Rize', gecmis: [{ verilen: 1, biten: 0 }, { verilen: 1, biten: 0 }] }], [], simdi);
  assert.deepEqual(l.map((x) => x.hal), ['zorlaniyor', 'yolunda']);
  assert.deepEqual(T.gonder(l[0], ' Merhaba Ali ', '2026-12-15'), { mesaj: 'Merhaba Ali', gecmis: [{ tur: 'destek', gun: '2026-12-15' }] });
  assert.throws(() => T.gonder(l[0], ' ', '2026-12-15'));
  assert.deepEqual(T.bosIller([{ sehir: 'Ordu' }, { sehir: 'Van' }], [t]), [{ il: 'Van', n: 1 }]);
});
test('sponsor: rapor, yenileme, kaynaklar, imza', () => {
  const a = { ad: 'ABC', il: 'Ordu', sektor: 'gida', iletisim: 'x', durum: 'kayitli', gecmis: [{ d: 'kayitli', gun: '2026-11-10' }] };
  const SP = [{ visibility: 'public', isMinor: false, sporDali: 'Judo', sehir: 'Ordu' }];
  assert.equal(S.takip([a], SP, '2026-12-15')[0].mesaj, 'rapor');
  assert.equal(S.takip([a], SP, '2027-12-15')[0].mesaj, 'yenileme');
  assert.equal(S.hafta([{ ...a, ...S.ilerlet(a, 'rapor', '2026-12-15') }], '2026-12-15').sponsor, 1);
  for (const tur of ['ilk', 'hatirlatma', 'rapor', 'yenileme']) { const m = S.mesaj(a, SP, tur); assert.match(m, /@/); assert.ok(!YASAK.test(m)); }
  assert.equal(S.kaynaklar(SP).length, 5); assert.deepEqual(S.kaynaklar([]), []); assert.match(decodeURIComponent(S.kaynaklar(SP)[0].adres), /kabul eden şirketler/);
  assert.ok(!YASAK.test(JSON.stringify(S.GORUSME)));
});
