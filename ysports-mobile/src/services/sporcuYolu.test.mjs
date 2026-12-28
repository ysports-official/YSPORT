import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ADIMLAR, KONULAR, KIM, dagilim, konuUygun, konularim, teklifDurumu, yol } from './sporcuYolu.js';
import { EN_AZ_OLCUM, KURALLAR, VAKALAR as TV, denetimSayilari, sinavIcin } from './temsilciDenetimi.js';
import { SUZGEC, azGelen, federasyonIsleri, hesapAcmayan, kulupIsleri, yoklamaEkle } from './kurumAjani.js';
import { DURUMLAR, SEKTORLER, SONRAKI, VAKALAR as EV, adayOlustur, arastir, ekipDenetle, ele, hafta, ilerlet, mesaj, takip } from './sponsorEkibi.js';
import { denetciSina } from './bolumDenetimi.js';
import { ajanDenetle } from './ajanDenetimi.js';
import { GEREKEN_OLCUM } from './sporcuYolu.js';

const kural = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8');
const Y = { isMinor: false, sporDali: 'Judo', sehir: 'Ordu' }, sira = (v) => yol(v).siradaki.kod;

test('yetişkin sporcu kayıttan sonrasına kadar her adımdan sırayla geçer', () => {
  const g = [];
  for (const v of [{ sporcu: { isMinor: false } }, { sporcu: Y, olcum: 3 }, { sporcu: Y, olcum: 4 }, { sporcu: { ...Y, sgdScore: 0 }, imzali: false }, { sporcu: { ...Y, sgdScore: 60 }, imzali: true, teklif: 'yok' },
    ...['geldi', 'kabul', 'odendi'].map((teklif) => ({ sporcu: { ...Y, sgdScore: 60 }, imzali: true, teklif }))]) g.push(sira(v));
  assert.deepEqual(g, ['kart', 'olcum', 'dogrulama', 'sozlesme', 'sponsor', 'teklif', 'odeme', 'sonra']);
});
test('çocuk: önce veli onayı, sponsorluk adımları kapalı, her şey tamamsa gelişim', () => {
  assert.equal(sira({ sporcu: { ...Y, isMinor: true, consentStatus: 'pending' } }), 'veli');
  assert.equal(sira({ sporcu: { ...Y, isMinor: undefined } }), 'veli', 'yaşı bilinmeyen çocuk sayılır');
  const y = yol({ sporcu: { ...Y, isMinor: true, consentStatus: 'approved', sgdScore: 50 }, teklif: 'kabul', imzali: true });
  assert.equal(y.siradaki.kod, 'gelisim'); assert.equal(y.toplam, 5); assert.equal(y.biten, 5);
  assert.equal(y.adimlar.filter((a) => a.durum === 'kapali').length, 5);
});
test('kurum imzayı göremez: adım bitti sayılmaz ama yolu da tıkamaz', () => {
  const y = yol({ sporcu: { ...Y, sgdScore: 50 } });
  assert.equal(y.siradaki.kod, 'sponsor'); assert.equal(y.adimlar.find((a) => a.kod === 'sozlesme').durum, 'bilinmiyor');
});
test('teklif durumu: red sayılmaz, en ileri olan yazılır, tutar çıkmaz', () => {
  assert.equal(teklifDurumu([{ durum: 'red' }]), 'yok'); assert.equal(teklifDurumu([{ durum: 'red' }, {}]), 'geldi');
  assert.equal(teklifDurumu([{}, { durum: 'kabul' }]), 'kabul'); assert.equal(teklifDurumu([{ durum: 'kabul', yatirimGeldi: true, miktar: 5 }]), 'odendi');
});
test('metinlerde pay oranı, söz ve sağlık geçmez; her adımın sorumlusu var', () => {
  for (const a of Object.values(ADIMLAR)) { assert.ok(KIM[a.kim]); assert.doesNotMatch(`${a.sen} ${a.kurum}`, /%|yüzde|kesin bulunur|sakat|hasta|kilo/i); }
  assert.equal(GEREKEN_OLCUM, EN_AZ_OLCUM);
});
test('bekleyen teklif ve ödeme, eksik ölçümün önüne geçer; çocukta geçmez', () => {
  assert.equal(sira({ sporcu: Y, olcum: 0, teklif: 'geldi' }), 'teklif'); assert.equal(sira({ sporcu: Y, olcum: 0, teklif: 'kabul' }), 'odeme'); assert.equal(sira({ sporcu: Y, olcum: 0, teklif: 'odendi' }), 'olcum');
  assert.equal(sira({ sporcu: { ...Y, isMinor: true, consentStatus: 'approved' }, teklif: 'geldi' }), 'olcum');
});
test('onaysız çocuğa çalışma hedefi verilmez', () => {
  const l = (s) => Object.keys(KONULAR).filter((k) => konuUygun(k, s));
  assert.deepEqual(l({ isMinor: true }), ['kart', 'veli']); assert.deepEqual(l({}), ['kart', 'veli']); assert.ok(!l({ isMinor: false }).includes('veli') && l({ isMinor: true, consentStatus: 'approved' }).includes('surat'));
});
test('dağılım sırayla ve doğru sayar', () => assert.deepEqual(dagilim([{ id: 'a', ...Y }, { id: 'b', ...Y }, { id: 'c', isMinor: true }], { b: { olcum: 5 } }).map((x) => [x.kod, x.n]), [['veli', 1], ['olcum', 1], ['dogrulama', 1]]));
test('hedef konuları güvenlik kuralındakiyle aynı', () => {
  const g = kural.slice(kural.indexOf('function konular(rol)'));
  for (const rol of ['kulup', 'temsilci', 'federasyon']) {
    const l = new RegExp(`rol == '${rol}'[^?]*\\? \\[([^\\]]*)\\]`).exec(g)[1].match(/\w+/g);
    assert.deepEqual([...l].sort(), konularim(rol).map((k) => k.kod).sort(), rol);
  }
  for (const [ad] of Object.values(KONULAR)) assert.doesNotMatch(ad, /kilo|ağrı|sakat|diyet/i);
});

