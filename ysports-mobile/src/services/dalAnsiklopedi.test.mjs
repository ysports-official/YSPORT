/** ANSİKLOPEDİ SINAVI — her konu için sporcu ağzıyla en az 3 soru (dosyadaki söyleyişlerden farklı) ve 1 tuzak. Geçme: doğru en az %90, uydurma 0, süzgeç hatası 0. */
import assert from 'node:assert/strict';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { ANSIKLOPEDI } from '../data/dalAnsiklopedi/index.js';
import { dalCevapla, dalKonu, dalSina } from './dalAjani.js';
import { sade } from './cevapAjani.js';

// Sorular dal başına ayrı dosyada: dalSinavi/<id>.mjs
const SINAV = {}, TUZAK = {}, SABIT = {};
for (const d of Object.keys(ANSIKLOPEDI).filter((x) => !process.env.SADECE || process.env.SADECE.split(',').includes(x))) { const m = await import(`./dalSinavi/${d}.mjs`); SINAV[d] = m.konular; TUZAK[d] = m.tuzaklar; SABIT[d] = m.sabit; }
const tur = (c) => (c.tur === 'cevap' ? c.id : c.tur);
for (const [dal, konular] of Object.entries(SINAV)) {
  let dogru = 0, bilmiyor = 0; const yanlis = [], uydurma = [];
  const d = +dal, ans = ANSIKLOPEDI[d], idler = ans.map(([id]) => id);
  assert.deepEqual(Object.keys(konular).sort(), [...idler].sort(), `${d}: her konunun sınavı olmalı`);
  assert.equal(new Set(idler).size, idler.length);
  const hazir = new Set(ans.flatMap(([, o, es]) => [o, ...es]).map(sade));
  assert.equal(hazir.size, ans.flatMap(([, o, es]) => [o, ...es]).length, `${d}: aynı söyleyiş iki kez yazılmış`);
  for (const [id, o, es, cevap, kaynak, gun] of ans) {
    assert.ok(es.length >= 3 && kaynak && /^20\d\d-\d\d-\d\d$/.test(gun), id);
    const c = dalKonu(d, id), kelime = c.metin.split(/\s+/).length;
    assert.ok(kelime <= 70, `${id}: ${kelime} kelime`);
    if (/\b(1[0-9]|20)\d\d\b/.test(cevap)) assert.ok(kaynak.split(',').filter((x) => x.trim()).length >= 2, `${d} ${id}: yıl geçen cevapta en az 2 kaynak olmalı`);
    assert.doesNotMatch(cevap, /sıklet|\bkilo\b|\bkg\b|garanti|ilaç|takviye|diyet/i, id);
    for (const e of [o, ...es]) assert.equal(dalCevapla(d, e).id, id, `${d} ${e}`);
  }
  for (const s of TUZAK[d] || []) { const c = dalCevapla(d, s); if (idler.includes(c.id)) uydurma.push(`${s} → ${c.id}`); }
  for (const [id, l] of Object.entries(konular)) {
    const tuzak = l.at(-1), sorular = l.slice(0, -1);
    assert.ok(sorular.length >= 3, id);
    for (const s of sorular) {
      const c = dalCevapla(d, s);
      // Eski kural cevap verdiyse doğru konu altında önerilmeli; seçenekte doğru konu ilk üçte olmalı.
      if (c.id === id || c.ilgili?.some((x) => x.id === id) || (c.tur === 'secenek' && c.secenek.some((x) => x.id === id))) dogru++;
      else if (c.tur === 'bilmiyor') { bilmiyor++; if (process.env.DOKUM) console.log('?', s, c.secenek.map((x) => x.id).join()); } else yanlis.push(`${s} → ${tur(c)}, beklenen ${id}`);
      if (process.env.DOKUM && c.id !== id) console.log('~', s, tur(c), [...(c.ilgili || []), ...(c.secenek || [])].slice(0, 4).map((x) => x.id).join());
    }
    const c = dalCevapla(d, tuzak);
    if (idler.includes(c.id)) uydurma.push(`${tuzak} → ${c.id}`);
  }
  const toplam = dogru + bilmiyor + yanlis.length;
  console.log(`ansiklopedi sınavı ${d}: ${toplam} soru, ${dogru} doğru, ${bilmiyor} bilmiyorum, ${yanlis.length} yanlış; tuzakta ${uydurma.length} uydurma`);
  if (yanlis.length || uydurma.length) console.log([...yanlis, ...uydurma].join('\n'));
  assert.deepEqual(uydurma, []);
  assert.ok(dogru / toplam >= 0.9, `${d} doğru oranı ${Math.round((100 * dogru) / toplam)}%`);
}
for (const [d, l] of Object.entries(SABIT)) for (const [s, bek] of l) assert.equal(tur(dalCevapla(+d, s)), bek, `${d} ${s}`);
// Bilmediğinde en çok 3 yakın konu gösterir; ansiklopedisi olmayan dal eskisi gibidir.
const b = dalCevapla(70, 'samart hangi arabaya biniyor');
assert.ok(b.tur === 'bilmiyor' && b.secenek.length <= 3 && b.secenek[0].id === 'an_samart');
// Bir konu açıkça öndeyse cevabı açmaz, "Bunu mu sordun?" der; ilgisiz soruda öneri öne çıkmaz.
assert.ok(b.oneri === undefined || b.secenek[0].id === b.oneri);
const n = dalCevapla(69, 'annem bu spor kızlara uygun değil diyor'), y = dalCevapla(19, 'mısır patlatmak');
assert.ok(n.tur === 'bilmiyor' && n.oneri === 'mp_kizlar' && n.secenek[0].id === 'mp_kizlar' && /Bunu mu sordun/.test(n.metin), JSON.stringify(n));
assert.ok(y.tur === 'bilmiyor' && !y.oneri);
// Öğretilmemiş sözle sorulan soru: başka dallardaki ve eş anlamlı sözlerden doğru konu önerilir; cevap yine açılmaz.
for (const [d, soru, id] of [[7, 'su yutuyorum kafamı çevirince', 'yz_nefes'], [51, 'çok hızlı başlayıp yoruluyorum', 'yu_taktik']]) { const r = dalCevapla(d, soru); assert.ok(!r.id && r.secenek.slice(0, 3).some((x) => x.id === id), soru); }
for (const s of SPORTS_CATALOG) {
  if (ANSIKLOPEDI[s.id]) { assert.deepEqual(dalSina(s.id), []); continue; }
  const c = dalCevapla(s.id, 'Buakaw kimdir?');
  assert.ok(c.tur === 'bilmiyor' && c.secenek.length > 3, s.name);
}
