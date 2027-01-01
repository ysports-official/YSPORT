// Dalın temeli: alan ve oyun sorusuna her dalda doğru konu; metinler kısa ve kurallı.
import assert from 'node:assert';
import { TEMEL, temelBilgi } from '../data/dalTemel.js';
import { ANSIKLOPEDI } from '../data/dalAnsiklopedi/index.js';
import { DAL_EK } from '../data/dalEkBilgi.js';
import { dalCevapla } from './dalAjani.js';

const SORU = { tml_alan: ['saha kaç metre', 'alanın ölçüleri ne', 'alan ne kadar büyük'], tml_oyun: ['kaç kişiyle yapılır', 'maç ne kadar sürer', 'nasıl kazanılır', 'bir takımda kaç kişi var'] };
const TUZAK = ['masa fiyatı kaç lira', 'evimiz kaç metre', 'sınıfımda kaç kişi var', 'otobüs kaç dakika sürer', 'piyango nasıl kazanılır', 'otoparkın ölçüleri ne', 'evin alanı kaç metre', 'para nasıl kazanılır', 'ders kaç dakika'];
const kendi = {}, yanlis = {};
let top = 0, tam = 0;
for (const d of Object.keys(TEMEL).map(Number)) {
  for (const [id, , , cevap] of temelBilgi(d)) {
    assert.ok(cevap.split(/\s+/).length <= 66 && !/\b(sıklet|kilo|kg|garanti|ilaç)\b/i.test(cevap), `${d} ${id}`);
    for (const q of SORU[id]) {
      const c = dalCevapla(d, q); top++;
      if (c.id === id) { tam++; continue; }
      const o = [...ANSIKLOPEDI[d], ...(DAL_EK[d] || [])].some(([k]) => k === c.id);
      ((o ? kendi : yanlis)[`${q} → ${c.id || c.tur}`] ??= []).push(d);
    }
  }
}
if (process.env.LISTE) console.log('KENDİ', kendi, 'YANLIŞ', yanlis);
const uydurma = Object.keys(TEMEL).flatMap((d) => TUZAK.filter((q) => dalCevapla(+d, q).id?.startsWith('tml_')).map((q) => `${d} ${q}`));
console.log(`dalın temeli: ${Object.keys(TEMEL).length} dal, ${top} soru, ${tam} temel cevap, ${Object.values(kendi).flat().length} dalın kendi cevabı, ${Object.values(yanlis).flat().length} yanlış; tuzakta ${uydurma.length} uydurma`);
assert.deepStrictEqual(uydurma, []);
assert.ok(Object.values(yanlis).flat().length <= top * 0.03, 'yanlış oranı %3 üstünde');
