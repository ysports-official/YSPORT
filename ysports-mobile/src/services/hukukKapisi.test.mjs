import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ISLEMLER, KURALLAR, hukukKontrol, islemListesi, kimlikVar, sakincaliSponsor } from './hukukKapisi.js';
import { KANUNLAR, MADDELER, kanunAdresi } from '../data/mevzuat.js';
import { KIMLIK, SPONSOR } from './hukukSinavi.mjs';
import { SORULAR } from '../data/hukukSorulari.js';

const YETISKIN = { lisansli: true, sponsorTemiz: true, sozlesmeTam: true, yas: 25, kucuk: false, onay: 'not_required', aydinlatma: true, rizaOlcum: true, imzali: true, metinUygun: true, kurumOnayli: true, haberVar: true, acik: true, sponsor: 'Akın Spor', tutar: '10.000', metin: 'Antrenman 18:00' };
const COCUK = { ...YETISKIN, yas: 16, kucuk: true, onay: 'approved', veliEposta: 'v@x.com', veliIzin: { videoYukleme: true, aiAnaliz: true } };

// [işlem, girdi, beklenen kodlar]
const V = [
  ...Object.keys(ISLEMLER).map((i) => [i, YETISKIN, []]),
  ...Object.keys(ISLEMLER).map((i) => [i, COCUK, ['teklifSporcu', 'kabul', 'anlasma'].includes(i) ? ['COCUK_SPONSOR'] : []]),
  ['kayit', { ...COCUK, yas: null }, ['YAS_YOK']], ['kayit', { ...COCUK, yas: 12 }, ['YAS_ALT']],
  ['kayit', { ...COCUK, yas: 13 }, ['YAS_ON_BES']], ['kayit', { ...COCUK, yas: 14 }, ['YAS_ON_BES']], ['kayit', { ...COCUK, yas: 15 }, []],
  ['kayit', { ...COCUK, veliEposta: ' ' }, ['VELI_EPOSTA']],
  ['imza', { ...COCUK, onay: 'pending' }, ['VELI_ONAY']], ['imza', { ...COCUK, onay: 'revoked' }, ['VELI_ONAY']],
  ['video', { ...COCUK, onay: 'pending' }, ['VELI_ONAY']], ['video', { ...COCUK, veliIzin: { videoYukleme: false } }, ['VELI_VIDEO']], ['video', { ...COCUK, veliIzin: undefined }, ['VELI_VIDEO']],
  ['video', { ...YETISKIN, aydinlatma: false }, ['AYDINLATMA']], ['fotograf', { ...COCUK, veliIzin: {} }, ['VELI_VIDEO']],
  ['olcum', { ...COCUK, veliIzin: { videoYukleme: true, aiAnaliz: false } }, ['VELI_OLCUM']], ['olcum', { ...YETISKIN, rizaOlcum: false }, ['RIZA_OLCUM']],
  ['teklif', { ...YETISKIN, kurumOnayli: false }, ['KURUM_ONAY']], ['teklif', { ...YETISKIN, sponsor: '' }, ['SPONSOR_AD']],
  ['teklif', { ...YETISKIN, tutar: '' }, ['BEDEL']], ['teklif', { ...YETISKIN, tutar: '0' }, ['BEDEL']], ['teklif', { ...YETISKIN, sponsor: 'Süper Bahis A.Ş.' }, ['SAKINCALI']],
  ['teklif', { ...YETISKIN, tutar: '-500' }, ['BEDEL']], ['teklif', { ...YETISKIN, tutar: 'bin lira' }, ['BEDEL']], ['teklif', { ...YETISKIN, sponsor: '...' }, ['SPONSOR_AD']], ['teklifSporcu', { ...COCUK, sponsor: 'Holiganbet' }, ['SAKINCALI', 'COCUK_SPONSOR']],
  ['video', { ...COCUK, veliIzin: { videoYukleme: 'true' } }, ['VELI_VIDEO']], ['kabul', { ...YETISKIN, kucuk: undefined }, ['COCUK_SPONSOR']], ['olcum', { ...YETISKIN, rizaOlcum: 'evet' }, ['RIZA_OLCUM']],
  ['hesapSil', { ...COCUK, onay: 'pending' }, []], ['gonderi', { ...COCUK, onay: 'revoked' }, ['VELI_ONAY']], ['duyuru', { ...YETISKIN, metin: 'kart 4543 1234 5678 9012' }, ['KIMLIK']], ['duyuru', { ...YETISKIN, metin: null }, []],
  ['kabul', { ...YETISKIN, imzali: false }, ['IMZA']], ['kabul', { ...YETISKIN, metinUygun: false }, ['METIN']],
  ['anlasma', { ...YETISKIN, metinUygun: undefined }, ['METIN']], ['anlasma', { ...YETISKIN, lisansli: undefined }, ['LISANS']], ['kabul', { ...YETISKIN, lisansli: false }, ['LISANS']],
  ['anlasma', { ...YETISKIN, sponsorTemiz: undefined }, ['SPONSOR_BORC']], ['anlasma', { ...YETISKIN, sozlesmeTam: false }, ['SOZLESME_BILGI']], ['aday', { ...YETISKIN, haberVar: false }, ['KISI_HABER']],
  ['duyuru', { ...YETISKIN, metin: 'Ödeme TR33 0006 1005 1978 6457 8413 26' }, ['KIMLIK']], ['eslesme', { ...YETISKIN, acik: false }, ['ACIK_SPORCU']],
];
for (const [islem, v, kodlar] of V) test(`${islem} ${v.yas ?? '?'} → ${kodlar.join(',') || 'uygun'}`, () => {
  const s = hukukKontrol(islem, v);
  assert.deepEqual(s.kodlar, kodlar);
  assert.equal(s.sonuc === 'uygun', !kodlar.length);
  assert.equal(!!s.mesaj, !!kodlar.length);
});
for (const [y, b] of SPONSOR) test(`sponsor adı: ${y}`, () => assert.equal(sakincaliSponsor(y), b));
for (const [y, b] of KIMLIK) test(`kimlik: ${y}`, () => assert.equal(kimlikVar(y), b));
test('her kuralın vakası var', () => {
  const g = new Set(V.flatMap((x) => x[2]));
  assert.deepEqual(Object.keys(KURALLAR).filter((k) => !g.has(k)), []);
});
test('hiçbir bilgi gelmezse kuralı olan her işlem durur', () => {
  for (const [k, i] of Object.entries(ISLEMLER)) if (i.kurallar.some((x) => x !== 'KIMLIK')) assert.notEqual(hukukKontrol(k).sonuc, 'uygun', k);
});
test('eksik önce söylenir, sonuç yine avukat olur', () => {
  const s = hukukKontrol('kabul', { ...YETISKIN, imzali: false, metinUygun: false });
  assert.equal(s.sonuc, 'avukat'); assert.match(s.mesaj, /imzala/); assert.deepEqual(s.sorular, ['a1']);
});
test('tanımsız işlem hata verir', () => { assert.throws(() => hukukKontrol('x')); assert.throws(() => hukukKontrol('toString')); });
test('dayanaklar ve sorular gerçekten var', () => {
  for (const [k, r] of Object.entries(KURALLAR)) { assert.ok(MADDELER[r[1]], k); if (r[0] === 'avukat') assert.ok(SORULAR.some((s) => s.id === r[4]), k); }
  for (const [k, m] of Object.entries(MADDELER)) { assert.ok(KANUNLAR[m[0]], k); assert.ok(m[2].length > 20 && m[2].length < 180, k); }
  for (const k of Object.keys(KANUNLAR)) assert.match(kanunAdresi(k), /^https:\/\/www\.(mevzuat\.gov\.tr\/(MevzuatMetin\/1\.[345]\.\d+\.pdf|File\/GeneratePdf\?mevzuatNo=\d+&.*)|resmigazete\.gov\.tr\/.*\.pdf)$/);
  assert.equal(islemListesi().length, Object.keys(ISLEMLER).length);
});
test('sponsor adı süzgeci', () => {
  for (const a of ['Süper Bahis', 'XBET', 'Süperbahisçi', 'Casino Royal', 'RAKI dünyası', 'Tütün A.Ş.', 'İddaa Bayii']) assert.ok(sakincaliSponsor(a), a);
  for (const a of ['Akın Spor', 'Birlik Gıda', 'Elizabet Moda', 'Sohbet Kafe', 'Beton A.Ş.', 'Rekabet Spor', 'Şaraphan Otel', 'Biralım Market', '', null]) assert.ok(!sakincaliSponsor(a), String(a));
});
test('kimlik numarası', () => {
  assert.ok(kimlikVar('TC 12345678901')); assert.ok(!kimlikVar('0532 123 45 67')); assert.ok(!kimlikVar('05321234567')); assert.ok(!kimlikVar('Saat 18:00, 2026-12-28'));
});
