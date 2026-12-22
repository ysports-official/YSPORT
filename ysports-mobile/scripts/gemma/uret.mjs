// YSPORTS kayıt modeli: uygulamadaki testlerden Ollama Modelfile üretir.
// Kullanım (ysports-mobile içinden): node scripts/gemma/uret.mjs && ollama create ysports-kayit -f scripts/gemma/Modelfile
import { writeFileSync } from 'node:fs';
import * as m from '../../src/data/sahaTestleri.js';

const TESTLER = (m.default ?? m).TESTLER;
const yer = new URL('./', import.meta.url);
const testler = Object.entries(TESTLER).map(([id, t]) => `${id} = ${t.ad}${t.birim ? ` (${t.birim})` : ''}`).join('\n');
const system = `Antrenörün notundan yapılmış test ölçümlerini çıkarır, yalnız JSON verirsin.
Testler:
${testler}
Eş anlamlılar: "dikey", "dikey sıçrama" = cmj; "yarım T" = t_yarim; "5-10-5" = pro_ceviklik; "30 metre" = sprint_30.
Kurallar:
- Yalnız notta açıkça sayısal sonucu olan ölçümleri yaz. Sonuç yoksa kayitlar boş liste olsun.
- "30 metre" gibi mesafeler sonuç değildir; sonuç süredir.
- sporcu: adı notta yazdığı gibi yaz, soyadı ekleme. Ad yoksa boş bırak.
- Düzeltme varsa yalnız son söyleneni yaz.
- Virgül ondalık ayracıdır. Sayıyı değiştirme, uydurma.
- Forma, yaş, saat, ayakkabı gibi sayılar ölçüm değildir.`;
const ornek = [
  ['Can 20 metre 3,25', [['Can', 'sprint_20', 3.25]]],
  ['Buse tepki 251, Emre 238', [['Buse', 'tepki', 251], ['Emre', 'tepki', 238]]],
  ['squat jump 33', [['', 'squat_jump', 33]]],
  ['Can bugün geç kaldı', []],
  ['Ali Uzun 3,31 Ali Polat 3,40 ikisi 20 metre', [['Ali Uzun', 'sprint_20', 3.31], ['Ali Polat', 'sprint_20', 3.4]]],
  ['emre dikeyde 42,5, yok 43,5', [['emre', 'cmj', 43.5]]],
  ['Buse 10 metrede çok iyiydi', []],
];
const json = (k) => JSON.stringify({ kayitlar: k.map(([sporcu, test, deger]) => ({ sporcu, test, deger })) });
writeFileSync(new URL('Modelfile', yer), `FROM gemma3:4b
PARAMETER temperature 0
PARAMETER num_ctx 4096
SYSTEM """${system}"""
${ornek.map(([n, k]) => `MESSAGE user """${n}"""\nMESSAGE assistant ${json(k)}`).join('\n')}
`);
writeFileSync(new URL('testler.json', yer), JSON.stringify(Object.keys(TESTLER)));
