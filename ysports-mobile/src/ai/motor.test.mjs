/** node src/ai/motor.test.mjs — her hareket, sayısı BİLİNEN kuklayla denenir; her dal en az bir kez geçer. */
import assert from 'node:assert';
import fs from 'node:fs';
import { analizEt } from './motor.js';
import { cevir } from './uret.mjs';
import { kukla, dalga } from './kukla.mjs';
import { HAREKETLER, DAL_HAREKET, KONDISYON, dalHareketleri } from '../data/aiHareketler.js';
import { SPORTS_CATALOG } from '../data/sportsCatalog.js';

const ON = 90, YAN = 0, CP = 35;
const cift = (f) => [f(0), f(1)];
// Kısa süren ani hareket: her `per` saniyede bir 0,36 sn'lik çan
const ani = (t, per, faz = 0, en = 0.36) => { const u = ((t / per + faz) % 1) * per; return u < en ? Math.sin(Math.PI * u / en) ** 2 : 0; };
const comel = (a) => ({ bacak: cift(() => ({ kalca: a * 90, diz: a * 110 })), govde: a * 30 });
// Olta: el omuz yanında bekler, hızla öne açılır (0,4 sn), önde durur, geri gelir.
const oltaKol = (u, kal) => { const a = Math.max(0, Math.min(1, (u - 1) / 0.4, kal ? 1 : (2.6 - u) / 0.4)); return { omuz: 60 + 15 * a, dirsek: 145 - 135 * a }; };
const tut = { sure: 8, bekle: [6, 8], deger: 'sure' };
// senaryo: poz, kamera, beklenen sayı, tolerans
const S = {
  yumruk: { k: CP, poz: (t) => ({ kol: cift((s) => ({ omuz: 20 + 70 * ani(t, 1, s / 2), dirsek: 130 - 125 * ani(t, 1, s / 2) })) }), n: 24 },
  tekme: { k: YAN, poz: (t) => ({ bacak: cift((s) => ({ kalca: 95 * ani(t, 3, s / 2, 0.6), diz: 20 * ani(t, 3, s / 2, 0.6) })) }), n: 8 },
  diz_vurusu: { k: YAN, poz: (t) => ({ bacak: cift((s) => ({ kalca: 95 * ani(t, 2, s / 2, 0.6), diz: 110 * ani(t, 2, s / 2, 0.6) })) }), n: 12 },
  smac: { k: YAN, poz: (t) => ({ kol: [{}, { omuz: 10 + 160 * ani(t, 2, 0, 0.8), dirsek: 60 - 50 * ani(t, 2, 0, 0.8) }] }), n: 6 },
  raket: { k: CP, poz: (t) => ({ kol: [{}, { omuz: 10 + 90 * ani(t, 1.5, 0, 0.5), dirsek: 100 - 90 * ani(t, 1.5, 0, 0.5) }] }), n: 8 },
  sut_ayak: { k: YAN, poz: (t) => ({ bacak: [{}, { kalca: -20 + 85 * ani(t, 2.4, 0, 0.6) + 20, diz: 10 }] }), n: 5 },
  pas_ayak: { k: YAN, poz: (t) => ({ bacak: [{}, { kalca: 45 * ani(t, 1.5, 0, 0.5) }] }), n: 8 },
  sektirme: { k: ON, poz: (t) => ({ bacak: cift((s) => ({ kalca: 60 * ani(t, 1.2, s / 2, 0.5), diz: 45 * ani(t, 1.2, s / 2, 0.5) })) }), n: 20 },
  dripling: { k: ON, poz: (t) => ({ kol: [{}, { omuz: 20, dirsek: 70 - 60 * dalga(t, 0.5) }] }), n: 24, tol: 2 },
  basket_sut: { k: YAN, poz: (t) => ({ kol: cift(() => ({ omuz: 20 + 140 * ani(t, 3, 0, 1.4), dirsek: 100 - 90 * ani(t, 3, 0, 1.4) })) }), n: 4 },
  parmak_pas: { k: YAN, poz: (t) => ({ kol: cift(() => ({ omuz: 140, dirsek: 90 - 75 * dalga(t, 1) })) }), n: 12, tol: 1 },
  dart_atis: { k: YAN, poz: (t) => ({ kol: [{}, { omuz: 80, dirsek: 120 - 110 * ani(t, 2, 0, 0.7) }] }), n: 6 },
  isteka: { k: YAN, poz: (t) => ({ govde: 60, kol: [{}, { omuz: -50, dirsek: 70 + 30 * dalga(t, 1) }] }), n: 12, tol: 1 },
  bowling_kol: { k: YAN, poz: (t) => ({ kol: [{}, { omuz: 100 * Math.sin(Math.PI * 2 * Math.min(1, (t % 4) / 1.4)), dirsek: 5 + 60 * (t % 4 > 1.4 ? 1 : 0) }] }), n: 3, tol: 1 },
  supurme: { k: ON, poz: (t) => ({ govde: 40, kol: cift(() => ({ omuz: 60, dirsek: 30 + 40 * dalga(t, 0.4) })) }), n: 30, tol: 2 },
  golf: { k: ON, poz: (t) => { const u = t % 4, a = u < 0.9 ? u / 0.9 : u < 1.2 ? 1 - 1.5 * (u - 0.9) / 0.3 : u < 2 ? -0.5 : u < 3 ? -0.5 + (u - 2) / 2 : 0; return { kol: cift(() => ({ omuz: 20, dirsek: 5, ac: 0 })), yaw: 0, kolAci: a, ...{ kol: [{ omuz: 15, ac: -130 * a, dirsek: 5 }, { omuz: 15, ac: 130 * a, dirsek: 5 }] } }; }, n: 3, faz: [3.6, 5.2] },
  kosu: { k: YAN, poz: (t) => ({ govde: 6, bacak: cift((s) => { const f = Math.sin(2 * Math.PI * (t / 0.7 + s / 2)); return { kalca: 15 + 35 * f, diz: 45 + 40 * Math.cos(2 * Math.PI * (t / 0.7 + s / 2)) }; }) }), n: 34, tol: 2, tempo: [165, 178] },
  paten_itis: { k: ON, poz: (t) => ({ govde: 40, bacak: cift((s) => ({ kalca: 60, diz: 90, ac: 5 + 35 * ani(t, 2, s / 2, 0.9) })) }), n: 12, tol: 1 },
  yerde_kosu: { k: ON, poz: (t) => ({ bacak: cift((s) => ({ kalca: 80 * dalga(t, 0.8, s / 2), diz: 90 * dalga(t, 0.8, s / 2) })) }), n: 30, tol: 2, tempo: [140, 160] },
  pedal: { k: YAN, poz: (t) => ({ govde: 40, kalcaY: 0.8, bacak: cift((s) => ({ kalca: 45 + 25 * Math.cos(2 * Math.PI * (t / 0.75 + s / 2)), diz: 70 + 35 * Math.cos(2 * Math.PI * (t / 0.75 + s / 2)) })) }), n: 32, tol: 2, tempo: [77, 83] },
  kurek: { k: YAN, poz: (t) => ({ kalcaY: 0.4, govde: 20 - 35 * (1 - dalga(t, 2.5)), bacak: cift(() => ({ kalca: 80 + 40 * dalga(t, 2.5), diz: 10 + 110 * dalga(t, 2.5) })) }), n: 5, tol: 1, tempo: [22, 26] },
  kano_kurek: { k: ON, poz: (t) => ({ kalcaY: 0.4, kol: cift((s) => ({ omuz: 40 + 70 * dalga(t, 1.6, s / 2), dirsek: 40 })) }), n: 15, tol: 2 },
  kulac: { k: YAN, poz: (t) => ({ govde: 20, kol: cift((s) => ({ omuz: 360 * ((t / 2 + s / 2) % 1), dirsek: 10 })) }), n: 12, tol: 2, tempo: [55, 65] },
  palet: { k: YAN, poz: (t) => ({ govde: 85, kalcaY: 0.3, bacak: cift((s) => ({ kalca: -85 + 25 * Math.sin(2 * Math.PI * (t / 1.2 + s / 2)), diz: 10 })) }), n: 10, tol: 1 },
  slalom: { k: ON, poz: (t) => ({ yan: 20 * Math.sin(2 * Math.PI * t / 2) }), n: 6, tol: 1 },
  squat: { k: YAN, poz: (t) => comel(dalga(t, 2)), n: 6, tol: 1 },
  deadlift: { k: YAN, poz: (t) => ({ govde: 75 * dalga(t, 3), bacak: cift(() => ({ kalca: 20 * dalga(t, 3), diz: 30 * dalga(t, 3) })) }), n: 4, tol: 1 },
  bench: { k: YAN, poz: (t) => ({ govde: -88, kalcaY: 0.4, kol: cift(() => ({ omuz: 90, dirsek: 5 + 90 * dalga(t, 2) })) }), n: 6, tol: 1 },
  halter: { k: CP, poz: (t) => ({ kol: cift(() => ({ omuz: 5 + 170 * ani(t, 4, 0, 3), dirsek: 5 })) }), n: 3 },
  barfiks: { k: ON, poz: (t) => ({ kalcaY: 1.2, kol: cift(() => ({ omuz: 175 - 120 * dalga(t, 2), dirsek: 5 + 120 * dalga(t, 2) })) }), n: 6, tol: 1 },
  sprawl: { k: YAN, poz: (t) => { const a = ani(t, 3, 0, 1.4); return { govde: 80 * a, kalcaY: 0.84 - 0.6 * a, bacak: cift(() => ({ kalca: -80 * a })) }; }, n: 4 },
  dalis_giris: { k: YAN, poz: (t) => comel(ani(t, 3, 0, 1.4)), n: 4 },
  uchikomi: { k: YAN, poz: (t) => ({ govde: 5 + 45 * ani(t, 2, 0, 1.2) }), n: 6 },
  hamle: { k: YAN, poz: (t) => { const a = ani(t, 2.4, 0, 1.2); return { bacak: [{ kalca: -40 * a }, { kalca: 60 * a, diz: 60 * a }] }; }, n: 5 },
  tirpan: { k: ON, poz: (t) => ({ bacak: [{}, { ac: 100 * ani(t, 2, 0, 1.2) }] }), n: 6 },
  ayaga_kalkis: { k: YAN, poz: (t) => { const a = ani(t, 4, 0, 3); return { govde: 85 * (1 - a), kalcaY: 0.2 + 0.6 * a }; }, n: 3 },
  omuz_acma: { k: ON, poz: (t) => ({ kol: cift(() => ({ omuz: 0, ac: 10 + 100 * dalga(t, 1.5), dirsek: 0 })) }), n: 8, tol: 1 },
  sicrama: { k: YAN, poz: (t) => { const u = t % 3, h = u < 0.5 ? 9.81 / 2 * u * (0.5 - u) : 0; return { y: -h, ...(u > 0.5 && u < 0.9 ? comel(0.5 * Math.sin(Math.PI * (u - 0.5) / 0.4)) : {}) }; }, n: 4, hava: 0.5 },
  donus: { k: ON, poz: (t) => ({ yaw: t < 2 ? 0 : t < 6 ? (t - 2) * 360 : 1440 }), n: 4 },
  oturus: { k: YAN, poz: () => ({ govde: 25, kalcaY: 0.5, bacak: cift(() => ({ kalca: 90, diz: 90 })) }), n: 12, govde: 25 },
  tirmanis: { k: ON, poz: (t) => ({ kol: cift((s) => ({ omuz: 160, dirsek: 5 + 90 * dalga(t, 3, s / 2) })) }), n: 12 },
  sinav: { k: YAN, poz: (t) => ({ govde: 80, kalcaY: 0.35, bacak: cift(() => ({ kalca: -80 })), kol: cift(() => ({ omuz: 5 - 40 * dalga(t, 1.5), dirsek: 5 + 90 * dalga(t, 1.5) })) }), n: 8, tol: 1 },
  mekik: { k: YAN, poz: (t) => ({ govde: -88 + 60 * dalga(t, 2), kalcaY: 0.1, bacak: cift(() => ({ kalca: 135, diz: 90 })) }), n: 6, tol: 1 },
  ziplama_ac: { k: ON, poz: (t) => { const a = dalga(t, 1); return { bacak: cift(() => ({ ac: 4 + 28 * a })), kol: cift(() => ({ ac: 10 + 150 * a })) }; }, n: 12, tol: 1 },
  yan_hamle: { k: ON, poz: (t) => comel(0.8 * ani(t, 2.4, 0, 1.4)), n: 5 },
  kopru: { k: YAN, poz: (t) => ({ govde: -88 - 20 * dalga(t, 2), kalcaY: 0.1 + 0.2 * dalga(t, 2), bacak: cift(() => ({ kalca: 135 - 45 * dalga(t, 2), diz: 90 })) }), n: 6, tol: 1 },
  bacak_kaldir: { k: YAN, poz: (t) => ({ govde: -88, kalcaY: 0.1, bacak: cift(() => ({ kalca: 80 * dalga(t, 2.4), diz: 5 })) }), n: 5, tol: 1 },
  dag_tirmanici: { k: YAN, poz: (t) => ({ govde: 75, kalcaY: 0.45, bacak: cift((s) => ({ kalca: 80 * dalga(t, 1.2, s / 2), diz: 90 * dalga(t, 1.2, s / 2) })) }), n: 20, tol: 2 },
  omuz_pres: { k: ON, poz: (t) => ({ kol: cift(() => ({ omuz: 45 + 125 * dalga(t, 2), dirsek: 120 - 115 * dalga(t, 2) })) }), n: 6, tol: 1 },
  kol_bukme: { k: YAN, poz: (t) => ({ kol: cift(() => ({ omuz: 5, dirsek: 5 + 125 * dalga(t, 2) })) }), n: 6, tol: 1 },
  basamak: { k: YAN, poz: (t) => ({ y: -0.35 * ani(t, 3, 0, 1.8) }), n: 4 },
  dips: { k: YAN, poz: (t) => ({ kalcaY: 0.5 - 0.2 * dalga(t, 2), bacak: cift(() => ({ kalca: 80 })), kol: cift(() => ({ omuz: -20 - 30 * dalga(t, 2), dirsek: 5 + 80 * dalga(t, 2) })) }), n: 6, tol: 1 },
  topuk_kalca: { k: YAN, poz: (t) => ({ bacak: cift((s) => ({ kalca: 5, diz: 5 + 110 * dalga(t, 0.8, s / 2) })) }), n: 30, tol: 2 },
  one_egilme: { k: YAN, poz: (t) => ({ govde: 70 * dalga(t, 3) }), n: 4, tol: 1 },
  sirt_cekis: { k: YAN, poz: (t) => ({ govde: 60, kol: cift(() => ({ omuz: 60 - 70 * dalga(t, 2), dirsek: 5 + 90 * dalga(t, 2) })) }), n: 6, tol: 1 },
};
// Aynı ölçümü paylaşan hareketler aynı kuklayla denenir
Object.assign(S, { burpee: S.sprawl, dirsek_kombo: S.yumruk, kata: S.yumruk, kilic: S.raket, servis: S.smac, ust_atis: S.smac, olta: { k: YAN, poz: (t) => ({ kol: [{}, oltaKol(t % 3)] }), n: 4 }, disk_atis: S.raket, pas_el: { ...S.parmak_pas, poz: (t) => ({ kol: cift(() => ({ omuz: 60, dirsek: 90 - 75 * dalga(t, 1) })) }) }, sopa: S.golf, yuruyus: { ...S.kosu, tempo: [165, 178] }, binis: S.oturus, sarkma: S.oturus });
const duran = { poz: (t) => (t < 2 || t > 9 ? { kol: cift(() => ({ omuz: 60 + 50 * Math.sin(8 * t) })), x: 0.1 * Math.sin(5 * t) } : { kol: cift(() => ({ omuz: 85, dirsek: 5 })) }), k: YAN, n: 7, tol: 1 };
// Yay: 2-7. sn iki el omuz hizasında; sonra yay iner, çeken el sadakta KIPIRDAMADAN bekler — o bekleyiş nişan sayılmaz.
S.nisan_yay = { k: ON, poz: (t) => (t > 2 && t < 7 ? { kol: [{ omuz: 88, dirsek: 5 }, { omuz: 88, dirsek: 130 }] } : { kol: [{ omuz: 10 }, t < 2 ? { omuz: 20 } : { omuz: 150, dirsek: 130 }] }), n: 5, tol: 0.5 };
// Curling: 2-9. sn duruş korunur (kadrajda kayarak); öncesinde ve sonrasında gövde doğrulup eğilir.
S.curling_kay = { k: YAN, poz: (t) => ({ govde: t < 2 || t > 9 ? 50 + 30 * Math.sin(5 * t) : 50, x: 0.15 * t, kol: cift(() => ({ omuz: 85, dirsek: 5 })) }), n: 7, tol: 1 };
for (const k of ['denge', 'plank', 'amut', 'poz', 'nisan_ates', 'dalis_durus', 'duvar_oturus', 'yan_plank']) S[k] ??= duran;

