import assert from 'node:assert/strict';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';
import { DAL_BILGISI } from '../data/dalBilgisi.js';
import { DAL_SINAVI, KONULAR, dalCevapla, dalSinavlari } from './dalAjani.js';
const l = dalSinavlari(), kotu = l.filter((x) => x.yanlis.length);
assert.equal(l.length, SPORTS_CATALOG.length);
if (kotu.length) console.log('KALDI', kotu.length, [...new Set(kotu.flatMap((x) => x.yanlis))].slice(0, 40).join('\n'), kotu.slice(0, 5).map((x) => x.ad));
assert.deepEqual(kotu, []);
for (const id of Object.keys(DAL_BILGISI)) assert(SPORTS_CATALOG.some((s) => String(s.id) === id), id);
assert.match(dalCevapla(28, 'yaş grupları').metin, /bulamadım/);             // belgesi olmayan dal uydurmaz
assert.equal(dalCevapla(6, 'serbest güreşte yaş grupları').dal, 40);
assert.equal(dalCevapla(40, 'güreşte yaş grupları').id, 'yas');              // kendi ailesi
assert.equal(dalCevapla(64, 'yüzme tekniğimi nasıl çekerim').id, 'kamera');  // triatlonun içinde yüzme var
console.log(`${l.length} dal × ${DAL_SINAVI.length + KONULAR.length * 4 + 1} soru ve denetim geçti; belgeli ${l.filter((x) => x.belge).length} dal`);
