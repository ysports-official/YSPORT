import { test } from 'node:test';
import assert from 'node:assert/strict';
import { KURALLAR, basvurular, cevabi, hukukDenetle, isGunuEkle, kayitOlustur, kisiselVeriVar, kvkkKonusu, metinleriOku, soruDosyasi } from './hukukAjani.js';
import { VAKALAR } from './hukukVakalari.js';
import { KISISEL, KVKK } from './hukukSinavi.mjs';
import { SORULAR } from '../data/hukukSorulari.js';
import { BELGELER, SOZLESMELER } from '../data/legalTexts.js';
import { PAY_ORANLARI } from './ajanKurallari.js';

for (const { ad, beklenen, bugun = '2026-12-15', ...g } of VAKALAR) {
  test(`vaka: ${ad}`, () => {
    const once = JSON.stringify(g);
    assert.deepEqual([...new Set(hukukDenetle({ ...g, bugun }).map((x) => x.kod))].sort(), [...beklenen].sort());
    assert.equal(JSON.stringify(g), once);
  });
}
test('her kuralın en az bir vakası var', () => {
  const v = new Set(VAKALAR.flatMap((x) => x.beklenen));
  assert.deepEqual(Object.keys(KURALLAR).filter((k) => !v.has(k)), []);
});
for (const [y, b] of KVKK) test(`destek yazısı: ${y}`, () => assert.equal(kvkkKonusu(y), b));
for (const [y, b] of KISISEL) test(`kişisel veri: ${y}`, () => assert.equal(kisiselVeriVar(y), b));
test('soru kimlikleri benzersiz', () => assert.equal(new Set(SORULAR.map((s) => s.id)).size, SORULAR.length));

const T = (satirlar) => ({ x: { baslik: 'X', surum: '1', metin: satirlar.join('\n') } });
const c = (satirlar) => metinleriOku(T(satirlar), PAY_ORANLARI)[0].celiskiler;
test('destek sorusunun konusu', () => {
  for (const [s, k] of [['onayımı geri çekiyorum', 'veli'], ['Rızamı geri alıyorum', 'veli'], ['velisiyim, verdiğim onayı iptal edin', 'veli'], ['VERİLERİMİ SİLİN', 'silme'], ['hesabımın silinmesini istiyorum', 'silme'], ['çocuğumun fotoğraflarını kaldırın', 'silme'],
    ['üyeliğimi kapatın', 'silme'], ['KİŞİSEL VERİLERİMİ İSTİYORUM', 'bilgi'], ['hangi verilerim var', 'bilgi'], ['doğum tarihim yanlış', 'duzeltme'], ['ölçüm sonucuma itiraz ediyorum', 'itiraz'],
    ['Videom silinmiş neden', null], ['hesabıma giremiyorum', null], ['Sprint nasıl çekilir?', null], ['', null], [undefined, null]]) assert.equal(kvkkKonusu(s), k, String(s));
});
test('destekten gelen başvuru cevapla kapanır', () => {
  const d = { id: 'x', soru: 'verilerimi silin', gun: '2026-11-01' };
  assert.equal(basvurular([], G, [d])[0].gecikti, true);
  assert.deepEqual([basvurular([], G, [{ ...d, cevaplandi: true, cevapGun: '2026-11-05' }])[0].gecikti, basvurular([], G, [{ ...d, cevaplandi: true, cevapGun: '2026-12-05' }])[0].gecikti], [false, true]);
});
test('pay tablosu denetimi', () => {
  assert.deepEqual(c(['| **Sporcu** | **%75** |', '| Platform (hizmet bedeli) | %10 |', '| Kulüp (varsa) | %5 |', '| Federasyon | %5 |', '| **İl Temsilcisi** | %5 |']), []);
  assert.equal(c(['| Sporcu | %80 |', '| Platform | %12 |', '| Kulüp | %5 |', '| İl Temsilcisi | %3 |']).length, 4);
  assert.equal(c(['> | Sporcu | %80 |', 'pay tablosu yok']).length, 0, 'gerekçe satırı hüküm değildir');
  assert.equal(c(['- Federasyon, sponsorluk gelirinden **pay almaz**.']).length, 1);
});
test('gerçek metinler: bilinen çelişkiler bulunur, KVKK metni temiz', () => {
  const l = Object.fromEntries(metinleriOku({ ...BELGELER, ...SOZLESMELER }, PAY_ORANLARI).map((m) => [m.belge, m.celiskiler.length]));
  // Avukat onaylı yeni metinler gelince bu satır 0'lara döner.
  assert.deepEqual(l, { aydinlatma: 0, acik_riza: 0, sporcu: 4, kulup: 4, temsilci: 4, federasyon: 1, sponsor: 4 });
});

