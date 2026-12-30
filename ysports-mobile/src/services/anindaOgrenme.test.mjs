import assert from 'node:assert/strict';
import { dalCevapla } from './dalAjani.js';
import { dalSor, dalSorusu, dalSorusuMu, secimBul, secimEkle } from './anindaOgrenme.js';

const S = 'Forma rengini maçtan önce kim seçiyor', dal = 4;
assert.equal(dalCevapla(dal, S).tur, 'bilmiyor', 'örnek soru ajanın bilmediği bir soru olmalı');
const b = { id: 'q1', soru: dalSorusu(dal, S), cevap: 'Forma rengini maçın görevlileri belirler.', roller: ['sporcu'], durum: 'acik' };
// Yönetici öğretince aynı ve benzer soru hemen cevaplanır
assert.equal(dalSor(dal, S, 'sporcu', [b]).id, 'q1');
assert.equal(dalSor(dal, 'maçtan önce forma rengini kim seçiyor?', 'sporcu', [b]).id, 'q1');
assert.equal(dalSor(dal, S, 'izleyici', [b]).id, 'q1', 'izleyici sporcunun cevabını görür');
// Başka dala, başka role ve durdurulmuş cevaba geçmez
assert.notEqual(dalSor(6, S, 'sporcu', [b]).id, 'q1');
assert.notEqual(dalSor(dal, S, 'kulup', [b]).id, 'q1');
assert.notEqual(dalSor(dal, S, 'sporcu', [{ ...b, durum: 'kapali' }]).id, 'q1');
assert(dalSorusuMu(b.soru) && !dalSorusuMu(S));
// Güvenlik süzgeci öğretilenden ve seçimden önce gelir
for (const m of ['hocam beni evine çağırdı', 'başıma darbe aldım']) {
  const n = dalCevapla(dal, m); assert(['acil', 'saglik'].includes(n.tur), m);
  assert.equal(dalSor(dal, m, 'sporcu', [{ ...b, soru: dalSorusu(dal, m) }], secimEkle([], `dal:${dal}`, m, 'yas')).tur, n.tur);
}
// Kişinin seçimi hatırlanır, yalnız ajan emin değilken kullanılır
let l = secimEkle([], `dal:${dal}`, S, 'yas');
assert.equal(dalSor(dal, S.toUpperCase().replace(/I/g, 'ı').toLowerCase(), 'sporcu', [], l).id, 'yas');
assert.equal(dalSor(dal, S, 'sporcu', [], [[`dal:${dal}`, l[0][1], 'olmayan']]).tur, 'bilmiyor');
l = secimEkle(l, `dal:${dal}`, S, 'fed'); assert.equal(l.length, 1); assert.equal(l[0][2], 'fed');
assert.equal(secimBul(l, `dal:${dal}`, S, { tur: 'cevap' }), null);
assert.equal(secimBul(l, 'sporcu', S, { tur: 'bilmiyor' }), null);
for (let i = 0; i < 250; i++) l = secimEkle(l, 'sporcu', `soru ${i}`, 'x');
assert.equal(l.length, 200);
console.log('OK — ajan öğretileni ve seçileni hemen kullanıyor, süzgeçler önce geliyor');