test('temsilci denetçisi sınavı', () => assert.deepEqual(denetciSina(sinavIcin, TV), []));
test('temsilci denetçisinin her kuralı sınanır ve veritabanı kuralında yazar; yöneticiye ad gitmez', () => {
  const kapsanan = new Set(TV.flatMap((v) => v.beklenen));
  for (const k of Object.keys(KURALLAR)) { assert.ok(kapsanan.has(k), k); assert.ok(kural.includes(`'${k}'`), k); }
  assert.deepEqual(denetimSayilari(sinavIcin({ sporcular: [{ fullName: 'Ali', isMinor: false, sgdScore: null, createdAt: 9e11 }] })), { PUAN_GECIKTI: 1, KART_EKSIK: 1 });
});
test('yönetici, temsilcinin denetim sonucunu görür', () => {
  const b = ajanDenetle({ temsilciler: [{ id: 't', ad: 'A', il: 'Ordu', onayli: true, onayMs: Date.now() }], kocler: [{ id: 't', il: 'Ordu', atMs: Date.now(), denetim: { OLCUMSUZ_ONAY: 2, OLCUM_ESKI: 0, UYDURMA: 3 } }] });
  assert.deepEqual(b.map((x) => x.kod), ['TEMSILCI_HATASI']); assert.match(b[0].nerede, /\(2\)/);
});

const simdi = new Date(2026, 11, 28, 12).getTime(), kur = (ek) => kulupIsleri({ simdi, takvim: { Salı: '18:00' }, durum: { konu: { kod: 'surat', gun: '2026-12-27' }, yoklama: [{ gun: '2026-12-26', gelen: [], liste: [] }] }, ...ek }).map((i) => i.kod);
test('kulüp asistanı', () => {
  assert.deepEqual(kur({ durum: {}, takvim: {} }), ['ILK']);
  assert.deepEqual(kur({ sporcular: [{ id: 'a', ...Y, sgdScore: 5 }] }), []);
  assert.deepEqual(kur({ sporcular: [{ id: 'a', ...Y, sgdScore: 5 }], durum: {} }), ['YOKLAMA', 'KONU']);
  assert.deepEqual(kur({ sporcular: [{ id: 'a', isMinor: true }, { id: 'b', isMinor: false }, { id: 'c', ...Y }], takvim: { Salı: ' ' } }), ['VELI', 'KART', 'OLCUM', 'TAKVIM']);
  assert.deepEqual(kur({ adaylar: [{ ad: 'Ali', soyad: 'Işık', durum: 'onaylandi' }] }), ['HESAP']);
  assert.equal(hesapAcmayan([{ ad: 'ALİ', soyad: 'IŞIK', durum: 'onaylandi' }, { ad: 'X', durum: 'bekliyor' }], [{ fullName: 'Ali Işık' }]).length, 0);
});
test('yoklama: aynı gün düzeltilir, 30 gün saklanır, yeni katılan sporcu az gelen sayılmaz', () => {
  let y = []; for (let i = 1; i <= 31; i++) y = yoklamaEkle(y, `2026-12-${String(i).padStart(2, '0')}`, i % 4 ? [] : ['a'], i === 31 ? ['a', 'yeni'] : ['a']);
  assert.equal(y.length, 30); assert.equal(yoklamaEkle(y, '2026-12-31', ['a'], ['a']).length, 30);
  assert.deepEqual(azGelen(y, [{ id: 'a' }, { id: 'yeni' }]).map((s) => s.id), ['a']);
  assert.deepEqual(azGelen(y.slice(0, 3), [{ id: 'a' }]), []);
});
test('federasyon asistanı ve süzgeçler', () => {
  assert.deepEqual(federasyonIsleri({ simdi }).map((i) => i.kod), ['DUYURU']);
  assert.deepEqual(federasyonIsleri({ simdi, sporcular: [{ ...Y }], duyurular: [{ createdAt: simdi }] }).map((i) => i.kod), ['LISANS', 'KONU']);
  for (const i of [...federasyonIsleri({ sporcular: [{ ...Y }] }), ...kulupIsleri({ sporcular: [{ isMinor: true }, { isMinor: false }, { ...Y }] })]) if (i.git.params) assert.ok(SUZGEC[i.git.params.filtre], i.kod);
});