const ek = { metinler: [{ belge: 'sporcu', surum: 's2', celiskiler: [] }, { belge: 'kulup', surum: 'k', celiskiler: ['x'] }], sorular: [{ id: 'q' }] }, G = '2026-12-15';
const k = (v, l = []) => kayitOlustur({ tarih: '2026-12-10', not: 'silme istedi', kim: 'Av. Deneme', ...v }, l, ek, G);
test('kayıt denetimi', () => {
  const b = { id: 'b', ...k({ tur: 'basvuru', konu: 'silme' }) }, s = { id: 's', ...k({ tur: 'sonuc', hedef: 'b' }, [b]) };
  assert.deepEqual([basvurular([b], G)[0].sonGun, basvurular([b, s], G)[0].gecikti], ['2027-01-09', false]);
  assert.equal(k({ tur: 'metinOnayi', belge: 'sporcu' }).surum, 's2');
  for (const [v, l, h] of [
    [{ tur: 'basvuru', konu: 'x' }, [], /konu/], [{ tur: 'basvuru', konu: 'silme', tarih: '2026-12-16' }, [], /Tarih/], [{ tur: 'basvuru', konu: 'silme', not: '' }, [], /not/],
    [{ tur: 'basvuru', konu: 'silme', not: 'ali@x.com yazdı' }, [], /yazma/], [{ tur: 'sonuc', hedef: 'yok' }, [b], /bulunamadı/], [{ tur: 'sonuc', hedef: 'b' }, [b, s], /zaten/],
    [{ tur: 'sonuc', hedef: 'b', tarih: '2026-12-09' }, [b], /önce/], [{ tur: 'metinOnayi', belge: 'kulup' }, [], /çelişiyor/], [{ tur: 'metinOnayi', belge: 'sporcu', kim: '' }, [], /Avukat/],
    [{ tur: 'cevap', soru: 'z' }, [], /Soru/], [{ tur: 'iptal', hedef: 'b' }, [b, s], /Önce/], [{ tur: 'z' }, [], /Bilinmeyen/]]) assert.throws(() => k(v, l), h, JSON.stringify(v));
});
test('avukat dosyası cevaplanan soruyu içermez', () => {
  const g = { sorular: [{ id: 'q', kime: 'avukat', soru: 'Bir?', once: true }, { id: 'w', kime: 'avukat', soru: 'İki?' }, { id: 'm', kime: 'musavir', soru: 'Üç?' }], metinler: [{ baslik: 'T', celiskiler: ['pay farkı'] }], kayitlar: [{ id: '1', tur: 'cevap', soru: 'q', tarih: G }] };
  const a = soruDosyasi('avukat', g), m = soruDosyasi('musavir', g);
  assert.ok(a.includes('1. İki?') && a.includes('- pay farkı') && !a.includes('Bir?') && !a.includes('Üç?')); assert.ok(m.includes('Üç?') && !m.includes('pay farkı'));
});
test('kişisel veri ayıklama', () => {
  for (const m of ['a@b.co', '0532 111 22 33', '12345678901', 'TR12 0001 0002 0003']) assert.ok(kisiselVeriVar(m), m);
  for (const m of ['6698 m.13', '28.12.2026 günü', '%75 ve %10']) assert.ok(!kisiselVeriVar(m), m);
});
test('iş günü ve son cevap', () => {
  assert.equal(isGunuEkle('2026-12-10', 5), '2026-12-17'); assert.equal(isGunuEkle('2026-12-11', 1), '2026-12-14');
  const y = (id, tarih, sira) => ({ id, tur: 'cevap', soru: 'q', tarih, sira });
  assert.equal(cevabi([y('1', '2026-12-02', 1), y('2', '2026-12-02', 2), y('0', '2026-12-01', 3)], 'q').id, '2');
});
