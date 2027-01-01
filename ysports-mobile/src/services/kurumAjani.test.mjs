import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SUZGEC, federasyonIsleri, kulupIsleri, yoklamaEkle } from './kurumAjani.js';

const T = (g) => new Date(`${g}T12:00:00`).getTime(), simdi = T('2026-12-28');
const Y = { id: 'a', fullName: 'Ali', isMinor: false, sporDali: 'Futbol', sehir: 'Ordu', lisansNo: '1', sgdScore: 50, sgdDogrulayan: 't', sgdGuncelleme: T('2026-12-01') };
const konu = { kod: 'x', gun: '2026-12-27' }, D = { konu, yoklama: [{ gun: '2026-12-26', gelen: ['a'], liste: ['a'] }] };
const yoklama = (n, gelen) => Array.from({ length: n }, (_, i) => ({ gun: `2026-12-${20 + i}`, liste: ['a'], gelen }));
const kod = (l) => l.map((x) => x.kod + (x.n > 1 ? x.n : '')).join();
const kulup = (ek) => kod(kulupIsleri({ simdi, sporcular: [Y], takvim: { Salı: '18:00' }, durum: D, ...ek }));
const fed = (ek) => kod(federasyonIsleri({ simdi, sporcular: [Y], duyurular: [{ createdAt: simdi }], durum: D, ...ek }));
const A = (fullName, durum = 'onaylandi') => ({ fullName, durum });

/** [ad, girdi, beklenen işler] */
const KULUP = [
  ['her şey tamam', {}, ''],
  ['durum belgesi yok', { durum: null }, 'YOKLAMA,KONU'],
  ['ilçesi yazılmamış kulüp', { kulup: { sehir: 'Ordu', ilce: '' } }, 'ILCE'],
  ['ilçesi yazılmış kulüp', { kulup: { sehir: 'Ordu', ilce: 'Ünye' } }, ''],
  ['takvim yok', { takvim: null }, 'TAKVIM'],
  ['takvim boşluktan ibaret', { takvim: { Salı: '  ' } }, 'TAKVIM'],
  ['yeni kulüp', { sporcular: [], adaylar: [] }, 'ILK'],
  ['yalnız bekleyen adayı var', { sporcular: [], adaylar: [A('Can', 'bekliyor')] }, ''],
  ['aynı aday iki kez yazılmış', { adaylar: [A('Can'), A('can ')] }, 'HESAP'],
  ['hesabını açmış aday', { adaylar: [A('ALİ')] }, ''],
  ['reddedilmiş aday', { adaylar: [A('Can', 'reddedildi')] }, ''],
  ['adı yazılmamış aday, adı yazılmamış sporcuyla eşleşmez', { sporcular: [{ ...Y, fullName: '' }], adaylar: [A('')] }, 'HESAP'],
  ['beş yoklamaya gelmemiş', { durum: { konu, yoklama: yoklama(5, []) } }, 'DEVAM'],
  ['geleni yazılmamış yoklama', { durum: { konu, yoklama: yoklama(5, undefined) } }, ''],
  ['ileri tarihli yoklama', { durum: { konu, yoklama: [{ gun: '2027-06-01', gelen: ['a'] }] } }, 'YOKLAMA'],
  ['ileri tarihli konu', { durum: { ...D, konu: { kod: 'x', gun: '2027-06-01' } } }, 'KONU'],
  ['tarihi okunamayan konu', { durum: { ...D, konu: { kod: 'x', gun: 'dün' } } }, 'KONU'],
  ['eski ölçüm', { sporcular: [{ ...Y, sgdGuncelleme: T('2026-10-01') }] }, 'ESKI'],
  ['genel puanı olmayan dalda eski sonuç', { sporcular: [{ ...Y, sporDali: 'Satranç', sgdScore: undefined, sgdGuncelleme: T('2026-10-01') }] }, 'ESKI'],
  ['veli onayını geri almış', { sporcular: [{ ...Y, isMinor: true, consentStatus: 'revoked' }] }, 'VELI'],
  ['yaşı bilinmeyen', { sporcular: [{ ...Y, isMinor: undefined }] }, 'VELI'],
  ['dalı yok', { sporcular: [{ ...Y, sporDali: '' }] }, 'KART'],
];
const FEDERASYON = [
  ['her şey tamam', {}, ''],
  ['listeler okunamadı', { sporcular: null, duyurular: null }, 'DUYURU'],
  ['durum belgesi yok', { durum: null }, 'KONU'],
  ['lisans yerine boşluk', { sporcular: [{ ...Y, lisansNo: '  ' }] }, 'LISANS'],
  ['iki aydır duyuru yok', { duyurular: [{ createdAt: T('2026-11-01') }] }, 'DUYURU'],
  ['geçen ayın yönlendirmesi', { durum: { konu: { gun: '2026-11-20' } } }, 'KONU'],
];
for (const [ad, g, b] of KULUP) test(`kulüp: ${ad}`, () => assert.equal(kulup(g), b));
for (const [ad, g, b] of FEDERASYON) test(`federasyon: ${ad}`, () => assert.equal(fed(g), b));
test('liste süzgeci sayıyla aynı kişileri gösterir', () => assert.equal(SUZGEC.lisans[1]({ lisansNo: ' ' }), true));
test('yoklama belgesi boşken ilk yoklama yazılır', () => assert.equal(yoklamaEkle(null, '2026-12-01', ['a'], ['a']).length, 1));