const SP = [{ visibility: 'public', isMinor: false, sporDali: 'Judo', sehir: 'Ordu', fullName: 'Ayşe Gizli' }, { visibility: 'restricted', isMinor: true, sporDali: 'Yüzme', sehir: 'Rize' }];
const yeni = (ek, l = []) => adayOlustur({ ad: 'ABC Gıda', sektor: 'gida', il: 'Ordu', iletisim: 'info@abc.com', ...ek }, l, '2026-12-01');
test('sponsor ekibi denetçisi sınavı; her kural sınanır', () => {
  assert.deepEqual(denetciSina(ekipDenetle, EV, { gun: '2026-12-15' }), []);
});
test('araştırmacı yalnız hazır sporcunun ilini arar; adreste sporcu bilgisi yok', () => {
  const l = arastir(SP, []); assert.equal(l.length, 3); assert.ok(l.every((x) => x.il === 'Ordu')); assert.doesNotMatch(decodeURIComponent(l.map((x) => x.adres).join()), /Judo|Ayşe|Rize/);
  assert.notEqual(arastir(SP, [{ il: 'Ordu', sektor: 'spor' }])[0].sektor, 'spor'); assert.deepEqual(arastir([], []), []);
});
test('firma ekleme: sakıncalı, çift ve istemeyen eklenemez', () => {
  assert.throws(() => yeni({ ad: 'Süper Bahis' }), /avukat/); assert.throws(() => yeni({ ad: 'abc gıda' }, [yeni()]), /zaten/);
  assert.throws(() => yeni({}, [{ ...yeni(), durum: 'istemiyor' }]), /istemedi/); assert.throws(() => yeni({ il: '' }), /il/); assert.throws(() => yeni({ sektor: 'x' }), /iş/);
});
test('adımlar: istemeyene dönüş yok, iletişimsiz yazılamaz, en çok iki mesaj', () => {
  const a = yeni(); assert.throws(() => ilerlet({ ...a, iletisim: '' }, 'yazildi', '2026-12-02'), /telefon/);
  const b = { ...a, ...ilerlet(a, 'yazildi', '2026-12-02') }, c = { ...b, ...ilerlet(b, 'hatirlatildi', '2026-12-09') };
  assert.throws(() => ilerlet(c, 'hatirlatildi', '2026-12-16')); assert.throws(() => ilerlet({ ...c, durum: 'istemiyor' }, 'gorusme', '2026-12-16'));
  for (const [k, l] of Object.entries(SONRAKI)) { assert.ok(DURUMLAR[k]); for (const d of l) { assert.ok(DURUMLAR[d]); assert.ok(k === 'yeni' || d !== 'yazildi', 'yalnız yeni firmaya ilk mesaj'); } }
  for (const k of [...Object.keys(DURUMLAR), ...Object.keys(SEKTORLER)]) assert.ok(kural.slice(kural.indexOf('match /sponsorAdaylari')).includes(`'${k}'`), k);
});
test('takipçi: yedi günden önce hatırlatmaz, üçüncü mesajı yazdırmaz', () => {
  const b = (d, gun) => ({ ...yeni(), durum: d, gecmis: [{ d, gun }] }), is = (a, gun = '2026-12-15') => takip([a], SP, gun)[0];
  assert.equal(is(b('yazildi', '2026-12-09')), undefined); assert.equal(is(b('yazildi', '2026-12-08')).mesaj, 'hatirlatma');
  assert.equal(is(b('hatirlatildi', '2026-12-08')).mesaj, undefined); assert.equal(is(b('istemiyor', '2026-01-01')), undefined); assert.equal(is(yeni()).mesaj, 'ilk'); assert.equal(is(yeni({ iletisim: '' })).mesaj, undefined);
});
test('mesajda ad, söz, para ve oran yok; vazgeçme yolu var', () => {
  for (const t of ['ilk', 'hatirlatma']) { const m = mesaj(yeni(), SP, t); assert.doesNotMatch(m, /Ayşe|%|TL|₺|garanti|kesin|kazan/i); assert.match(m, /istemiyorum/); }
  assert.match(mesaj(yeni(), SP), /Judo/); assert.doesNotMatch(mesaj(yeni({ il: 'Rize' }), SP), /Yüzme/, 'gizli çocuk sayılmaz');
});
test('eleyici ve hafta sayımı', () => {
  assert.equal(ele(yeni({ sektor: 'spor' }), SP).puan, 100); assert.ok(ele(yeni({ il: 'Rize', iletisim: '' }), SP).puan < 20);
  assert.deepEqual(hafta([yeni()], '2026-12-07'), { yeni: 1, yazilan: 0, gorusme: 0, sponsor: 0 }); assert.equal(hafta([yeni()], '2026-12-08').yeni, 0);
});
