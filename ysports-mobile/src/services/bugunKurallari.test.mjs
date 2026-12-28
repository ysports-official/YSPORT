// node src/services/bugunKurallari.test.mjs
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { bugunIsleri, adayBekliyor, GUNLER } from './bugunKurallari.js';

const id = (x) => bugunIsleri(x).map((i) => i.id);
const B = [{ anahtar: 'kvkk', baslik: 'KVKK', surum: '2' }];
const tamKulup = { onayli: true, kulupAdi: 'A', sehir: 'Samsun' };

assert.deepEqual(id({ role: 'sporcu' }), [], 'kurum olmayan rolde bos');
assert.deepEqual(id({ role: 'kulup', kurum: tamKulup }), []);
assert.deepEqual(id({ role: 'kulup', kurum: {} }), ['onay', 'bilgi']);
assert.deepEqual(id({ role: 'kulup', kurum: { ...tamKulup, onayli: 'evet' } }), ['onay'], 'yalniz true onaydir');
assert.deepEqual(id({ role: 'kulup', kurum: tamKulup, antrenman: '18:00', belgeler: B }), ['imza', 'antrenman'], 'uyari once');
assert.deepEqual(id({ role: 'kulup', kurum: tamKulup, belgeler: B, user: { imzalar: { kvkk: { surum: '1' } } } }), ['imza'], 'eski surum');
assert.deepEqual(id({ role: 'kulup', kurum: tamKulup, belgeler: B, user: { imzalar: { kvkk: { surum: '2', kod: 'A' } } } }), []);
assert.deepEqual(id({ role: 'kulup', kurum: tamKulup, belgeler: B, user: { imzalar: { kvkk: { surum: '2' } } } }), ['imza'], 'kodsuz eski imza yenilenir');
assert.deepEqual(id({ role: 'temsilci', kurum: { onayli: true, il: 'Ordu' }, bekleyen: 2, puansiz: 3 }), ['bekleyen', 'puansiz']);
assert.deepEqual(id({ role: 'temsilci', kurum: { onayli: true, il: 'Ordu' }, yeniHafta: true }), ['koc']);
assert.deepEqual(id({ role: 'temsilci', kurum: { onayli: true, il: 'Ordu' }, bekleyen: null, puansiz: 0 }), []);
assert.equal(bugunIsleri({ role: 'federasyon', kurum: { onayli: true, fedAdi: 'F', sporDali: 'Güreş' }, bekleyen: 1 })[0].hedef.params.filtre, 'bekliyor');
assert.ok(adayBekliyor({}) && adayBekliyor({ durum: 'bekliyor' }) && !adayBekliyor({ durum: 'onaylandi' }));

// Takvim belgeleri gun adiyla kayitli; panelle ayni yazilmali. Hedef ekranlar kayitli olmali.
const oku = (p) => readFileSync(new URL(p, import.meta.url), 'utf8');
const panel = oku('../screens/main/KulupPanelScreen.js').match(/const DAYS = \[(.*?)\]/)[1];
for (const g of GUNLER) assert.ok(panel.includes(`'${g}'`), g);
const nav = oku('../screens/MainScreen.js');
const home = nav.slice(nav.indexOf('function HomeStack'), nav.indexOf('// ─── BanaOzelStack'));
for (const e of ['KulupPanel', 'FederasyonPanel', 'IlTemsilcisiPanel', 'SporcuListesi']) assert.ok(home.includes(`name="${e}"`), e);
console.log('bugunKurallari OK');