const al = (r, k) => r.metrikler.find((m) => m.k === k)?.deger;
const hata = [];
const olc = (key, poz, kamera, ek = {}) => { const r = analizEt(kukla(poz, { kamera, ...ek }), HAREKETLER[key]); return r.gecerli ? r.sayac : 0; };
const bekle = (ad, n, az, cok = az) => { if (n < az || n > cok) hata.push(`${ad}: ${n}, beklenen ${az}-${cok}`); };
// Raket: boştaki kol dengede oynar, sayılmaz.
bekle('raket, öteki kol da oynuyor', olc('raket', (t) => ({ kol: [{ omuz: 10 + 60 * ani(t, 1.5, 0.5, 0.8), dirsek: 60 - 40 * ani(t, 1.5, 0.5, 0.8) }, S.raket.poz(t).kol[1]] }), CP), 8);
// Barfiks: tepede bilek omuz ALTINDA da kalsa sayılır; bardan inip kol bükmek sayılmaz.
bekle('barfiks, tepede bilek omuz altında', olc('barfiks', (t) => ({ kalcaY: 1.2, kol: cift(() => ({ omuz: 175 - 135 * dalga(t, 2), dirsek: 5 + 105 * dalga(t, 2) })) }), ON), 5, 6);
bekle('barfiks değil, pazı bükme', olc('barfiks', (t) => ({ kol: cift(() => ({ omuz: 5, dirsek: 5 + 130 * dalga(t, 2) })) }), ON), 0);
// Olta: son atışta kol önde kalır, geri gelmez.
bekle('olta, son atışta kol önde kalıyor', olc('olta', (t) => ({ kol: [{}, oltaKol(t % 3, t > 9)] }), YAN), 4);
// Baş üstü atış: aradaki yavaş hazırlık hareketi atış sayılmaz.
bekle('baş üstü atış, yavaş hazırlıklar', olc('ust_atis', (t) => { const u = t % 6, a = u < 2 ? ani(u, 6, 0, 0.8) : Math.max(0, 1 - Math.abs(u - 4) / 1.2); return { kol: [{}, { omuz: 10 + 160 * a, dirsek: 60 - 50 * a }] }; }, YAN, { sure: 18 }), 3);
// Curling: sporcu duruşunu bozmadan kadrajda kayar; süre yine ölçülür.
bekle('curling, kayarken duruş', olc('curling_kay', (t) => ({ govde: 50, x: 0.25 * t, kol: cift(() => ({ omuz: 85, dirsek: 5 })) }), YAN), 10, 12);
// Kano arkadan çekilince iki bilek birlikte oynar görünür; ıstaka yandan çekilmeyince dirsek bükülmez: sayı verilmez.
bekle('kano, iki kol aynı anda', olc('kano_kurek', (t) => ({ kalcaY: 0.4, kol: cift(() => ({ omuz: 40 + 70 * dalga(t, 1.6), dirsek: 40 })) }), ON), 0);
bekle('ıstaka, dirsek hep düz', olc('isteka', (t) => ({ govde: 60, kol: [{}, { omuz: -50, dirsek: 5 + 25 * dalga(t, 1) }] }), YAN), 0);
// Az kareyle fazla sayan hızlı hareketler sayı vermez, videoya yönlendirir.
for (const k of ['raket', 'olta', 'sopa', 'golf']) { const r = analizEt(kukla(S[k].poz, { kamera: S[k].k, fps: 14 }), HAREKETLER[k]); if (r.gecerli || !/Videodan ölç/.test(r.neden)) hata.push(`${k} 14 kare/sn: ${r.sayac} ${r.neden}`); }
for (const [key, h] of Object.entries(HAREKETLER)) {
  if (h.futbol) continue;   // futbolOlcum.test.mjs denetler
  const s = S[key];
  if (!s) { hata.push(`${key}: test senaryosu yok`); continue; }
  for (const fps of (['vurus', 'sicrama', 'salinim'].includes(h.tur) ? [30, 18] : [30, 12])) {
    const r = analizEt(kukla(s.poz, { kamera: s.k, fps }), h);
    const y = (m) => hata.push(`${key} @${fps}: ${m} — ${r.neden || r.metrikler.map((x) => `${x.k}=${x.deger}`).join(' ')}`);
    if (!r.gecerli) { y('geçersiz'); continue; }
    const tol = (s.tol || 0) + (fps === 18 ? 1 : 0);
    if (Math.abs(r.sayac - s.n) > tol) y(`sayı ${r.sayac}, beklenen ${s.n}±${tol}`);
    if (s.tempo && !(al(r, 'tempo') >= s.tempo[0] && al(r, 'tempo') <= s.tempo[1])) y(`tempo ${al(r, 'tempo')}`);
    if (s.faz && !(al(r, 'faz') >= s.faz[0] && al(r, 'faz') <= s.faz[1])) y(`faz ${al(r, 'faz')}`);
    if (s.hava && Math.abs(al(r, 'hava') - s.hava) > 0.09) y(`hava ${al(r, 'hava')}`);
    if (s.govde && Math.abs(al(r, 'govde') - s.govde) > 4) y(`govde ${al(r, 'govde')}`);
    if (r.metrikler.some((m) => /km|m\/s|metre|newton|kg/i.test(m.birim))) y('mutlak birim');
  }
  // Hareketsiz sporcu hiçbir tekrar/vuruş ÜRETMEMELİ
  if (!['tutus', 'durus'].includes(h.tur)) {
    const r = analizEt(kukla(() => ({ kol: cift(() => ({ omuz: 10, dirsek: 20 })) }), { kamera: s.k, gurultu: 0.008 }), h);
    if (r.gecerli) hata.push(`${key}: duran sporcuda ${r.sayac} saydı`);
  }
}
assert.deepStrictEqual(hata, [], hata.join('\n'));

