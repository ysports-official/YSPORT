/**
 * SAATLİK EĞİTİM — ücretsiz, bu bilgisayarda çalışır, kod DEĞİŞTİRMEZ; ajanların eksiğini bulup kuyruğa yazar.
 *  1) Yerel Gemma, cevap ajanlarına ve dal ajanlarına her saat hiç görmedikleri sorular sorar. Yanlış ve bilinmeyen sorular kuyruğa girer.
 *  2) Bütün denetçiler (muhasebe, hukuk, sponsor, federasyon...) sınavını yeniden verir.
 *  3) Dayandığımız kanunlar değişmiş mi diye resmî adreslere bakar.
 * Kuyruktaki eksikleri düzelten eğitim turu ayrıdır (Claude). Gerçek kullanıcı verisi kullanılmaz; dışarıya yalnız mevzuat adresleri açılır.
 *   node scripts/saatlikEgitim.mjs <klasör> [tohum]
 */
import { existsSync, mkdirSync, readFileSync, renameSync, writeFileSync, appendFileSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { ROLLER, bilgiListesi, cevapla, sinav } from '../src/services/cevapAjani.js';
import { KONULAR, dalCevapla } from '../src/services/dalAjani.js';
import { SPORTS_CATALOG } from '../src/data/sportsCatalog.js';
import { KANUNLAR, kanunAdresi } from '../src/data/mevzuat.js';
import { sinavlar } from '../src/services/sinavlar.js';
import { bizimMaddeler, degisenMaddeler, maddeMetinleri } from '../src/services/mevzuatIzi.js';
import { kuyrukEkle, kuyrukTemizle } from '../src/services/soruKuyrugu.js';

const K = process.argv[2]; if (!K) { console.error('Klasör ver.'); process.exit(2); }
mkdirSync(K, { recursive: true });
const oku = (ad, yok) => (existsSync(join(K, ad)) ? JSON.parse(readFileSync(join(K, ad), 'utf8')) : yok);
const yaz = (ad, v) => { writeFileSync(join(K, ad + '.yeni'), JSON.stringify(v, null, 1)); renameSync(join(K, ad + '.yeni'), join(K, ad)); };
const simdi = new Date(), tur = Number(process.argv[3]) || Math.floor(simdi / 36e5), zaman = simdi.toLocaleString('sv').slice(0, 16);
const gecildi = oku('gecildi.json', []);   // bakılıp "eksik değil" denen sorular; eğitim turu yazar
const kimlik = (c) => (c.tur === 'cevap' ? c.id : c.tur), dalId = Object.fromEntries(SPORTS_CATALOG.map((d) => [d.name, d.id]));
const sor = ({ ajan, soru }) => { const [a, ...b] = ajan.split(':'), ad = b.join(':'); return a === 'cevap' && ROLLER[ad] ? kimlik(cevapla(ad, soru)) : a === 'dal' && dalId[ad] ? kimlik(dalCevapla(dalId[ad], soru)) : undefined; };
const eskiKuyruk = oku('kuyruk.json', []); let kuyruk = kuyrukTemizle(eskiKuyruk, gecildi, sor);
const dusen = eskiKuyruk.length - kuyruk.length;
const ekle = (x) => { const l = kuyrukEkle(kuyruk, gecildi, { ...x, zaman }), girdi = l !== kuyruk; kuyruk = l; return girdi; };

const LISTE = { type: 'object', properties: { sorular: { type: 'array', items: { type: 'string' }, minItems: 5, maxItems: 5 } }, required: ['sorular'] };
async function uret(prompt, i) {
  const r = await fetch('http://127.0.0.1:11434/api/generate', { method: 'POST', signal: AbortSignal.timeout(60000),
    body: JSON.stringify({ model: 'gemma3:4b', prompt, format: LISTE, stream: false, keep_alive: '1m', options: { temperature: 0.9, seed: tur * 31 + i, num_predict: 260 } }) });
  if (!r.ok) throw new Error(`Gemma ${r.status}`);
  try { return JSON.parse((await r.json()).response).sorular; } catch { return []; }   // yarım kalan cevap: bu konu atlanır
}
const ACIKLAMA = { yas: 'yarışma yaş grupları ve kategorileri', secme: 'milli takıma ya da sporcu eğitim merkezine seçilme', sira: 'sporcu sıralaması ve puan sistemi', kamera: 'telefon kamerasıyla hangi hareketin ölçülebileceği', pro: 'profesyonel sporcularda nelerin ölçüldüğü', fed: 'hangi federasyona bağlı olduğu ve lisans', calisma: 'nasıl antrenman yapılacağı' };

const not = { soru: 0, dogru: 0, emin_degil: 0, yanlis: 0, yeni: 0 };
function isle(ajan, konu, soru, c, id) {
  const g = kimlik(c); not.soru++;
  if (g === id) { not.dogru++; return; }
  const tur = c.tur === 'cevap' ? 'yanlis' : 'emin_degil'; not[tur]++;
  if (ekle({ ajan, konu, soru, beklenen: id, gelen: g, tur })) not.yeni++;
}
let gemma = 'tamam';
const roller = Object.keys(ROLLER), rol = roller[tur % roller.length], bilgi = bilgiListesi(rol);
try {
  for (let i = 0; i < 6; i++) {
    const b = bilgi[(Math.floor(tur / roller.length) * 6 + i) % bilgi.length];
    for (const s of await uret(`Bir spor uygulamasını kullanan bir ${ROLLER[rol].toLocaleLowerCase('tr')} şu soruyu soruyor: "${b.soru}" Aynı şeyi isteyen 5 farklı soru yaz. Günlük Türkçe kullan, anlamı değiştirme, en çok 9 kelime.`, i)) isle('cevap:' + rol, b.id, s, cevapla(rol, s), b.id);
  }
  const konular = Object.entries(ACIKLAMA).filter(([id]) => KONULAR.some(([k]) => k === id));
  for (let i = 0; i < 4; i++) {
    const d = SPORTS_CATALOG[(tur * 4 + i) % SPORTS_CATALOG.length], [id, a] = konular[(tur + i) % konular.length];
    for (const s of await uret(`Sen ${d.name} yapan bir gençsin, bir uygulamaya soru yazıyorsun. Konu: ${a}. Bu konuda 5 farklı soru yaz. Her soru en çok 9 kelime olsun ve tam bu konuyu sorsun. Başka spor adı yazma.`, 50 + i)) isle('dal:' + d.name, id, s, dalCevapla(d.id, s), id);
  }
} catch (e) { gemma = `çalışmadı (${e.cause?.code || e.message})`; }

const kalan = [...sinavlar().filter((s) => s.yanlis.length).map((s) => s.ad), ...(sinav().some((x) => x.gelen !== x.beklenen) ? ['Cevap ajanları'] : [])];

// Mevzuat: sunucu "son değişme" tarihi veriyorsa ona, vermiyorsa (iki yönetmelik) PDF'in içindeki metne bakılır.
// Dosyanın kendisi karşılaştırılmaz: site aynı metni her seferinde başka boyda üretiyor.
function pdfMetinIzi(b) {
  const s = b.toString('latin1'), h = createHash('sha256'); let n = 0;
  for (const m of s.matchAll(/<<([^]*?)>>\s*stream\r?\n/g)) {
    const i = m.index + m[0].length;
    try { const d = inflateSync(b.subarray(i, s.indexOf('endstream', i))); if (/\bBT\b/.test(d.toString('latin1'))) { h.update(d); n++; } } catch { /* metin değil */ }
  }
  if (!n) throw new Error('metin yok');
  return 'metin:' + h.digest('hex').slice(0, 16);
}
// Kanunun tamamı değil, dayandığımız maddeler izlenir; madde metni aynıysa kimseye iş çıkmaz.
const eskiMadde = oku('mevzuatMadde.json', {}), yeniMadde = { ...eskiMadde };
async function maddeIzi(k) {
  const { no, tertip = 5 } = KANUNLAR[k]; if (!no) return null;   // yönetmelikler bütün olarak izlenir
  const r = await fetch(`https://www.mevzuat.gov.tr/anasayfa/MevzuatFihristDetayIframe?MevzuatTur=1&MevzuatNo=${no}&MevzuatTertip=${tertip}`, { signal: AbortSignal.timeout(30000) });
  if (!r.ok) throw new Error(`metin ${r.status}`);
  const m = maddeMetinleri(await r.text());
  return Object.fromEntries(bizimMaddeler(k).filter((x) => m[x]).map((x) => [x, createHash('sha256').update(m[x]).digest('hex').slice(0, 16)]));
}
const eski = oku('mevzuat.json', {}), yeni = { ...eski }, degisen = [], ayni = [], okunamayan = [];
await Promise.all(Object.keys(KANUNLAR).map(async (k) => {
  try {
    let r = await fetch(kanunAdresi(k), { method: 'HEAD', signal: AbortSignal.timeout(30000) }), iz = r.headers.get('last-modified');
    if (!r.ok || !iz) { r = await fetch(kanunAdresi(k), { signal: AbortSignal.timeout(30000) }); const b = Buffer.from(await r.arrayBuffer()); if (!r.ok || b.subarray(0, 4).toString() !== '%PDF') throw 0; iz = r.headers.get('last-modified') || pdfMetinIzi(b); }
    const e = eski[k];
    const fark = typeof e === 'string' && iz !== e;
    if (fark || (KANUNLAR[k].no && !eskiMadde[k])) {
      const m = await maddeIzi(k), bizim = bizimMaddeler(k), d = m && eskiMadde[k] ? degisenMaddeler(bizim, eskiMadde[k], m) : bizim;
      if (m) yeniMadde[k] = m;
      if (fark && m && !d.length) ayni.push(KANUNLAR[k].ad);
      else if (fark) { degisen.push(KANUNLAR[k].ad); ekle({ ajan: 'hukuk', konu: k, soru: `${KANUNLAR[k].ad} değişti (${iz}), yeniden oku: ${d.length ? `madde ${d.join(', ')}` : 'tamamı'}`, beklenen: kanunAdresi(k), gelen: String(e), tur: 'mevzuat' }); }
    }
    yeni[k] = iz;
  } catch { okunamayan.push(KANUNLAR[k].ad); }
}));
yaz('kuyruk.json', kuyruk); yaz('mevzuatMadde.json', yeniMadde); yaz('mevzuat.json', yeni);   // önce kuyruk: arada kesilirse kanun değişikliği kaybolmaz, yeniden bulunur
const satir = `${zaman} | ${ROLLER[rol]} + 4 dal | soru ${not.soru}, doğru ${not.dogru}, emin değil ${not.emin_degil}, yanlış ${not.yanlis} | kuyruğa ${not.yeni}, düşen ${dusen}, toplam ${kuyruk.length} | sınavda kalan: ${kalan.join(', ') || 'yok'} | değişen kanun: ${degisen.join(', ') || 'yok'}${ayni.length ? ` (maddelerimiz aynı: ${ayni.join(', ')})` : ''}${okunamayan.length ? ` | okunamayan: ${okunamayan.length}` : ''}${gemma === 'tamam' ? '' : ` | Gemma ${gemma}`}`;
appendFileSync(join(K, 'saatlik.txt'), satir + '\n');
console.log(satir);
process.exitCode = kalan.length ? 1 : 0;
