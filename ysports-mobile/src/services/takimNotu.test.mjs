// node src/services/takimNotu.test.mjs [yaz]   → "yaz" verilirse yanlış notları basar
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { takimNotuAyikla } from './takimNotu.js';
import { takimSayfalari } from './testTablosu.js';
const oku = (f) => JSON.parse(readFileSync(new URL('../../scripts/gemma/' + f, import.meta.url), 'utf8'));
const yaz = (l) => l.filter((k) => k[1] !== 'tepki').map(([s, t, d]) => `${s ?? '?'}/${t}/${d}`).sort().join(' ');
let dogru = 0, n = 0;
for (const { liste, notlar } of [...Object.values(oku('notlar.json')), oku('takim_sinav.json')]) for (const x of notlar) {
  const [not, bek] = x.slice(-2), bul = takimNotuAyikla(not, liste.map((ad) => ({ ad }))).map((k) => [k.sporcu?.ad, k.test, k.deger]);
  n++; if (yaz(bul) === yaz(bek)) dogru++; else if (process.argv[2]) console.log('X', not, '| bulunan:', yaz(bul) || 'yok');
  // En kötü hata: sonucu YANLIŞ kişiye yazmak. Kesin değilse boş kalmalı.
  for (const [s, t, d] of bul) if (s) assert(bek.some((b) => b[0] === s && b[1] === t && b[2] === d), `yanlış kişi: ${not} → ${s} ${t} ${d}`);
}
assert(dogru >= 229, `${dogru}/${n}`);

const l = ['Efe Aslan', 'Zehra Koçak', 'Emir Şimşek', 'Emir Çetin'].map((ad) => ({ ad }));
const o = (s) => takimNotuAyikla(s, l).map((k) => `${k.sporcu?.ad ?? '?'}:${k.test}:${k.deger}${k.taraf === undefined ? '' : ':' + k.taraf}`).join(' ');
for (const [a, b] of [
  ['Efe tek bacak dikey sağ 22 sol 20', 'Efe Aslan:tek_bacak_dikey:22:sag Efe Aslan:tek_bacak_dikey:20:sol'],
  ['Efe tek bacak dikey 22', 'Efe Aslan:tek_bacak_dikey:22:null'],
  ['Efe dikey 48 Tolga 51', 'Efe Aslan:cmj:48 ?:cmj:51'],
  ['Zehra gelmedi, Tolga dikey 51', '?:cmj:51'],
  ['Efe dikey 48, tek ayak 180', 'Efe Aslan:cmj:48'],
  ['', ''], ['Efe 41', ''],
]) assert.equal(o(a), b, a);
// Birim kelimesiyle başlayan adlar sonucu kesmesin; satır, sıra numarası, eşittir ve iki nokta bozmasın.
const l2 = ['Kerem Ak', 'Yasin Er', 'Güneş Su', 'Maciteli Oz'].map((ad) => ({ ad }));
for (const [a, b] of [
  ['dikey Yasin 41,5 Kerem 44,5 Güneş 36', 'Yasin Er:41.5 Kerem Ak:44.5 Güneş Su:36'],
  ['dikey\nKerem 44,5\nYasin 41', 'Kerem Ak:44.5 Yasin Er:41'],
  ['1) Kerem 44 2) Yasin 41 dikey', 'Kerem Ak:44 Yasin Er:41'],
  ['dikey\n1. Kerem:44\n2- Yasin=41', 'Kerem Ak:44 Yasin Er:41'],
  ['Kerem 3 kere denedi, dikey 44', 'Kerem Ak:44'],
  ['Yasin 14 yaşında, dikey 41', 'Yasin Er:41'],
  ['dikey Kerem 44, Yasin 41. Yasin iptal', 'Kerem Ak:44'],
]) assert.equal(takimNotuAyikla(a, l2).map((k) => `${k.sporcu?.ad ?? '?'}:${k.deger}`).join(' '), b, a);
// Art arda yazılan kişiler: sayı kadar sonuç varsa sırayla, yoksa kimseye.
const l3 = ['Selin Kara', 'Baran Ok', 'Yusuf Tekin'].map((ad) => ({ ad }));
for (const [a, b] of [
  ['Selin ve Baran dikey 33 ve 41', 'Selin:33 Baran:41'],
  ['Selin, Baran, Yusuf dikey 33, 41, 45', 'Selin:33 Baran:41 Yusuf:45'],
  ['Selin Baran dikey 33 41', 'Selin:33 Baran:41'],
  ['dikey Selin ve Baran 33 41, Yusuf 45', 'Selin:33 Baran:41 Yusuf:45'],
  ['Selin ile Baran dikey 33', '?:33'],
  ['Selin ve Baran dikey 33, 41, 45', '?:33 ?:41 ?:45'],
  ['Selin geldi Baran gelmedi dikey 33', '?:33'],
  ['dikey Selin 33, Baran yoktu, Yusuf 45', 'Selin:33 Yusuf:45'],
]) assert.equal(takimNotuAyikla(a, l3).map((k) => `${k.sporcu?.ad.split(' ')[0] ?? '?'}:${k.deger}`).join(' '), b, a);
assert.deepEqual(takimNotuAyikla('Efe dikey 41', []).map((k) => k.sporcu), [null]);
assert.deepEqual(takimNotuAyikla('Emir dikey 41, Tolga 44', l).map((k) => k.adaylar?.map((x) => x.ad)), [['Emir Şimşek', 'Emir Çetin'], undefined]);
const s = takimSayfalari([{ ad: 'Efe', kayitlar: [{ test: 'cmj', deger: 41, createdAt: 1 }] }, { ad: 'Zehra', kayitlar: [] }]);
assert.equal(s[1].satirlar.length, 1); assert.equal(s[1].satirlar[0][0], 'Efe'); assert.equal(s[1].basliklar.length, s[1].satirlar[0].length); assert.equal(s[1].genislik.length, s[1].basliklar.length);
console.log('takimNotu ok', dogru, '/', n);
