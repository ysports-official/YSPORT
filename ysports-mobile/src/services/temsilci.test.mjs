import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { KENDI_KURALLARI, KURALLAR, VAKALAR, denetimSayilari } from './temsilciDenetimi.js';
import { KURALLAR as DK, VAKALAR as DV, destekListesi, mesaj } from './temsilciDestek.js';

test('her kuralın vakası var', () => {
  for (const [k, v] of [[{ ...KURALLAR, ...KENDI_KURALLARI }, VAKALAR], [DK, DV]]) { const g = new Set(v.flatMap((x) => x.beklenen)); assert.deepEqual(Object.keys(k).filter((x) => !g.has(x)), []); }
});
test('yöneticiye yalnız veritabanı kuralının kabul ettiği kodlar gider', () => {
  const kural = readFileSync(new URL('../../../firestore.rules', import.meta.url), 'utf8').match(/get\('denetim', \{\}\)\.keys\(\)\.hasOnly\(\[(.*?)\]/)[1];
  assert.deepEqual(Object.keys(KURALLAR).sort(), kural.match(/[A-Z_]+/g).sort());
  assert.deepEqual(denetimSayilari([{ kod: 'HIZLI_RET', yerler: ['x'] }, { kod: 'KART_EKSIK', yerler: ['x', 'y'] }]), { KART_EKSIK: 2 });
});
test('hitap: fazla boşluk ve boş ad cümleyi bozmaz', () => {
  assert.match(mesaj({ ad: '  Ayşe Nur ', il: 'Ordu' }, null, 'yolunda'), /^Merhaba Ayşe,/); assert.match(mesaj({ ad: '', il: 'Ordu' }, null, 'yolunda'), /^Merhaba, /);
});
test('emir, ceza, sıralama ve para sözü yok', () => {
  for (const hal of ['zorlaniyor', 'sessiz', 'hata', 'yeni', 'eksik', 'basarili', 'yolunda']) for (const n of [0, 1]) assert.doesNotMatch(mesaj({ ad: 'Can', il: 'Ordu' }, { denetim: { OLCUMSUZ_ONAY: 1, KART_EKSIK: 1 } }, hal, n), /ceza|zorundasın|sıralama|%|\bTL\b|kovul/i, hal);
});
test('ileri tarihli kayıt ilgilenmeyi durdurmaz', () => {
  const simdi = new Date(2026, 11, 15, 12).getTime();
  assert.equal(destekListesi([{ id: 't', ad: 'Can', il: 'Ordu', onayli: true, onayMs: 0 }], [], [{ id: 't', gecmis: [{ tur: 'moral', gun: '2027-12-01' }] }], simdi)[0].bugun, true);
});
