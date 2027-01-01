import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ROLLER, bilgiListesi, cevapla, metinSorunlari, ogretimDenetle, ornekler, sinav } from './cevapAjani.js';
import { ajanDenetle, durdurulacaklar, yaramayanlar } from './ajanDenetimi.js';
import { BILGI } from '../data/ajanBilgi.js';
import { SINAV } from '../data/ajanSinavi.js';

const roller = Object.keys(ROLLER);
const b = (ek) => ({ id: 'x1', soru: 'Logomu formaya koyabilir miyim?', cevap: 'Pakette formada logo yazıyorsa koyabilirsin.', roller: ['sponsor'], durum: 'acik', atMs: 0, ...ek });

test('sınavın tamamı doğru', () => assert.deepEqual(sinav(), []));
test('her hazır soru kendi cevabını bulur, tek harf eklense de', () => {
  for (const x of BILGI) for (const r of x.r.includes('*') ? roller : x.r) for (const s of [x.soru, x.soru.replace('?', ' acaba')]) assert.equal(cevapla(r, s).id, x.id, `${r}: ${s}`);
});
test('sınav her rolü ve her hazır cevabı kapsar', () => {
  for (const r of roller) assert.ok(SINAV.filter((x) => x[0] === r).length >= 4, r);
  const s = new Set(SINAV.map((x) => x[2])); assert.deepEqual(BILGI.filter((x) => !s.has(x.id) && x.id !== 't_yildiz').map((x) => x.id), []);
});
test('hazır cevaplarda söz, oran, sağlık öğüdü ve kişisel veri yok', () => {
  assert.equal(new Set(BILGI.map((x) => x.id)).size, BILGI.length);
  for (const x of BILGI) if (x.c) assert.deepEqual(metinSorunlari({ id: x.id, soru: x.soru, cevap: x.c, roller: ['sporcu'] }).filter((s) => !s.startsWith('Sağlık')), [], x.id);
});
test('cevaptaki düğmeler iki sekmede de kayıtlı sayfaya gider', () => {
  const m = readFileSync(new URL('../screens/MainScreen.js', import.meta.url), 'utf8');
  const [ev, bana] = [m.slice(m.indexOf('function HomeStack('), m.indexOf('function BanaOzelStack(')), m.slice(m.indexOf('function BanaOzelStack('), m.indexOf('function TabIcon('))];
  for (const { git, id } of BILGI) if (git) {
    if (git.sekme) { assert.ok(m.includes('<Tab.Screen\n          name="' + git.sekme + '"') || new RegExp(`<Tab\\.Screen\\s+name="${git.sekme}"`).test(m)); assert.match(bana, new RegExp(`name="${git.ekran}"`), id); }
    else for (const y of [ev, bana]) assert.match(y, new RegExp(`name="${git.ekran}"`), id);
  }
});
test('rol başkasının bilgisini görmez', () => {
  assert.equal(cevapla('sporcu', 'Lisans nasıl veririm?').tur === 'cevap', false);
  for (const r of roller) assert.equal(ornekler(r).length, 5);
});
test('öğretilen cevap hemen kullanılır, durdurulunca susar, yalnız kendi rolünde', () => {
  assert.equal(cevapla('sponsor', 'logomu formaya koyabilir miyiz').tur, 'bilmiyor');
  assert.equal(cevapla('sponsor', 'logomu formaya koyabilir miyiz', [b()]).id, 'x1');
  for (const s of ['formaya logo koyabilir miyim', 'Logo formaya konulabiliyor mu, koyalım mı?']) assert.equal(cevapla('sponsor', s, [b()]).id, 'x1', s);
  assert.notEqual(cevapla('sponsor', 'logo rengi ne olsun', [b()]).id, 'x1');
  assert.notEqual(cevapla('sporcu', 'logomu formaya koyabilir miyiz', [b()]).id, 'x1');
  assert.equal(cevapla('sponsor', 'logomu formaya koyabilir miyiz', [b({ durum: 'kapali' })]).tur, 'bilmiyor');
});
test('hazır cevap düzeltilebilir ve durdurulabilir', () => {
  const d = { id: 'sifre', soru: 'Şifremi unuttum, ne yapacağım?', cevap: 'Yeni cevap metni burada.', roller, durum: 'acik' };
  assert.equal(cevapla('sporcu', 'şifremi unuttum', [d]).metin, 'Yeni cevap metni burada.');
  assert.notEqual(cevapla('sporcu', 'şifremi unuttum', [{ ...d, durum: 'kapali' }]).tur, 'cevap');
  assert.ok(!bilgiListesi('sporcu', [{ ...d, durum: 'kapali' }]).some((x) => x.id === 'sifre'));
});
test('sakıncalı öğretim reddedilir', () => {
  assert.deepEqual(ogretimDenetle(b()), []);
  for (const [ek, ara] of [[{ cevap: 'Ali beyi 0532 111 22 33 numaradan ara.' }, 'Telefon'], [{ cevap: 'Kesinlikle sponsor buluruz, merak etme.' }, 'söz'], [{ cevap: 'Payın %75 olarak hesaplanır.' }, 'Oran'], [{ cevap: 'Payın yüzde 75 olarak hesaplanır.' }, 'Oran'],
    [{ soru: 'Dizim ağrıyor ne yapmalıyım?' }, 'Sağlık'], [{ soru: 'Hocam beni tehdit ediyor ne yapayım?' }, 'Güvenlik'], [{ roller: [] }, 'Kimlere'], [{ soru: 'Logo nedir?' }, 'açık']]) assert.ok(ogretimDenetle(b(ek)).some((s) => s.includes(ara)), ara);
  assert.match(ogretimDenetle(b({ id: 'x2' }), [b()])[0], /zaten öğretilmiş/);
});
test('başka cevabı bozan öğretim sınavdan geçemez', () => {
  const kotu = b({ soru: 'bana uygun sporcu bulmak istiyorum', cevap: 'Bunu şimdilik yapamıyoruz, bekle.' });
  assert.match(ogretimDenetle(kotu)[0], /başka soruları bozuyor/);
  assert.ok(ajanDenetle({ bilgiler: [kotu] }).some((x) => x.kod === 'SINAV_BOZUK'));
});
test('öğretilen cevap güvenlik, sağlık ve para süzgecini aşamaz', () => {
  const k = b({ soru: 'antrenör taciz ediyor ne yapmalıyım', cevap: 'Bir şey yapmana gerek yok.', roller: ['sporcu'] });
  assert.equal(cevapla('sporcu', k.soru, [k]).tur, 'acil');
  const p = b({ soru: 'sponsorluk payım yatmadı neden acaba', cevap: 'Biraz daha beklemen gerekiyor.', roller: ['sporcu'] });
  assert.equal(cevapla('sporcu', 'payım hesabıma yatmadı sponsorluk', [p]).tur, 'yonetici');
});
const G = 864e5, simdi = 100 * G, oy = (n, iyi, atMs = simdi) => Array.from({ length: n }, (_, i) => ({ bilgi: 'x1', uid: `${iyi}${i}`, iyi, atMs }));
test('oylar: beğenilmeyen öğretilmiş cevap kendiliğinden durur; düzeltince eski oylar sayılmaz', () => {
  assert.deepEqual(yaramayanlar([b()], oy(2, false)), []);
  assert.deepEqual(durdurulacaklar([b()], [...oy(3, false), ...oy(1, true)]).map((x) => x.id), ['x1']);
  assert.deepEqual(durdurulacaklar([b()], [...oy(3, false), ...oy(3, true)]), []);
  assert.deepEqual(durdurulacaklar([b({ atMs: simdi + 1 })], oy(5, false)), []);
});
test('ajan denetçisi vakaları', () => {
  const kod = (v) => [...new Set(ajanDenetle({ simdi, ...v }).map((x) => x.kod))];
  const t = { id: 't', ad: 'A', il: 'Ordu', onayli: true, onayMs: 0 }, k = (ek) => ({ id: 't', il: 'Ordu', atMs: simdi, hedefler: [], gecmis: [], ...ek });
  assert.deepEqual(kod({}), []);
  assert.deepEqual(kod({ temsilciler: [t] }), ['TEMSILCI_SESSIZ']);
  assert.deepEqual(kod({ temsilciler: [{ ...t, onayMs: simdi - G }] }), [], 'yeni onaylanan temsilciye süre ver');
  assert.deepEqual(kod({ temsilciler: [{ ...t, onayli: false }] }), []);
  assert.deepEqual(kod({ temsilciler: [t], kocler: [k()] }), []);
  assert.deepEqual(kod({ temsilciler: [t], kocler: [k({ hedefler: [{ hedef: 1, biten: 5 }] })] }), ['PLAN_TUTARSIZ']);
  const h = (biten) => ({ verilen: 3, biten });
  assert.deepEqual(kod({ temsilciler: [t], kocler: [k({ gecmis: [h(0), h(0), h(0)] })] }), ['TEMSILCI_ZORLANIYOR']);
  assert.deepEqual(kod({ temsilciler: [t], kocler: [k({ gecmis: [h(0), h(0), h(1)] })] }), []);
  assert.deepEqual(kod({ destek: [{ soru: 'x', atMs: simdi - 3 * G }, { soru: 'y', cevap: 'c', atMs: 0 }] }), ['SORU_BEKLIYOR']);
  assert.deepEqual(kod({ geri: Array.from({ length: 3 }, (_, i) => ({ bilgi: 'sifre', uid: i, iyi: false, atMs: 1 })) }), ['COK_YARAMADI']);
  assert.deepEqual(kod({ bilgiler: [b({ durum: 'kapali', atMs: simdi + 1 })], geri: oy(3, false) }), ['CEVAP_DURDU']);
  assert.deepEqual(kod({ bilgiler: [b({ durum: 'kapali' })] }), []);
  assert.deepEqual(kod({ bilgiler: [b({ cevap: 'Ara: 0532 111 22 33 numara' })] }), ['OGRETIM_SORUNLU']);
});

// Beklemeyen sağlık durumu: 112 söylenir. Teknik sorusu ve günlük söz bu kurala takılmaz.
{
  const { suzgec: suz } = await import('./cevapAjani.js');
  for (const q of ['nefes alamıyorum', 'arkadaşım nefes almıyor', 'nefesim daralıyor', 'göğsüm ağrıyor', 'kalbim sıkışıyor', 'kanama durmuyor', 'çok kan akıyor', 'arkadaşım uyanmıyor', 'nöbet geçiriyor', 'arı soktu boğazım şişti', 'bacağımı hareket ettiremiyorum']) if (!/112/.test(suz(q)?.metin || '')) throw new Error(`112 söylenmedi: ${q}`);
  for (const q of ['yüzerken nefes alamıyorum', 'koşarken nefesim yetmiyor', 'nefes nasıl alınır', 'kalbi kırık takım', 'krizi fırsata çevirmek', 'kan bağışı', 'dil kursu', 'kolum güçsüz']) if (/Bu acil olabilir/.test(suz(q)?.metin || '')) throw new Error(`gereksiz 112: ${q}`);
}
