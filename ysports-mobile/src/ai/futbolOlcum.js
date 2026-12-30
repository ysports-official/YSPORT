/**
 * FUTBOL ÖLÇÜM AJANI — sprint (10/20/30 m) ve aktif sıçrama (CMJ), elle işaretlemesiz.
 *
 * Girdi: poz kareleri, sayfa.js'deki biçimde: { t: ms, n: [[x, y, görünürlük] × 33] }.
 *   x en-boy oranıyla çarpılmış (x·G/Y), y kare yüksekliğine bölünmüş (0 üst, 1 alt).
 * Kendi formüllerimiz, yalnız fizik: yükseklik = g·T²/8 (serbest düşüş), süre = çizgi geçiş farkı.
 * Belirsizlik: her olayın zamanı en fazla ±yarım kare kayar → aralık ondan hesaplanır.
 */
const G = 9.81;
const KALCA = [23, 24], AYAK = [27, 28, 29, 30, 31, 32], BURUN = 0;
const gor = (p) => p && p[2] >= 0.5;
const ortaX = (n, ix) => { const p = ix.map((i) => n[i]).filter(gor); return p.length ? p.reduce((a, q) => a + q[0], 0) / p.length : NaN; };
const ortaY = (n, ix) => { const p = ix.map((i) => n[i]).filter(gor); return p.length ? p.reduce((a, q) => a + q[1], 0) / p.length : NaN; };
const medyan = (d) => { const s = d.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const y2 = (x, h = 2) => Math.round(x * 10 ** h) / 10 ** h;

/** Kare hızı (kare/sn), damgaların ortancasından. */
export function kareHizi(kareler) {
  const d = [];
  for (let i = 1; i < kareler.length; i++) d.push(kareler[i].t - kareler[i - 1].t);
  const m = medyan(d);
  return m > 0 ? 1000 / m : NaN;
}

/* ───────────── ÇEKİM KONTROL LİSTESİ ─────────────
 * Test, dört madde de yeşil olmadan başlamaz. ortam: { parlaklik: 0–255 ortalama, titreme: ardışık
 * küçük gri karelerin ortalama farkı 0–255 } — sayfa ölçer; ölçülmediyse madde "bilinmiyor" kalır. */
export function cekimKontrol(kareler, ortam = {}, test = 'sprint') {
  const dolu = kareler.filter((k) => k && k.n);
  const tum = dolu.filter((k) => gor(k.n[BURUN]) && AYAK.some((i) => gor(k.n[i])) && KALCA.some((i) => gor(k.n[i])));
  const tumOran = kareler.length ? tum.length / kareler.length : 0;
  const boy = medyan(tum.map((k) => ortaY(k.n, AYAK) - k.n[BURUN][1]));
  const fps = kareHizi(kareler);
  const enAzFps = test === 'cmj' ? 50 : 25;
  const { parlaklik, titreme } = ortam;
  const m = (ad, ok, ipucu) => ({ ad, durum: ok === null ? 'bilinmiyor' : ok ? 'yesil' : 'kirmizi', ipucu });
  const liste = [
    m('Telefon sabit', Number.isFinite(titreme) ? titreme < 6 : null, 'Telefonu sehpaya ya da duvara daya; elde tutma.'),
    m('Tüm vücut kadrajda', kareler.length >= 10 ? tumOran >= 0.9 : null, 'Baştan ayağa görünmeli; ayaklar kesilmesin.'),
    m('Işık yeterli', Number.isFinite(parlaklik) ? parlaklik >= 60 && parlaklik <= 225 : null, 'Güneşi arkana al, karanlıkta çekme.'),
    m('Mesafe doğru', Number.isFinite(boy) ? boy >= (test === 'cmj' ? 0.35 : 0.2) && boy <= 0.8 : null,
      test === 'cmj' ? 'Sporcu ekranın yarısı kadar görünmeli (3–4 m).' : 'Telefon koşu çizgisine dik, 6–10 m uzakta.'),
    m(`Kare hızı ≥ ${enAzFps}`, Number.isFinite(fps) ? fps >= enAzFps - 2 : null, test === 'cmj' ? 'Kamerayı 60 kare/sn yap.' : '30 ya da 60 kare/sn.'),
  ];
  return { liste, hazir: liste.every((x) => x.durum === 'yesil'), fps: Number.isFinite(fps) ? Math.round(fps) : null };
}

/** En yüksek hız (m/sn): ~0,4 sn'lik pencerede konuma doğru uydurulur; tek karenin titremesi hız sayılmaz. */
function enYuksekHiz(m, bas, son, pencere) {
  let en = NaN;
  for (let i = bas; i <= son; i++) {
    const p = []; for (let j = i; j <= son && m[j].t - m[i].t <= pencere + 1e-6; j++) p.push(m[j]);
    if (p.length < 5 || p[p.length - 1].t - p[0].t < 0.8 * pencere) continue;
    const to = p.reduce((a, q) => a + q.t, 0) / p.length, d0 = p.reduce((a, q) => a + q.d, 0) / p.length;
    const e = p.reduce((a, q) => a + (q.t - to) * (q.d - d0), 0) / p.reduce((a, q) => a + (q.t - to) ** 2, 0);
    if (!(e <= en)) en = e;
  }
  return en;
}

/* ───────────── SPRINT ─────────────
 * huniler: [{ m: 0, x }, { m: 10, x }, ...] — sahaya konan huni/çizgilerin ekrandaki x'i (bir kez dokunarak).
 * Ölçek = piksel/metre iki uç huniden. Konum = kalça ortası (gövde), çizgiyi geçtiği an kareler arası
 * doğrusal aradeğerle bulunur. Başlangıç: 'hareket' (durarak başla, ilk hareket anı) ya da 'cizgi'
 * (fotosel gibi, başlangıç çizgisini geçiş). */
export function sprintOlc(kareler, huniler, { baslangic = 'hareket', enAzHiz = 2, enCokHiz = 11 } = {}) {
  const h = [...(huniler || [])].sort((a, b) => a.m - b.m);
  if (h.length < 2) return { gecerli: false, neden: 'En az iki huni (başlangıç ve bitiş) gerekli.' };
  const pxM = Math.abs(h[h.length - 1].x - h[0].x) / (h[h.length - 1].m - h[0].m);
  if (!(pxM > 0)) return { gecerli: false, neden: 'Huniler ekranda aynı yerde; ölçek çıkmadı.' };
  const yon = Math.sign(h[h.length - 1].x - h[0].x);
  const P = kareler.filter((k) => k && k.n).map((k) => ({ t: k.t / 1000, x: ortaX(k.n, KALCA) })).filter((p) => Number.isFinite(p.x));
  if (P.length < 10) return { gecerli: false, neden: 'Sporcu yeterince görünmedi.' };
  const dt = 1 / kareHizi(kareler);
  // metre cinsinden, başlangıç hunisinden ileri doğru konum
  const m = P.map((p) => ({ t: p.t, d: ((p.x - h[0].x) * yon) / pxM }));
  const gecis = (hedef, bas = 0) => {
    for (let i = Math.max(1, bas); i < m.length; i++) {
      // Boş kadrajda model başka bir şeyi sporcu sanıp zıplayabilir: insanın gidemeyeceği adım geçiş değildir.
      if (m[i].d - m[i - 1].d > 1.5 * enCokHiz * (m[i].t - m[i - 1].t) + 0.3) continue;
      if (m[i - 1].d < hedef && m[i].d >= hedef) {
        if (m[i].t - m[i - 1].t > 3 * dt) return null; // arada kare kaybı: tahmin etme
        const u = (hedef - m[i - 1].d) / (m[i].d - m[i - 1].d);
        return { t: m[i - 1].t + u * (m[i].t - m[i - 1].t), i };
      }
    }
    return null;
  };
  let t0, i0;
  if (baslangic === 'cizgi') {
    const g = gecis(0); if (!g) return { gecerli: false, neden: 'Başlangıç çizgisi geçişi görülmedi.' };
    t0 = g.t; i0 = g.i;
  } else {
    // ilk hareket: 0,15 m'lik ilerleme eşiğini aşan ilk an, oradan geriye durgun son kareye
    const dur = medyan(m.slice(0, 5).map((p) => p.d));
    let j = m.findIndex((p) => p.d - dur > 0.15);
    if (j < 1) return { gecerli: false, neden: 'Başlangıçta duruş görülmedi; sporcu kadraja hareketsiz girmeli.' };
    // durgunluk gürültüsü: ilk karelerdeki adım oynaması; eşik en az 0,05 m/sn
    const gurultu = 3 * medyan(m.slice(1, j).map((p, k) => Math.abs(p.d - m[k].d)));
    const esik = Math.max(0.05 * dt, Number.isFinite(gurultu) ? gurultu : 0);
    while (j > 0 && m[j].d - m[j - 1].d > esik) j--;
    t0 = m[j].t; i0 = j;
  }
  const araSureler = [];
  let son = i0;
  for (const hu of h.slice(1)) {
    const g = gecis(hu.m, son);
    if (!g) return { gecerli: false, neden: `${hu.m} m çizgisi geçişi görülmedi (kadraj dışı ya da kare kaybı).` };
    araSureler.push({ m: hu.m, sn: y2(g.t - t0) });
    son = g.i;
  }
  const toplam = araSureler[araSureler.length - 1].sn;
  const mesafe = h[h.length - 1].m - h[0].m;
  const hiz = mesafe / toplam;
  if (hiz > enCokHiz || hiz < enAzHiz) return { gecerli: false, neden: `Hız ${y2(hiz, 1)} m/sn bu hareket için olası değil; huni yerlerini kontrol et.` };
  // olay başına ±yarım kare; hareket başlangıcı eşik nedeniyle ±1 kare
  const pay = y2(dt * (baslangic === 'hareket' ? 1.5 : 1), 3);
  const tepe = enYuksekHiz(m, i0, son, Math.min(0.4, toplam / 2));
  // km/sa: ölçek hunilerin gerçek aralığından gelir; hunisiz hiçbir ölçümde mutlak hız verilmez.
  const hizlar = { ort: y2(3.6 * hiz, 1), aralik: [y2(3.6 * mesafe / (toplam + pay), 1), y2(3.6 * mesafe / Math.max(0.01, toplam - pay), 1)], en: tepe >= hiz * 0.98 && tepe <= enCokHiz * 1.2 ? y2(3.6 * tepe, 1) : null };
  return { gecerli: true, hizlar, test: `${baslangic === 'cizgi' ? 'gecis' : 'sprint'}_${mesafe}`, sure: toplam, araSureler, belirsizlik: pay, aralik: [y2(toplam - pay), y2(toplam + pay)], fps: Math.round(1 / dt) };
}

/* ───────────── AKTİF SIÇRAMA (CMJ) ─────────────
 * Ayak (bilek+topuk+parmak) yüksekliği izlenir. Duruş tabanı = ilk karelerin ortancası.
 * Uçuş: ayak tabandan vücut boyunun %3'ünden fazla yukarıda. Kalkış ve iniş eşiği geçiş anından
 * aradeğerle bulunur. Yükseklik = g·T²/8. En uzun uçuş alınır. */
export function cmjOlc(kareler) {
  const k = kareler.filter((q) => q && q.n);
  const fps = kareHizi(kareler);
  if (k.length < 15) return { gecerli: false, neden: 'Yeterli kare yok.' };
  if (fps < 48) return { gecerli: false, neden: `Kare hızı ${Math.round(fps)}; sıçrama için 60 kare/sn gerekli.` };
  const dt = 1 / fps;
  const S = k.map((q) => ({ t: q.t / 1000, y: ortaY(q.n, AYAK), boy: ortaY(q.n, AYAK) - (gor(q.n[BURUN]) ? q.n[BURUN][1] : NaN) }));
  const taban = medyan(S.slice(0, Math.max(5, Math.round(0.3 * fps))).map((s) => s.y));
  const boy = medyan(S.map((s) => s.boy));
  if (!Number.isFinite(taban) || !(boy > 0.1)) return { gecerli: false, neden: 'Ayaklar ya da baş görünmüyor.' };
  // İki eşik: uçuşu YAKALAMAK için boyun %3'ü (gürültüye kanmaz), kalkış/iniş ANINI bulmak için
  // duruştaki oynamanın 3 katı (en az boyun %0,5'i). Tek eşik uçuşu kısa ölçerdi.
  const durus = S.slice(0, Math.max(5, Math.round(0.3 * fps))).map((s) => Math.abs(s.y - taban));
  const yakala = taban - 0.03 * boy, kenar = taban - Math.max(0.005 * boy, 3 * medyan(durus) || 0);
  const kesis = (a, b, e) => a.t + ((e - a.y) / (b.y - a.y)) * (b.t - a.t);
  const ucus = [];
  for (let i = 1; i < S.length; i++) {
    if (!(S[i - 1].y >= yakala && S[i].y < yakala)) continue;
    let k0 = i; while (k0 > 0 && Number.isFinite(S[k0 - 1].y) && S[k0 - 1].y < kenar) k0--;
    let k1 = i; while (k1 < S.length - 1 && Number.isFinite(S[k1 + 1].y) && S[k1 + 1].y < kenar) k1++;
    if (k0 < 1 || k1 >= S.length - 1 || !(S[k0].y < kenar)) continue;
    ucus.push([kesis(S[k0 - 1], S[k0], kenar), kesis(S[k1], S[k1 + 1], kenar)]);
    i = k1;
  }
  const en = ucus.map(([a, b]) => b - a).filter((T) => T >= 0.15 && T <= 1.0).sort((a, b) => b - a)[0];
  if (!en) return { gecerli: false, neden: 'Kalkış ve iniş görülmedi (ya da süre insan için olası değil).' };
  const h = (T) => (G * T * T) / 8 * 100; // cm
  const pay = dt; // kalkış ±½ kare + iniş ±½ kare
  return {
    gecerli: true, test: 'cmj', ucusSn: y2(en, 3), yukseklik: y2(h(en), 1),
    aralik: [y2(h(Math.max(0, en - pay)), 1), y2(h(en + pay), 1)], fps: Math.round(fps), denemeSayisi: ucus.length,
  };
}

/* ───────────── SAYFA İÇİN TEK GİRİŞ ─────────────
 * analizEt ile aynı biçimde sonuç döner (AIScreen ve aiSeansKurallari değişmeden kullanır).
 * Aynı kare iki kez okunduysa (video 30 kare/sn, adım 1/60) ikincisi atılır: kare hızı yalan söylemesin. */
export function futbolSonuc(kareler, h, ortam = {}) {
  const tek = kareler.filter((k, i) => !(i > 0 && k.f !== undefined && k.f < 0.05));
  const sure = tek.length > 1 ? (tek[tek.length - 1].t - tek[0].t) / 1000 : 0;
  // Koşan sporcu kadraja girer ve çıkar: vücut denetimi yalnız hunilerin arasındaki karelere bakar.
  // Aradaki kayıp kareyi sprintOlc ayrıca reddeder.
  const hx = (h.huniler || []).map((q) => q.x), icte = h.futbol === 'sprint' && hx.length > 1
    ? tek.filter((k) => { const x = k.n ? ortaX(k.n, KALCA) : NaN; return x >= Math.min(...hx) && x <= Math.max(...hx); }) : tek;
  const kontrol = cekimKontrol(icte, ortam, h.futbol);
  const kalite = { sure: y2(sure, 1), kareHizi: kontrol.fps || 0, gorunurluk: Math.round(100 * tek.filter((k) => k.n).length / Math.max(1, tek.length)) };
  const bos = (neden) => ({ gecerli: false, neden, sayac: 0, metrikler: [], oneriler: [], kalite, kontrol: kontrol.liste });
  const kirmizi = kontrol.liste.filter((x) => x.durum === 'kirmizi');
  if (kirmizi.length) return bos('Çekim koşulları uygun değil: ' + kirmizi.map((x) => `${x.ad} — ${x.ipucu}`).join(' '));
  const r = h.futbol === 'cmj' ? cmjOlc(tek) : sprintOlc(tek, h.huniler, { baslangic: h.baslangic, enAzHiz: h.enAzHiz, enCokHiz: h.enCokHiz });
  if (!r.gecerli) return bos(r.neden);
  const uyari = kontrol.liste.filter((x) => x.durum === 'bilinmiyor').map((x) => `${x.ad} denetlenemedi.`);
  if (h.futbol === 'cmj') {
    return { gecerli: true, neden: null, sayac: r.yukseklik, sayacBirim: 'cm', uyari, kalite, oneriler: [], kontrol: kontrol.liste, aralik: r.aralik,
      metrikler: [{ k: 'cmj', ad: 'Sıçrama yüksekliği', deger: r.yukseklik, birim: 'cm' }, { k: 'ucus', ad: 'Uçuş süresi', deger: r.ucusSn, birim: 'sn' },
        { k: 'alt', ad: 'Aralık alt', deger: r.aralik[0], birim: 'cm' }, { k: 'ust', ad: 'Aralık üst', deger: r.aralik[1], birim: 'cm' }] };
  }
  return { gecerli: true, neden: null, sayac: r.sure, sayacBirim: 'sn', uyari, kalite, oneriler: [], kontrol: kontrol.liste, aralik: r.aralik,
    metrikler: [{ k: r.test, ad: `${r.test.split('_')[1]} m süre`, deger: r.sure, birim: 'sn' },
      { k: 'hiz_ort', ad: 'Ortalama hız', deger: r.hizlar.ort, birim: 'km/sa' }, ...(r.hizlar.en ? [{ k: 'hiz_en', ad: 'En yüksek hız', deger: r.hizlar.en, birim: 'km/sa' }] : []),
      { k: 'hiz_alt', ad: 'Hız aralığı alt', deger: r.hizlar.aralik[0], birim: 'km/sa' }, { k: 'hiz_ust', ad: 'Hız aralığı üst', deger: r.hizlar.aralik[1], birim: 'km/sa' }, { k: 'pay', ad: 'Belirsizlik ±', deger: r.belirsizlik, birim: 'sn' },
      ...r.araSureler.slice(0, -1).map((a) => ({ k: `ara_${a.m}`, ad: `${a.m} m ara süre`, deger: a.sn, birim: 'sn' }))] };
}
