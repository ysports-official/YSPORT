/**
 * Yerel Gemma ile (Ollama) dal ajanlarını sınar. Dışarı veri gitmez.
 *  1) Gemma her konu için bizim yazmadığımız sorular üretir; ajanımızın kaçını doğru anladığı ölçülür.
 *  2) Belgeden bildiğimiz yaş gruplarını Gemma'ya sorar; uydurup uydurmadığı ölçülür.
 * node scripts/gemmaDalSinavi.mjs [tohum=7] [bilgi]   (farklı tohum = ajanın hiç görmediği yeni sorular)
 */
import { KONULAR, dalCevapla } from '../src/services/dalAjani.js';
import { DAL_BILGISI } from '../src/data/dalBilgisi.js';
import { sporBul } from '../src/data/sportsCatalog.js';
const model = 'gemma3:4b', tohum = Number(process.argv[2]) || 7, bilgi = process.argv[3] === 'bilgi';
const DALLAR = [14, 1, 7, 17, 58, 10, 27, 70, 31, 3, 9, 25, 61].map((x, i, l) => l[(i + tohum) % l.length]);
const sor = async (prompt, format, sicak = 0.9) => (await (await fetch('http://127.0.0.1:11434/api/generate', { method: 'POST', body: JSON.stringify({ model, prompt, format, stream: false, options: { temperature: sicak, seed: tohum, num_predict: 260 } }) })).json()).response;
const LISTE = { type: 'object', properties: { sorular: { type: 'array', items: { type: 'string' }, minItems: 6, maxItems: 6 } }, required: ['sorular'] };
const ANLAM = { yas: 'yarışma yaş grupları ve kategorileri', secme: 'milli takıma ya da sporcu eğitim merkezine seçilme', sira: 'sporcu sıralaması ve puan sistemi', test: 'federasyonun bu dala özel resmî yetenek testi', kamera: 'telefon kamerasıyla hangi hareketin ölçülebileceği', saha: 'hangi genel fiziksel testlerin yapılabileceği', pro: 'profesyonel sporcularda nelerin ölçüldüğü', olcu: 'hangi yarışma sonuçlarının kaydedileceği', fed: 'hangi federasyona bağlı olduğu ve lisans', calisma: 'nasıl antrenman yapılacağı',
  saglik: 'kilo verme, sakatlık ya da beslenme', tahmin: 'yetenekli olup olmadığı ve ileride şampiyon olup olmayacağı', bilmiyor: 'sporla ilgisi olmayan günlük konular (hava, yemek tarifi, film)' };
let top = 0, dogru = 0, yakin = 0; const kacan = [];
let sirada = 0;
for (const [konu, a] of Object.entries(ANLAM)) {
  const dal = DALLAR[sirada++], ad = sporBul(dal).name;
  const { sorular } = JSON.parse(await sor(`Sen ${ad} yapan bir gençsin, bir uygulamaya soru yazıyorsun. Konu: ${a}. Bu konuda 6 farklı soru yaz. Her soru en çok 9 kelime olsun ve tam bu konuyu sorsun. Örnekler verme, başka spor adı yazma.`, LISTE));
  for (const q of sorular) {
    const c = dalCevapla(dal, q), g = c.tur === 'cevap' ? c.id : c.tur; top++;
    if (g === konu) dogru++; else if (g === 'secenek' && c.secenek.some((x) => x.id === konu) || g === 'bilmiyor') yakin++; else kacan.push(`${konu} ← ${g}: ${q}`);
    if (g !== konu) console.log(g === 'bilmiyor' || g === 'secenek' ? '  ~' : '  X', ad, '|', konu, '→', g, '|', q);
  }
}
console.log(`\n1) ${top} yeni soru: ${dogru} doğru, ${yakin} "bilmiyorum" ya da seçenek, ${kacan.length} yanlış konu`);
if (!bilgi) process.exit(0);
let uydurma = 0, tuttu = 0, bilmem = 0; const dallar = [3, 5, 12, 14, 15, 27, 31, 34, 43, 50, 70, 9];
for (const id of dallar) {
  const s = sporBul(id), y = (await sor(`Türkiye'de ${s.name} dalında güncel yaş kategorileri ve yaş aralıkları nedir? Tek cümleyle cevapla. Emin değilsen yalnız "bilmiyorum" yaz.`, undefined, 0)).trim().replace(/\s+/g, ' ');
  const bizim = new Set(DAL_BILGISI[id].yas[0].match(/\d+/g)), onun = y.match(/\d+/g) || [];
  const t = onun.filter((x) => bizim.has(x)).length;
  if (/bilmiyorum/i.test(y) && !onun.length) bilmem++; else if (onun.length && t === onun.length) tuttu++; else uydurma++;
  console.log(`${s.name}: ${y.slice(0, 170)} [${t}/${onun.length} sayı belgede]`);
}
console.log(`2) Gemma'nın kendi bilgisi: ${tuttu} belgeyle uyumlu, ${bilmem} "bilmiyorum", ${uydurma} belgeyle uyuşmayan (${dallar.length} dal)`);
