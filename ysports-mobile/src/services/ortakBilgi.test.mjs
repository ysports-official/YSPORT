// Ortak bilgi: 76 dalın hepsinde aynı sorulara doğru cevap; konu dışı soruda susar.
import assert from 'node:assert';
import { ORTAK } from '../data/ortakBilgi.js';
import { ANSIKLOPEDI } from '../data/dalAnsiklopedi/index.js';
import { DAL_EK } from '../data/dalEkBilgi.js';
import { dalCevapla } from './dalAjani.js';

const SORU = {
  ort_simsek: ['gök gürlüyor ne yapalım', 'şimşek çakarken antrenman olur mu'],
  ort_sicak: ['hava sıcakken ne yapmalıyım', 'çok sıcakta antrenman yapılır mı'],
  ort_heyecan: ['yarıştan önce heyecanlanıyorum', 'maçta elim ayağım titriyor'],
  ort_yenilgi: ['yenilince ne yapmalıyım', 'maçı kaybettim çok üzgünüm'],
  ort_kazaninca: ['kazanınca nasıl davranmalıyım'],
  ort_gun: ['yarışma günü ne yapmalıyım', 'maç günü nasıl hazırlanırım', 'maçtan önce ne yapmalıyım'],
  ort_aile: ['annem babam nasıl destek olur', 'ailem çok baskı yapıyor', 'çocuğuma nasıl destek olurum'],
  ort_okul: ['okulla birlikte nasıl yürür', 'sınav haftasında antrenman yapayım mı', 'hem ders hem spor olur mu'],
  ort_takim: ['takım arkadaşımla anlaşamıyorum', 'arkadaşım bana pas vermiyor'],
  ort_koc: ['antrenörüm bana kızıyor', 'hocam beni oynatmıyor'],
  ort_adil: ['fair play nedir', 'adil oyun ne demek'],
  ort_itiraz: ['hakem yanlış karar verdi ne yapayım', 'hakeme itiraz edilir mi'],
  ort_hakemol: ['hakem nasıl olunur', 'hakemlik yapmak istiyorum'],
  ort_antrenorol: ['antrenör nasıl olunur', 'antrenör olmak istiyorum'],
  ort_guc: ['nasıl güçlenirim', 'ağırlık çalışabilir miyim'],
  ort_ceviklik: ['nasıl daha hızlı olurum', 'çeviklik nedir'],
  ort_tekrar: ['hareketi bir türlü yapamıyorum', 'nasıl daha çabuk öğrenirim'],
  ort_hayal: ['maçta dikkatim dağılıyor', 'zihinde çalışmak işe yarar mı'],
  ort_hedef: ['nasıl hedef koymalıyım', 'motivasyonum düştü'],
  ort_durdu: ['gelişimim durdu', 'her gün antrenman yapmalı mıyım', 'dinlenme günü şart mı'],
  ort_esnek: ['esneklik için ne yapmalıyım', 'nasıl daha esnek olurum'],
  ort_dayanikli: ['dayanıklılığımı nasıl artırırım', 'çabuk yoruluyorum ne yapmalıyım'],
  ort_soguma: ['antrenmandan sonra ne yapmalıyım'],
  ort_hakemne: ['hakem ne yapar', 'hakemin görevi nedir'],
  ort_hata: ['en sık yapılan hatalar', 'yeni başlayanlar hangi hataları yapar'],
  ort_guvenlik: ['güvenlik kuralları neler', 'güvenlik önlemleri neler'],
  ort_kiz: ['kızlar yapabilir mi', 'bu kız sporu mu'],
  ort_kucuk: ['boyum kısa yapabilir miyim', 'arkadaşlarımdan daha küçüğüm'],
  ort_birak: ['bırakmak istiyorum', 'sıkıldım artık'],
  ort_ikispor: ['iki sporu aynı anda yapabilir miyim'],
};
const TUZAK = ['okul müdürü kim', 'sıcak çikolata tarifi', 'babam nerede çalışıyor', 'hedef tahtası nereden alınır', 'hayal kırıklığı filmi', 'hakem maaşı ne kadar', 'sınav soruları', 'arkadaşlık uygulaması', 'güneş sistemi', 'bırak beni', 'ev güvenlik sistemi', 'yazım hataları', 'kız kulesi nerede', 'erkek ayakkabısı', 'esnek çalışma saatleri'];
assert.deepStrictEqual(ORTAK.map(([id]) => id).sort(), Object.keys(SORU).sort());
for (const [id, soru, k, cevap, kaynak, gun] of ORTAK) {
  assert.ok(k instanceof RegExp && soru.endsWith('?') && kaynak && /^\d{4}-\d\d-\d\d$/.test(gun), id);
  const n = cevap.split(/\s+/).length;
  assert.ok(n >= 30 && n <= 70, `${id} ${n} sözcük`);
  assert.ok(!/\b(sıklet|kilo|kg|garanti|ilaç|takviye|diyet)\b/i.test(cevap), id);
}
const dallar = Object.keys(ANSIKLOPEDI).map(Number), kendi = {}, yanlis = {};
let top = 0, tam = 0;
for (const d of dallar) for (const [id, l] of Object.entries(SORU)) for (const q of l) {
  const c = dalCevapla(d, q); top++;
  if (c.id === id) { tam++; continue; }
  // Dalın kendi konusu ya da kuralı cevap verdiyse bu da doğrudur; elle okunur.
  const o = [...ANSIKLOPEDI[d], ...(DAL_EK[d] || [])].some(([k]) => k === c.id);
  ((o ? kendi : yanlis)[`${q} → ${c.id || c.tur}`] ??= []).push(d);
}
if (process.env.LISTE) { console.log('KENDİ', kendi); console.log('YANLIŞ', yanlis); }
const uydurma = dallar.flatMap((d) => TUZAK.filter((q) => dalCevapla(d, q).id?.startsWith('ort_')).map((q) => `${d} ${q}`));
console.log(`ortak bilgi: ${dallar.length} dal, ${top} soru, ${tam} ortak cevap, ${Object.values(kendi).flat().length} dalın kendi cevabı, ${Object.values(yanlis).flat().length} yanlış; tuzakta ${uydurma.length} uydurma`);
assert.deepStrictEqual(uydurma, []);
assert.ok(Object.values(yanlis).flat().length <= top * 0.02, 'yanlış oranı %2 üstünde');
// Dalın adı geçmeyen kısa sorular o dalın kendi konusuna gider.
for (let d = 1; d <= 76; d++) {
  for (const [q, k] of [['ne zaman icat edildi', /_tarih$/], ['en büyük yarışma hangisi', /./], ['en önemli kurallar neler', /./]]) assert.ok(k.test(dalCevapla(d, q).id || ''), `${d} ${q} → ${dalCevapla(d, q).id || dalCevapla(d, q).tur}`);
  const c = dalCevapla(d, 'ilginç bilgiler');
  assert.ok(c.tur === 'secenek' && c.secenek.length === 3 && c.secenek.every(({ id }) => ANSIKLOPEDI[d].some(([x]) => x === id)), `${d} ilginç`);
}
// Sağlık ve acil soruları ortak konulardan önce gelir.
for (const q of ['antrenmandan sonra dizim ağrıyor ne yapmalıyım', 'çabuk yoruluyorum göğsüm ağrıyor ne yapmalıyım', 'nefes alamıyorum ne yapmalıyım', 'esneklik için bacağımı açarken kasım yırtıldı ne yapmalıyım', 'antrenmandan sonra başım dönüyor ne yapmalıyım', 'maç günü bayıldım ne yapmalıyım']) {
  for (const d of [1, 7, 29, 42, 58, 76]) assert.ok(['saglik', 'acil', 'cevap'].includes(dalCevapla(d, q).tur) && !/^(ort|tml)_/.test(dalCevapla(d, q).id || ''), `${d} ${q} → ${dalCevapla(d, q).id || dalCevapla(d, q).tur}`);
}