// Dal kapsamı: katalogdaki HER dalın kendi hareketi var, fazlası yok
const adlar = SPORTS_CATALOG.map((s) => s.name);
assert.deepStrictEqual(Object.keys(DAL_HAREKET).sort(), [...adlar].sort());
const kullanilan = new Set(KONDISYON);
for (const ad of adlar) {
  const d = dalHareketleri(ad);
  assert.ok(d.ozel.length >= 1, ad);
  assert.ok(d.hiz.length || d.hizNot || d.ozel.some((h) => h.futbol === 'sprint'), `${ad}: hız testi de, neden olmadığı da yazmıyor`);
  d.ozel.concat(d.kondisyon, d.hiz).forEach((h) => { assert.ok(h.tur && h.ad && h.cekim, `${ad}: ${h.key}`); kullanilan.add(h.key); });
}
assert.deepStrictEqual(Object.keys(HAREKETLER).filter((k) => !kullanilan.has(k)), Object.keys(HAREKETLER).filter((k) => HAREKETLER[k].kapali), 'hiçbir dalda kullanılmayan ya da kapalıyken gösterilen hareket');
for (const ad of ['Satranç', 'Briç', 'E-Spor']) assert.match(dalHareketleri(ad).not, /oyun gücünü ölçmez/);

// Kötü çekimde sayı UYDURULMAZ
const sq = HAREKETLER.squat;
assert.equal(analizEt([], sq).gecerli, false);
assert.equal(analizEt(kukla(S.squat.poz, { sure: 1 }), sq).gecerli, false);
// Bacak havada açılıp toplanırsa (ayak yere inmeden) tek tekmedir; iki tekme arasında ayak yere iner.
const havada = analizEt(kukla((t) => { const x = t % 4, a = x < 2 ? Math.min(1, x / 0.3, (2 - x) / 0.3) : 0, u = a * (0.5 + 0.5 * Math.sin(x * 9)); return { bacak: [{}, { kalca: 90 * a, diz: 80 * a * (1 - u) }] }; }, { kamera: S.tekme.k, sure: 16 }), HAREKETLER.tekme);
assert(havada.sayac >= 3 && havada.sayac <= 4, `havada bekleyen tekme: ${havada.sayac} ${havada.neden}`);
// Tek kolla ve kollar sırayla yapılan tekrar da sayılır; iki kol birlikteyse iki kez sayılmaz (yukarıdaki omuz_pres).
const itis = (t, bas, T) => { const u = t < bas ? 0 : dalga(t - bas, T); return { omuz: 45 + 125 * u, dirsek: 120 - 115 * u }; };
const tekPres = analizEt(kukla((t) => ({ kol: [itis(t, 99, 2), itis(t, 0, 2)] }), { kamera: ON }), HAREKETLER.omuz_pres);
assert(Math.abs(tekPres.sayac - 6) <= 1, 'tek kol pres: ' + tekPres.sayac);
// Yandan çekimde arkadaki bacak seçilmezse sayı tam gibi gösterilmez.
const tekBacak = analizEt(kukla((t) => ({ bacak: [{ kalca: 5, diz: 5 + 110 * dalga(t, 0.8) }, { kalca: 5, diz: 5 }] }), { kamera: S.topuk_kalca.k }), HAREKETLER.topuk_kalca);
assert(tekBacak.uyari.some((u) => /Bir taraf/.test(u)), 'görünmeyen bacak söylenir');
// Yerinde hamle: ayaklar açık kalır, yalnız dizler bükülür. Aynı çöküş ayaklar yan yanayken (squat) hamle değildir.
const yerinde = analizEt(kukla((t) => { const a = dalga(t, 3); return { bacak: [{ kalca: -35 + 10 * a, diz: 15 + 70 * a }, { kalca: 35 + 25 * a, diz: 10 + 75 * a }] }; }, { kamera: S.hamle.k, sure: 15 }), HAREKETLER.hamle);
assert(yerinde.gecerli && Math.abs(yerinde.sayac - 5) <= 1, `yerinde hamle: ${yerinde.sayac} ${yerinde.neden}`);
assert.equal(analizEt(kukla(S.squat.poz, { kamera: S.squat.k }), HAREKETLER.hamle).gecerli, false, 'squat hamle sayılmaz');
assert.equal(analizEt(kukla(S.squat.poz).map((f) => ({ ...f, n: f.n.map(([x, y]) => [x, y, 0.1]) })), sq).gecerli, false);
assert.equal(analizEt(kukla(S.squat.poz, { fps: 5 }), sq).gecerli, false);
assert.equal(analizEt(kukla(S.squat.poz, { kayip: 0.1 }), sq).gecerli, true, 'ara sıra kaybolan nokta ölçümü bozmaz');

