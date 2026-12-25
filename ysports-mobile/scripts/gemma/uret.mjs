// YSPORTS kayıt modeli: uygulamadaki testlerden Ollama Modelfile üretir.
// Kullanım (ysports-mobile içinden): node scripts/gemma/uret.mjs && ollama create ysports-kayit -f scripts/gemma/Modelfile
import { writeFileSync } from 'node:fs';
import * as m from '../../src/data/sahaTestleri.js';
import { testleriIsaretle } from '../../src/services/hizliKayit.js';

const TESTLER = (m.default ?? m).TESTLER;
const yer = new URL('./', import.meta.url);
const testler = Object.entries(TESTLER).map(([id, t]) => `${id} = ${t.ad}${t.birim ? ` (${t.birim})` : ''}`).join('\n');
const system = `Antrenörün notundan yapılmış test ölçümlerini çıkarır, yalnız JSON verirsin.
Testler:
${testler}
Notta test adının yerinde bu kod yazar: "Can sprint_30 4,25".
Kurallar:
- Yalnız notta açıkça sayısal sonucu olan ölçümleri yaz. Sonuç yoksa kayitlar boş liste olsun.
- sporcu: adı notta yazdığı gibi yaz, soyadı ekleme. Ad yoksa boş bırak.
- Notta kaç sonuç varsa hepsini yaz: her kişinin her testi ayrı kayıttır, hiçbirini atlama.
- Her sonuç, kendinden önce en son adı geçen teste ve kişiye aittir.
- Düzeltme varsa yalnız son söyleneni yaz. Sonuç başkasınınsa yalnız doğru kişiye yaz.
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
  ['Can servis 137 smaç 92. Buse servis 112 smaç 77.', [['Can', 'servis_hizi', 137], ['Can', 'smac_hizi', 92], ['Buse', 'servis_hizi', 112], ['Buse', 'smac_hizi', 77]]],
  ['blok Can 279 Buse 251 Emre 285, dikey Can 45 Buse 32 Emre 48', [['Can', 'blok_erisim', 279], ['Buse', 'blok_erisim', 251], ['Emre', 'blok_erisim', 285], ['Can', 'cmj', 45], ['Buse', 'cmj', 32], ['Emre', 'cmj', 48]]],
  ['Can 20 metre 3,27, yok o Emre', [['Emre', 'sprint_20', 3.27]]],
  ["Buse hücum 266 dedim ama Can'ın sonucuymuş", [['Can', 'hucum_erisim', 266]]],
  ['can squat jumpta 31 emre 29,5', [['can', 'squat_jump', 31], ['emre', 'squat_jump', 29.5]]],
];
const json = (k) => JSON.stringify({ kayitlar: k.map(([sporcu, test, deger]) => ({ sporcu, test, deger })) });
writeFileSync(new URL('Modelfile', yer), `FROM gemma3:4b
PARAMETER temperature 0
PARAMETER num_ctx 4096
SYSTEM """${system}"""
${ornek.map(([n, k]) => `MESSAGE user """${testleriIsaretle(n).not}"""\nMESSAGE assistant ${json(k)}`).join('\n')}
`);
writeFileSync(new URL('testler.json', yer), JSON.stringify(Object.keys(TESTLER)));