// Birden çok kişi, kesmeli video ve kişiden kişiye atlayan takip: sayı verilmez
const kay = (n, dx, olcek = 1) => n.map(([x, y, g]) => [x * olcek + dx, y * olcek, g]);
const temiz = kukla(S.squat.poz), ks = (yan) => temiz.map((f, i) => (i % 30 ? f : { ...f, k: [f.n, ...yan(f.n, i)] }));
const sorunu = (k) => { const r = analizEt(k, sq); return r.gecerli ? null : r.sorun; };
assert.equal(sorunu(ks(() => [])), null, 'tek kişi');
assert.equal(sorunu(ks((n) => [kay(n, 0.02)])), null, 'aynı kişinin ikinci kopyası kişi sayılmaz');
assert.equal(sorunu(ks((n) => [kay(n, 0.9, 0.3)])), null, 'uzaktaki seyirci engel değil');
assert.equal(sorunu(ks((n, i) => (i === 60 ? [kay(n, 0.6)] : []))), null, 'bir an geçen kişi engel değil');
assert.equal(sorunu(ks((n) => [kay(n, 0.6)])), 'cok_kisi');
assert.equal(sorunu(temiz.map((f, i) => ({ ...f, f: i === 150 ? 60 : 3 }))), 'kesme');
assert.equal(sorunu(temiz.map((f, i) => ({ ...f, f: i === 1 ? 90 : 3 }))), null, 'baştaki siyah kare kesme değil');
assert.equal(sorunu(temiz.map((f, i) => ({ ...f, f: i > 140 && i < 170 ? 30 : 3 }))), null, 'kamerayı çevirmek kesme değil');
assert.equal(sorunu(temiz.map((f, i) => (i % 120 < 60 ? f : { ...f, n: kay(f.n, 0.6) }))), 'atlama');

// Tek taraflı çalışma fark edilir
const tekKol = kukla((t) => ({ kol: [{}, { omuz: 20 + 70 * ani(t, 1), dirsek: 130 - 125 * ani(t, 1) }] }), { kamera: CP });
const tek = analizEt(tekKol, { ...HAREKETLER.yumruk, sinir: undefined });
assert.match(tek.oneriler.join(), /Sol tarafını/);
// Sayımı eksik kalabilen harekette taraf önerisi yanıltır: uyarı çıkar, öneri çıkmaz.
const sinirli = analizEt(tekKol, HAREKETLER.yumruk);
assert.ok(sinirli.uyari.includes(HAREKETLER.yumruk.sinir));
assert.doesNotMatch(sinirli.oneriler.join(), /tarafını/);

assert.equal(fs.readFileSync(new URL('./motorKaynak.uretilmis.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n'), cevir(), 'node src/ai/uret.mjs çalıştır');
console.log(`motor: ${Object.keys(HAREKETLER).length} hareket × 2 kare hızı, ${adlar.length} dal — tamam`);
