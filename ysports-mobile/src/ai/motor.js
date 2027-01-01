/**
 * AI analiz motoru — saf hesap, bağımlılık yok.
 *
 * Aynı kod iki yerde çalışır: Node testlerinde ve telefondaki analiz sayfasında (WebView).
 * Hermes fonksiyon kaynağını veremediği için sayfaya METİN olarak gömülür:
 *   node src/ai/uret.mjs   →  motorKaynak.uretilmis.js   (motor.test.mjs eşitliği denetler)
 *
 * GİRDİ  kareler: [{ t: ms, n: 33×[x, y, güven], w: 33×[x, y, z] }]
 *        n: görüntü; x en-boy oranıyla çarpılmış, birim = kare yüksekliği, y AŞAĞI artar
 *        w: MediaPipe dünya koordinatı (kalça merkezli) — açılar buradan, kamera açısına daha dayanıklı
 *        f: (yalnız video) önceki kareyle görüntü farkı 0-255 · k: (saniyede bir) karedeki bütün kişilerin n dizileri
 * ÇIKTI  { gecerli, neden, sayac, metrikler: [{ k, ad, deger, birim }], oneriler, kalite }
 *
 * Tek kameradan km/s, metre, Newton ÇIKMAZ. Uzunluk birimi "gövde boyu"dur (omuz–kalça arası).
 */
const HZ = 30;
const EKLEM = {
  diz: [[23, 25, 27], [24, 26, 28]],
  kalca: [[11, 23, 25], [12, 24, 26]],
  dirsek: [[11, 13, 15], [12, 14, 16]],
  omuz: [[13, 11, 23], [14, 12, 24]],
};
const orta = (a, b) => a.map((v, i) => (v + b[i]) / 2);
const uzak = (a, b) => Math.hypot(...a.map((v, i) => v - b[i]));
const medyan = (d) => { const s = d.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[s.length >> 1] : NaN; };
const dilim = (d, p) => { const s = d.filter(Number.isFinite).sort((a, b) => a - b); return s.length ? s[Math.min(s.length - 1, Math.floor(p * s.length))] : NaN; };
const ort = (d) => { const s = d.filter(Number.isFinite); return s.length ? s.reduce((a, b) => a + b, 0) / s.length : NaN; };
const sapma = (d) => { const m = ort(d); return Math.sqrt(ort(d.map((x) => (x - m) ** 2))); };
const yuvarla = (x, h = 0) => Math.round(x * 10 ** h) / 10 ** h;

function aci(a, b, c) {
  const u = a.map((v, i) => v - b[i]), v = c.map((x, i) => x - b[i]);
  const p = u.reduce((t, x, i) => t + x * v[i], 0) / (Math.hypot(...u) * Math.hypot(...v) + 1e-9);
  return Math.acos(Math.max(-1, Math.min(1, p))) * 180 / Math.PI;
}

/** Kareleri 30 Hz'e çeker. Telefonun hızı değişse de aynı hareket aynı sonucu verir. 0,35 sn'den uzun boşluk doldurulmaz. */
function esitle(kareler) {
  const k = kareler.filter((f) => f && f.n);
  if (k.length < 5) return [];
  const cikti = [], t0 = k[0].t, son = k[k.length - 1].t;
  let j = 0;
  const kar = (A, B, u) => A.map((p, i) => p.map((v, e) => v + (B[i][e] - v) * u));
  for (let t = t0; t <= son; t += 1000 / HZ) {
    while (j < k.length - 2 && k[j + 1].t < t) j++;
    const a = k[j], b = k[j + 1], u = Math.max(0, Math.min(1, (t - a.t) / Math.max(1, b.t - a.t)));
    cikti.push(b.t - a.t > 350 ? null : { n: kar(a.n, b.n, u), w: kar(a.w, b.w, u) });
  }
  return cikti;
}

function yumusat(d, pencere = 5) {
  const y = pencere >> 1;
  const m = d.map((v, i) => (Number.isFinite(v) ? medyan(d.slice(Math.max(0, i - 1), i + 2)) : NaN));
  return m.map((v, i) => (Number.isFinite(v) ? ort(m.slice(Math.max(0, i - y), i + y + 1)) : NaN));
}

/** Gövde boyu (görüntüde), zaman içinde yumuşak: sporcu yaklaşıp uzaklaşınca ölçü bozulmasın. */
function olcekler(K) {
  const g = K.map((f) => (f ? uzak(orta(f.n[11], f.n[12]).slice(0, 2), orta(f.n[23], f.n[24]).slice(0, 2)) : NaN));
  const genel = dilim(g, 0.8);
  return g.map((_, i) => Math.max(dilim(g.slice(Math.max(0, i - 45), i + 46), 0.8) || genel, genel * 0.3));
}

const GEREKEN = {
  diz: [[23, 25, 27], [24, 26, 28]], kalca: [[11, 23, 25], [12, 24, 26]],
  dirsek: [[11, 13, 15], [12, 14, 16]], omuz: [[13, 11, 23], [14, 12, 24]],
  bilekY: [[11, 15], [12, 16]], ayakY: [[23, 27], [24, 28]],
  kalcaY: [[23, 24]], govde: [[11, 12, 23, 24]], govdeYan: [[11, 12, 23, 24]],
  ayakAcik: [[27, 28]], ayakFark: [[27, 28]], bacakAcisi: [[25, 26, 27, 28]],
};

/** Adlandırılmış sinyaller. taraf: 0 sol, 1 sağ. */
function sinyal(K, olcek, ad, taraf = 0) {
  const nok = GEREKEN[ad][taraf] || GEREKEN[ad][0];
  const ham = K.map((f, i) => {
    if (!f || nok.some((p) => f.n[p][2] < 0.35)) return NaN;
    const { n, w } = f, s = olcek[i];
    if (EKLEM[ad]) return aci(...EKLEM[ad][taraf].map((p) => w[p]));
    if (ad === 'bilekY') return (n[11 + taraf][1] - n[15 + taraf][1]) / s;     // + = omuzdan yukarı
    if (ad === 'ayakY') return (n[23 + taraf][1] - n[27 + taraf][1]) / s;      // büyüdükçe ayak kalkar
    if (ad === 'kalcaY') return -(n[23][1] + n[24][1]) / 2 / s;                // büyüdükçe kalça yükselir
    if (ad === 'ayakAcik') return uzak(n[27].slice(0, 2), n[28].slice(0, 2)) / s;
    if (ad === 'ayakFark') return (n[27][1] - n[28][1]) / s;
    if (ad === 'bacakAcisi') return aci(w[27], orta(w[23], w[24]), w[28]);
    const o = orta(n[11], n[12]), h = orta(n[23], n[24]);
    const egim = Math.atan2(o[0] - h[0], h[1] - o[1]) * 180 / Math.PI;         // 0 = dik
    return ad === 'govdeYan' ? egim : Math.abs(egim);
  });
  return yumusat(ham, 5);
}
const doluluk = (d) => (d.length ? d.filter(Number.isFinite).length / d.length : 0);

/** Dönüş noktaları: `esik` kadar geri dönülmeden tepe/dip sayılmaz (titreme sayımı şişirmesin). */
function donusler(d, esik) {
  const cikti = [];
  let yon = 0, enB = -Infinity, enK = Infinity, iB = 0, iK = 0;
  d.forEach((v, i) => {
    if (!Number.isFinite(v)) return;
    if (v > enB) { enB = v; iB = i; }
    if (v < enK) { enK = v; iK = i; }
    if (yon >= 0 && enB - v >= esik) { if (yon || iB > iK) cikti.push({ i: iB, v: enB, tepe: true }); yon = -1; enK = v; iK = i; enB = v; iB = i; }
    else if (yon <= 0 && v - enK >= esik) { if (yon || iK > iB) cikti.push({ i: iK, v: enK, tepe: false }); yon = 1; enB = v; iB = i; enK = v; iK = i; }
  });
  return cikti;
}

/** Tekrar olayları. İkinci geçiş eşiği hareketin kendi genliğine uydurur. */
function olaylar(d, { genlik, yon = 'yukari', enAz = 0.3 }) {
  const bul = (e) => donusler(d, e);
  let n = bul(genlik);
  const fark = n.slice(1).map((x, k) => Math.abs(x.v - n[k].v));
  if (fark.length > 2) n = bul(Math.max(genlik, 0.4 * medyan(fark)));
  const cikti = [];
  n.forEach((x, k) => {
    if (x.tepe !== (yon === 'yukari')) return;
    const o = cikti[cikti.length - 1];
    if (o && (x.i - o.i) / HZ < enAz) { if (yon === 'yukari' ? x.v > o.v : x.v < o.v) Object.assign(o, { i: x.i, v: x.v }); return; }
    // Hareket sayılsın diye genlik kadar GERİ dönülmüş olmalı; donusler bunu tepeyi onaylarken zaten arar.
    cikti.push({ i: x.i, v: x.v, once: n[k - 1], sonra: n[k + 1] });
  });
  return cikti;
}

/** Sinyalin ana periyodu (sn) — sayımdan bağımsız ikinci yöntem, güven denetimi için. */
function anaPeriyot(d, enAz, enCok) {
  const m = ort(d), x = d.map((v) => (Number.isFinite(v) ? v - m : 0));
  const r = (g) => { let t = 0; for (let i = g; i < x.length; i++) t += x[i] * x[i - g]; return t / (x.length - g); };
  const r0 = r(0) || 1e-9, ilk = Math.max(2, Math.floor(enAz * HZ)), son = Math.min(x.length >> 1, Math.ceil(enCok * HZ));
  const c = []; for (let g = ilk; g <= son; g++) c.push(r(g) / r0);
  const enIyi = Math.max(...c);
  for (let i = 1; i < c.length - 1; i++) if (c[i] >= c[i - 1] && c[i] >= c[i + 1] && c[i] > 0.8 * enIyi && c[i] > 0.25) return (ilk + i) / HZ;
  return NaN;
}

const M = (k, ad, deger, birim = '', h = 0) => ({ k, ad, deger: yuvarla(deger, h), birim });
const aralikSn = (o, enCok = 6) => o.slice(1).map((x, k) => (x.i - o[k].i) / HZ).filter((s) => s <= enCok);
function ritim(araliklar) {
  if (araliklar.length < 3) return [];
  return [M('ritim', 'Ritim tutarlılığı', Math.max(0, 100 - 100 * sapma(araliklar) / ort(araliklar)), '%')];
}
function tarafMetrik(L, R) {
  return [M('sol', 'Sol', L), M('sag', 'Sağ', R)];
}
/** Setin ilk üçte biri ile son üçte biri arasındaki değişim (%): eksi = yavaşladı. Az tekrarda söylenmez. */
function sonBolum(dizi, ad = 'Son bölümde hız') {
  const d = (dizi || []).filter((v) => Number.isFinite(v) && v > 0), n = Math.floor(d.length / 3);
  if (n < 3) return [];
  const a = d.slice(0, n), b = d.slice(-n), f = 100 * (ort(b) - ort(a)) / ort(a);
  // Tekrarlar arası doğal oynamadan küçük fark yorulma değildir.
  const oynama = 100 * Math.sqrt((sapma(a) ** 2 + sapma(b) ** 2) / n) / ort(a);
  return Math.abs(f) > 2 * oynama ? [M('son_bolum', ad, f, '%')] : [M('son_bolum', ad, 0, '%')];
}
const TARAF_AD = { diz: 'Diz', kalca: 'Kalça', dirsek: 'Dirsek', omuz: 'Kol–gövde', govde: 'Gövde eğimi', ayakAcik: 'Ayak açıklığı', bacakAcisi: 'Bacak açıklığı' };

/** Olay anlarında açı örneği: ortalama + tekrarlar arası oynama. */
function ornekle(K, olcek, liste, ad, taraf) {
  const d = [sinyal(K, olcek, ad, taraf ?? 0)];
  if (GEREKEN[ad][1] && taraf == null) d.push(sinyal(K, olcek, ad, 1));
  const v = liste.map((o) => ort(d.map((x) => x[o.i])));
  return { ort: ort(v), oynama: sapma(v) };
}

const TURLER = {
  /** Tekrar eden hareket: kulaç, pedal, squat, dripling, çekiş… */
  dongu(K, S, p) {
    const cift = !!GEREKEN[p.sinyal][1];
    const d = cift ? [0, 1].map((t) => sinyal(K, S, p.sinyal, t)) : [sinyal(K, S, p.sinyal)];
    let L = [], R = [], tum, ana;
    if (p.ikiYon) {
      // Yandan çekimde model iki bacağı karıştırır: ayakların yükseklik farkının iki ucu da birer adımdır. Uç, gerçekten o ayağın havada olduğu yer olmalı.
      [ana] = d;
      L = olaylar(ana, { ...p, yon: 'asagi' }).filter((o) => o.v < -p.genlik / 2);
      R = olaylar(ana, { ...p, yon: 'yukari' }).filter((o) => o.v > p.genlik / 2);
      tum = [...L, ...R].sort((x, y) => x.i - y.i);
    } else if (cift && p.taraf === 'ayri') {
      [L, R] = d.map((x) => (doluluk(x) > 0.4 ? olaylar(x, p) : []));
      tum = [...L, ...R].sort((a, b) => a.i - b.i);
      ana = L.length >= R.length ? d[0] : d[1];
    } else {
      // Yandan çekimde uzak taraf gizlenir: iki taraf da görünüyorsa ortalama, yoksa iyi görünen taraf.
      const g = d.map(doluluk);
      ana = cift && Math.abs(g[0] - g[1]) < 0.15 ? d[0].map((v, i) => ort([v, d[1][i]])) : d[g[1] > g[0] ? 1 : 0];
      tum = olaylar(ana, p);
      // Tek kolla ya da sırayla yapılan tekrar ortalamada yarıya iner: kolları ayrı say, aynı anda bükülen iki kolu bir tekrar bil.
      if (!tum.length && p.tekKol) {
        const iki = d.map((x) => (doluluk(x) > 0.5 ? olaylar(x, p) : []));
        ana = d[iki[1].length > iki[0].length ? 1 : 0];
        tum = iki.flat().sort((x, y) => x.i - y.i).filter((o, i, h) => !i || (o.i - h[i - 1].i) / HZ >= p.enAz);
      }
    }
    // Barfiks: tepede dirsek kameraya açık görünür, bilek omuz altında kalabilir. Tekrarı omuzun bara yaklaşması sayar, dirsek açısı yalnız raporlanır.
    if (p.barda) {
      if (medyan(K.map((f) => (f ? Math.min(f.n[15][2], f.n[16][2]) : NaN))) < 0.5) return { sayac: 0, metrikler: [], neden: 'Ellerin ve omuzların kadrajda net değil. Uzaklaş; bar ve tüm vücudun görünsün.' };
      const y = [0, 1].map((t) => sinyal(K, S, 'bilekY', t)), e = y[0].map((v, i) => ort([v, y[1][i]]));
      const uc = (a, b, f) => f(...ana.slice(Math.max(0, a), b + 1).filter(Number.isFinite));
      tum = olaylar(e, { genlik: p.barda, yon: 'asagi', enAz: p.enAz }).filter((o) => {
        const asili = Math.max(...e.slice(Math.max(0, o.i - (p.enCok || 6) * HZ), o.i).filter(Number.isFinite), -9);
        return o.v > -0.6 && asili > 0.4 && asili - o.v >= p.barda;   // önce kollar uzun asılmış olmalı; bilek çok aşağıdaysa bardan inilmiştir
      }).map((o) => {
        const a = o.once?.i ?? Math.max(0, o.i - HZ), b = o.sonra?.i ?? Math.min(K.length - 1, o.i + HZ);
        return { i: o.i, v: uc(a, b, Math.min), once: { i: a, v: uc(a, o.i, Math.max) }, sonra: { i: b, v: uc(o.i, b, Math.max) } };
      });
    }
    // Kanoda kollar sırayla kalkar. İki kol aynı anda kalkıyor görünüyorsa bilekler gövdenin arkasındadır (arkadan çekim): sayı uydurma.
    if (p.sirayla && L.length && R.length && L.filter((a) => R.some((b) => Math.abs(a.i - b.i) < 0.2 * HZ)).length >= 0.3 * Math.min(L.length, R.length)) return { sayac: 0, metrikler: [], neden: 'Sağ ve sol kolun ayrı ayrı seçilemiyor. Tam önden, iki elin de görünecek şekilde yeniden çek.' };
    // Eklem bu açıya kadar bükülmediyse tekrar değil titremedir (yandan çekilmeyen ıstakada dirsek hep düz okunur).
    if (p.enDar) {
      const dar = (o) => Math.min(o.v, o.once?.v ?? 999, o.sonra?.v ?? 999) <= p.enDar, vardi = tum.length;
      [L, R, tum] = [L, R, tum].map((l) => l.filter(dar));
      if (vardi && !tum.length) return { sayac: 0, metrikler: [], neden: 'Kolun ya da bacağın net görünmüyor. Telefonu tam yandan koy, tüm vücudun görünsün.' };
    }
    if (doluluk(ana) < 0.5) return { sayac: 0, metrikler: [], neden: 'Bu hareket için gereken eklemler kadrajda değil. Uzaklaş; tüm vücudun görünsün.' };
    // Eller yukarıda değilse kol bükülmesi tekrar değildir.
    if (p.elUstte) { const y = [0, 1].map((t) => sinyal(K, S, 'bilekY', t)); tum = tum.filter((o) => Math.max(...y.map((d) => ort(d.slice(Math.max(0, o.i - 5), o.i + 6))).filter(Number.isFinite), -9) > p.elUstte); }
    // Yerinde hamle (split): ayaklar hiç kapanmaz, tekrar dizden okunur. Ayaklar yan yanaysa squat'tır, sayılmaz.
    if (!tum.length && p.yedek) { const a = sinyal(K, S, p.sinyal), r = TURLER.dongu(K, S, p.yedek); if (medyan(a) >= p.genlik) return r; }
    const tek = p.taraf === 'ayri' ? (L.length >= R.length ? L : R) : tum;
    const ar = aralikSn(tek, p.enCok || 6), met = [M('tekrar', p.sayac || 'Tekrar', tum.length, 'adet')];
    const tempo = 60 / medyan(ar);
    if (ar.length >= 2) met.push(M('tempo', p.tempoAd || 'Tempo', tempo * (p.taraf === 'ayri' && p.tempoCift ? 2 : 1), p.tempoBirim || 'tekrar/dk'));
    met.push(...ritim(ar));
    if (p.taraf === 'ayri') met.push(...tarafMetrik(L.length, R.length));
    if (TARAF_AD[p.sinyal] && tek.length) {
      const b = p.sinyal === 'ayakAcik' ? 'gövde boyu' : '°', h = p.sinyal === 'ayakAcik' ? 1 : 0;
      const uc = tek.map((o) => o.v), karsi = tek.flatMap((o) => [o.once, o.sonra]).filter(Boolean).map((o) => o.v);
      const [ust, alt] = p.yon === 'asagi' ? [karsi, uc] : [uc, karsi];
      if (ust.length && (p.goster || 'ikisi') !== 'alt') met.push(M('ust', `${TARAF_AD[p.sinyal]} en geniş`, ort(ust), b, h));
      if (alt.length && (p.goster || 'ikisi') !== 'ust') met.push(M('alt', `${TARAF_AD[p.sinyal]} en dar`, ort(alt), b, h));
    }
    if (p.faz) {
      const o = medyan(tek.filter((e) => e.once && e.sonra).map((e) => (e.sonra.i - e.i) / Math.max(1, e.i - e.once.i)));
      if (Number.isFinite(o)) met.push(M('faz', p.faz, o, ': 1', 1));
    }
    // Her tekrarın en hızlı anı. Açı sinyalinde derece/sn, uzaklık sinyalinde gövde boyu/sn.
    const iz = p.taraf === 'ayri' && cift ? (tek === L ? d[0] : d[1]) : ana, aciMi = !!EKLEM[p.sinyal] || /^(govde|govdeYan|bacakAcisi)$/.test(p.sinyal);
    const dizi = tek.map((o) => {
      let en = NaN;
      for (let i = Math.max(1, o.once?.i ?? o.i - HZ); i < Math.min(iz.length - 1, (o.sonra?.i ?? o.i + HZ) + 1); i++) { const v = Math.abs(iz[i + 1] - iz[i - 1]) * HZ / 2; if (Number.isFinite(v) && !(v <= en)) en = v; }
      return en;
    });
    if (tek.length > 1 && Number.isFinite(ort(dizi))) met.push(M('hiz_hareket', 'Hareket hızı', ort(dizi), aciMi ? '°/sn' : 'gövde boyu/sn', aciMi ? 0 : 1));
    for (const a of p.anlik || []) {
      const x = ornekle(K, S, tum, a);
      if (Number.isFinite(x.ort)) met.push(M('an_' + a, `${TARAF_AD[a]} (o anda)`, x.ort, '°'), ...(tum.length > 2 ? [M('oyn_' + a, `${TARAF_AD[a]} oynaması`, x.oynama, '°')] : []));
    }
    const per = anaPeriyot(ana, p.enAz || 0.3, p.enCok || 6), sayimPer = medyan(ar);
    const uyum = Number.isFinite(per) && Number.isFinite(sayimPer) ? Math.min(Math.abs(per / sayimPer - 1), Math.abs(2 * per / sayimPer - 1), Math.abs(per / sayimPer / 2 - 1)) : NaN;
    return { sayac: tum.length, metrikler: met, dizi, uyumsuz: tum.length > 4 && uyum > 0.25,
      eksik: p.taraf === 'ayri' && !p.tekTaraf && Math.max(L.length, R.length) > 3 && Math.min(L.length, R.length) < 0.4 * Math.max(L.length, R.length) ? 'Bir taraf neredeyse hiç görünmedi; toplam sayı eksik olabilir. Biraz daha çaprazdan çek.'
        : doluluk(ana) < 0.85 ? 'Gereken eklemler bazı karelerde kadrajdan çıktı; sayı eksik olabilir.' : null };
  },

  /** Ani uzanma: yumruk, tekme, smaç, atış. Kol/bacak hem HIZLANMALI hem UZANMALI. */
  vurus(K, S, p) {
    const [kok, uc] = p.uc === 'ayak' ? [23, 27] : [11, 15];
    const gorunen = [0, 0];
    // Arkadan çekimde model sağ ve sol omzu yer değiştirir; hangi elin attığı bilinemez.
    if (p.omuzdan) {
      const yon = K.map((f, i) => (f ? (f.n[11][0] - f.n[12][0]) / S[i] : 0)).filter((v) => Math.abs(v) > 0.3).map(Math.sign);
      if (yon.filter((v, i) => i && v !== yon[i - 1]).length > 2) return { sayac: 0, metrikler: [], neden: 'Sağ ve sol kolun ayrı ayrı seçilemiyor. Tam yandan, tüm vücudun görünecek şekilde yeniden çek.' };
    }
    const taraf = [0, 1].map((t) => {
      const goreli = K.map((f) => {
        if (!f || f.n[uc + t][2] < 0.35 || f.n[kok + t][2] < 0.35) return null;
        const g = uzak(orta(f.w[11], f.w[12]), orta(f.w[23], f.w[24])) || 1;
        return f.w[uc + t].map((v, e) => (v - f.w[kok + t][e]) / g);
      });
      gorunen[t] = goreli.filter(Boolean).length / Math.max(1, K.length);
      const hiz = yumusat(goreli.map((v, i) => { const a = goreli[i - 1], b = goreli[i + 1]; return a && b ? uzak(a, b) * HZ / 2 : NaN; }), 3);
      // Ölçü kolun uzunluğu değil, elin/ayağın dinlenme yerinden (gard, yanda duran kol) uzaklaşmasıdır:
      // düz kolla savrulan raket ya da smaçta kol boyu hiç değişmez.
      const dur = [0, 1, 2].map((e) => medyan(goreli.map((v) => (v ? v[e] : NaN))));
      // omuzdan (olta): el omuz yanından öne açılır ve önde kalabilir; son atış için geri dönüş beklenmez (sondaki 0). Derinlik tahmini burada güvenilmez, görüntüdeki el–omuz uzaklığı kullanılır.
      const uz = yumusat(goreli.map((v, i) => (v ? (p.omuzdan ? uzak(K[i].n[uc + t].slice(0, 2), K[i].n[kok + t].slice(0, 2)) / S[i] : uzak(v, dur)) : NaN)), 3);
      const y = sinyal(K, S, p.uc === 'ayak' ? 'ayakY' : 'bilekY', t);
      return olaylar(p.omuzdan ? [...uz, 0] : uz, { genlik: p.genlik, enAz: p.enAz || 0.25 }).map((o) => {
        const h = hiz.slice(Math.max(0, p.omuzdan && o.once ? Math.min(o.once.i, o.i - 12) : o.i - 12), o.i + 13).filter(Number.isFinite);
        return { ...o, t, hiz: h.length ? Math.max(...h) : 0, y: p.omuzdan ? Math.max(...y.slice(Math.max(0, Math.min(o.once?.i ?? o.i, o.i - HZ)), o.i + 1).filter(Number.isFinite), -9) + p.omuzdan : y[o.i] };   // atış biterken el aşağıdadır; başlangıçtaki yüksekliğe bakılır
      }).filter((o) => o.hiz >= p.hiz && (!p.ustte || o.y > 0) && (p.enAlt == null || o.y > p.enAlt));   // enAlt: ayak yerdeyse adımdır, tekme değil
    });
    // Görünmeyen kol/bacak sıfır vuruş demek değildir: sayı eksik çıkar, bunu söylemeden sonuç verme.
    const uzuv = p.uc === 'ayak' ? 'Ayakların' : 'Ellerin';
    if (Math.max(...gorunen) < 0.6) return { sayac: 0, metrikler: [], neden: `${uzuv} seçilemiyor. Işığı arkana değil önüne al, tüm vücudun kadraja girsin.` };
    const eksik = Math.min(...gorunen) < 0.5 ? `${uzuv} biri çoğu karede görünmedi; o tarafın sayısı eksik.` : null;
    // Raket tek eldedir: en hızlı vuran el sayılır, denge için oynayan öteki kol sayılmaz.
    if (p.tekEl) { const en = taraf.map((l) => Math.max(0, ...l.map((o) => o.hiz))); taraf[en[0] > en[1] ? 1 : 0] = []; }
    // Tek vuruşta öteki kol da oynar (raket, smaç): aynı anda iki olay varsa hızlı olan sayılır.
    let tum = taraf.flat().sort((a, b) => a.i - b.i);
    tum = tum.filter((o) => !tum.some((q) => q !== o && q.t !== o.t && Math.abs(q.i - o.i) < (p.birlikte ?? 0.2) * HZ && (q.hiz > o.hiz || (q.hiz === o.hiz && q.t < o.t))));
    // Hazırlık ve kolu indirme atış değildir: en hızlı atışın onda üçünden yavaşı sayılmaz.
    if (p.hizOrani) { const en = Math.max(0, ...tum.map((o) => o.hiz)); tum = tum.filter((o) => o.hiz >= p.hizOrani * en); }
    // Bacak havada beklerken ya da iki bacak karışınca tek tekme çoğalmasın: ayak yere inmeden yenisi sayılmaz.
    if (p.enAlt != null) {
      const y = [0, 1].map((t) => sinyal(K, S, 'ayakY', t)), iner = K.map((_, i) => y.every((d) => !(d[i] > p.enAlt - 0.2))), yerde = iner.map((_, i) => i > 3 && iner.slice(i - 4, i + 1).every(Boolean));   // en az 5 kare: bir anlık karışma iniş değildir
      tum = tum.reduce((c, o) => { const b = c[c.length - 1]; if (b && !yerde.slice(b.i, o.i).some(Boolean)) { if (o.y > b.y) c[c.length - 1] = o; } else c.push(o); return c; }, []);
    }
    const L = tum.filter((o) => o.t === 0).length, ar = aralikSn(tum);
    const met = [M('tekrar', p.sayac || 'Vuruş', tum.length, 'adet')];
    if (ar.length >= 2) met.push(M('tempo', 'Tempo', 60 / ort(ar), 'vuruş/dk'));
    met.push(...tarafMetrik(L, tum.length - L));
    if (tum.length) {
      met.push(M('hiz_ort', 'Hız endeksi (ortalama)', ort(tum.map((o) => o.hiz)), 'gövde boyu/sn', 1), M('hiz_en', 'Hız endeksi (en yüksek)', Math.max(...tum.map((o) => o.hiz)), 'gövde boyu/sn', 1));
      // Sol–sağ hız farkı yalnız iki taraf da yeterince vurduysa anlamlıdır.
      const th = [0, 1].map((t) => tum.filter((o) => o.t === t).map((o) => o.hiz));
      if (th.every((x) => x.length > 2)) met.push(M('hiz_sol', 'Hız endeksi (sol)', ort(th[0]), 'gövde boyu/sn', 1), M('hiz_sag', 'Hız endeksi (sağ)', ort(th[1]), 'gövde boyu/sn', 1));
      if (p.uc === 'ayak') {
        // Tekme yüksekliği: bacağın dikeyle açısı. 90° = ayak kalça hizasında.
        const a = tum.map((o) => { const f = K[o.i]; if (!f) return NaN; const v = f.w[27 + o.t].map((x, e) => x - f.w[23 + o.t][e]); return aci(v, [0, 0, 0], [0, 1, 0]); });
        met.push(M('yukseklik', 'Bacak kaldırma açısı', Math.max(...a.filter(Number.isFinite), 0), '°'));
      }
    }
    if (p.gard) {
      const g = [0, 1].map((t) => sinyal(K, S, 'bilekY', t)), v = g[0].map((x, i) => (Number.isFinite(x) && Number.isFinite(g[1][i]) ? (Math.max(x, g[1][i]) > -0.15 ? 1 : 0) : NaN));
      if (doluluk(v) > 0.3) met.push(M('gard', 'Gard yukarıda', 100 * ort(v), '%'));
    }
    for (const a of p.anlik || []) {
      const x = ornekle(K, S, tum, a);
      if (Number.isFinite(x.ort)) met.push(M('an_' + a, `${TARAF_AD[a]} (o anda)`, x.ort, '°'));
    }
    return { sayac: tum.length, metrikler: met, eksik, dizi: tum.map((o) => o.hiz) };
  },

  /** Adım: koşu, yürüyüş, paten. Yandan ve önden çekimin ikisi de olur. */
  adim(K, S) {
    const al = (e) => yumusat(K.map((f, i) => (f && f.n[27][2] > 0.35 && f.n[28][2] > 0.35 ? (f.n[27][e] - f.n[28][e]) / S[i] : NaN)), 5);
    const x = al(0), y = al(1), gen = (d) => dilim(d, 0.9) - dilim(d, 0.1);
    const yandan = gen(x) > 1.2 * gen(y), d = yandan ? x : y;
    const n = donusler(d, Math.max(yandan ? 0.3 : 0.12, 0.35 * gen(d)));
    const sure = n.slice(1).map((a, k) => ({ s: (a.i - n[k].i) / HZ, t: a.tepe })).filter((a) => a.s >= 0.15 && a.s <= 1.6);
    const per = anaPeriyot(d, 0.35, 2.4), tekAdim = medyan(sure.map((a) => a.s));
    const met = [M('tekrar', 'Adım', sure.length, 'adet')];
    if (sure.length >= 4) {
      met.push(M('tempo', 'Adım sıklığı', 60 / ort(sure.map((a) => a.s)), 'adım/dk'), ...ritim(sure.map((a) => a.s)));
      const a = ort(sure.filter((q) => q.t).map((q) => q.s)), b = ort(sure.filter((q) => !q.t).map((q) => q.s));
      if (Number.isFinite(a + b)) met.push(M('fark', 'Sol–sağ adım süresi farkı', 100 * Math.abs(a - b) / ((a + b) / 2), '%'));
    }
    met.push(M('govde', 'Gövde eğimi', ort(sinyal(K, S, 'govde')), '°'));
    const kalca = [0, 1].map((t) => dilim(sinyal(K, S, 'kalca', t), 0.05)).filter(Number.isFinite);
    if (kalca.length) met.push(M('diz_kaldirma', 'Diz kaldırma', 180 - ort(kalca), '°'));
    const diz = [0, 1].map((t) => dilim(sinyal(K, S, 'diz', t), 0.95)).filter(Number.isFinite);
    if (diz.length) met.push(M('diz', 'Diz en düz', ort(diz), '°'));
    return { sayac: sure.length, metrikler: met, dizi: sure.map((a) => 1 / a.s), diziAd: 'Son bölümde adım hızı', uyumsuz: sure.length > 5 && !(Math.abs(per / 2 / tekAdim - 1) < 0.25) };
  },

  /** Sıçrama: iki ayak da yerden kesilir. Süre güvenilir, cm yaklaşık (30 kare/sn'de ±4 cm). */
  sicrama(K, S) {
    const ay = K.map((f) => (f ? Math.max(f.n[27][1], f.n[28][1]) : NaN)), ky = K.map((f) => (f ? (f.n[23][1] + f.n[24][1]) / 2 : NaN));
    const zemin = (d, i, q) => dilim(d.slice(Math.max(0, i - 45), i + 46), q);
    const kalk = ay.map((v, i) => (zemin(ay, i, 0.85) - v) / S[i]), kal = ky.map((v, i) => (zemin(ky, i, 0.6) - v) / S[i]);
    const liste = [];
    for (let i = 0; i < K.length; i++) {
      if (!(kalk[i] > 0.12 && kal[i] > 0.08)) continue;
      let a = i, b = i;
      while (b + 1 < K.length && kalk[b + 1] > 0.12) b++;
      const son = b;
      while (a > 0 && kalk[a - 1] > 0.05) a--;
      while (b + 1 < K.length && kalk[b + 1] > 0.05) b++;
      const sn = (b - a + 1) / HZ;
      if (sn >= 0.17 && sn <= 1.1) liste.push({ a, b, sn });
      i = Math.max(son, b);
    }
    const met = [M('tekrar', 'Sıçrama', liste.length, 'adet')];
    if (liste.length) {
      const en = Math.max(...liste.map((x) => x.sn));
      met.push(M('hava', 'En uzun havada kalma', en, 'sn', 2), M('yaklasik_cm', 'Sıçrama (yaklaşık, ±4 cm)', 981 * en * en / 8, 'cm'));
      if (liste.length > 2) met.push(M('hava_ort', 'Ortalama havada kalma', ort(liste.map((x) => x.sn)), 'sn', 2));
      const dz = [0, 1].map((t) => sinyal(K, S, 'diz', t));
      const inis = liste.map((x) => Math.min(...dz.flatMap((d) => d.slice(x.b, x.b + 15)).filter(Number.isFinite))).filter(Number.isFinite);
      if (inis.length) met.push(M('inis_diz', 'İnişte diz açısı', ort(inis), '°'));
    }
    return { sayac: liste.length, metrikler: met, dizi: liste.map((x) => x.sn), diziAd: 'Son bölümde havada kalma' };
  },

  /** Sabit duruş: nişan, denge, poz, plank. En uzun hareketsiz süre ve o sıradaki salınım. */
  tutus(K, S, p) {
    const nok = p.noktalar || [11, 12, 23, 24, 15, 16];
    // kayar (curling): sporcu buzda kayarken duruşunu korur; yer değiştirme değil, kalçaya göre oynama ölçülür.
    const yer = (f) => (p.kayar ? orta(f.n[23], f.n[24]) : [0, 0]), gore = (f, q) => [f.n[q][0] - yer(f)[0], f.n[q][1] - yer(f)[1]];
    const hiz = yumusat(K.map((f, i) => {
      const a = K[i - 3], b = K[i + 3];
      return f && a && b ? ort(nok.filter((q) => f.n[q][2] > 0.35).map((q) => uzak(gore(a, q), gore(b, q)) / S[i] * HZ / 6)) : NaN;
    }), 9);
    // Yay: süre, iki elin de omuz hizasında kaldığı süredir; ok alırken bekleyen kol nişan değildir. Yayın ardında kalan bilek anlık kayar: hız yerine yüksekliğin 1,2 sn'lik ortancası.
    if (p.ellerOmuzda) {
      const y = [0, 1].map((t) => K.map((f, i) => (f ? (f.n[11 + t][1] - f.n[15 + t][1]) / S[i] : NaN))), alt = y[0].map((v, i) => Math.min(v, y[1][i]));
      hiz.forEach((_, i) => { hiz[i] = medyan(alt.slice(Math.max(0, i - 18), i + 19)) > p.ellerOmuzda ? 0 : NaN; });
    }
    let en = [0, -1], bas = -1; const bloklar = [];
    hiz.concat(NaN).forEach((v, i) => {
      if (v < (p.esik || 0.3)) { if (bas < 0) bas = i; return; }
      if (bas >= 0) { if (i - bas > HZ) bloklar.push((i - bas) / HZ); if (i - bas > en[1] - en[0] + 1) en = [bas, i - 1]; bas = -1; }
    });
    const [a, b] = en, sn = Math.max(0, (b - a + 1) / HZ), met = [M('sure', p.sureAd || 'En uzun sabit duruş', sn, 'sn', 1), M('tekrar', 'Duruş (1 sn üstü)', bloklar.length, 'adet')];
    if (sn >= 1) {
      const [a0, b0] = p.ellerOmuzda && sn > 2 ? [a + 20, b - 10] : [a, b];   // yayın kalkışı ve inişi salınım değildir
      const omz = K.slice(a0, b0 + 1).map((f, i) => (f ? orta(gore(f, 11), gore(f, 12)).map((v) => v / S[a0 + i]) : [NaN, NaN]));
      met.push(M('salinim', 'Gövde salınımı', 100 * Math.hypot(sapma(omz.map((v) => v[0])), sapma(omz.map((v) => v[1]))), '% gövde boyu', 1));
      // Kamera dönerse kolların yüksekliği kayar, süre uzar: sayı verme.
      if (p.ellerOmuzda && met[met.length - 1].deger > 21) return { sayac: 0, metrikler: [], neden: 'Telefon çekim sırasında oynadı. Telefonu sabitleyip yeniden çek.' };
      met.push(...durusMetrik(K, S, a0, b0, p.acilar || ['govde']));
    }
    return { sayac: yuvarla(sn, 1), sayacBirim: 'sn', metrikler: met };
  },

  /** Hareket ederken duruş: binicilik, tırmanma, masa başı, direksiyon. */
  durus(K, S, p) {
    const met = durusMetrik(K, S, 0, K.length - 1, p.acilar || ['govde']);
    const e = sinyal(K, S, 'govdeYan');
    met.push(M('oynama', 'Gövde açısı oynaması', sapma(e), '°', 1));
    if (p.kolDuz) { const d = [0, 1].map((t) => sinyal(K, S, 'dirsek', t)); met.push(M('kol_duz', 'Kollar düz (150° üstü)', 100 * ort(d.flat().filter(Number.isFinite).map((v) => (v > 150 ? 1 : 0))), '%')); }
    return { sayac: yuvarla(K.length / HZ), sayacBirim: 'sn', metrikler: met };
  },

  /** Savuruş: golf, sopa, raket. Geriye alma : öne savurma süre oranı. */
  salinim(K, S) {
    const el = K.map((f, i) => (f ? orta(f.n[15], f.n[16]).slice(0, 2).map((v, e) => (v - orta(f.n[23], f.n[24])[e]) / S[i]) : null));
    const hiz = yumusat(el.map((v, i) => (el[i - 1] && el[i + 1] ? uzak(el[i - 1], el[i + 1]) * HZ / 2 : NaN)), 3);
    const enH = Math.max(...hiz.filter(Number.isFinite), 0), vur = [];
    if (enH > 3) hiz.forEach((v, i) => {
      if (!(v >= 0.6 * enH) || v < (hiz[i - 1] || 0) || v < (hiz[i + 1] || 0)) return;
      const o = vur[vur.length - 1];
      if (o && i - o.i < 1.5 * HZ) { if (v > o.v) Object.assign(o, { i, v }); } else vur.push({ i, v });
    });
    const oran = [], bas = [];
    for (const o of vur) {
      let ust = o.i;
      for (let i = o.i; i > Math.max(0, o.i - 1.2 * HZ); i--) if (el[i] && el[ust] && el[i][1] < el[ust][1]) ust = i;
      let b = ust; while (b > 0 && b > ust - 2.5 * HZ && !(b < ust - 5 && hiz[b] < 0.35)) b--;
      // Eller aşağıdan başlamıyorsa savuruşun başı çekimde yoktur: geri alma süresi bilinmez, oran uydurma.
      if (!el[b] || !el[ust] || el[b][1] - el[ust][1] < 0.6 || o.i - ust < 3 || ust - b < 5) continue;
      oran.push((ust - b) / (o.i - ust));
      const f = K[b], g = K[o.i]; if (f && g) bas.push(100 * uzak(f.n[0].slice(0, 2), g.n[0].slice(0, 2)) / S[o.i]);
    }
    const met = [M('tekrar', 'Savuruş', vur.length, 'adet')];
    if (vur.length) met.push(M('hiz_en', 'El hız endeksi (en yüksek)', enH, 'gövde boyu/sn', 1));
    if (oran.length) met.push(M('faz', 'Tempo (geri : ileri)', medyan(oran), ': 1', 1), M('bas', 'Baş kayması', ort(bas), '% gövde boyu'));
    if (oran.length > 2) met.push(M('oyn_faz', 'Tempo oynaması', sapma(oran), '', 1));
    return { sayac: vur.length, metrikler: met, dizi: vur.map((o) => o.v) };
  },

  /** Kendi ekseninde dönüş: pirouette, spin, dans. */
  donus(K, S) {
    const yaw = K.map((f) => (f ? Math.atan2(f.w[11][2] - f.w[12][2], f.w[11][0] - f.w[12][0]) : NaN));
    let top = 0; const bir = yaw.map((v, i) => { const o = yaw[i - 1]; if (Number.isFinite(v) && Number.isFinite(o)) { let d = v - o; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; top += d; } return top * 180 / Math.PI; });
    const n = [{ i: 0, v: 0 }, ...donusler(yumusat(bir, 5), 60), { i: bir.length - 1, v: bir[bir.length - 1] }];
    const parca = n.slice(1).map((x, k) => ({ tur: Math.abs(x.v - n[k].v) / 360, sn: (x.i - n[k].i) / HZ })).filter((x) => x.tur >= 0.9);
    const sayi = parca.reduce((t, x) => t + Math.floor(x.tur + 0.1), 0);
    const met = [M('tekrar', 'Tam dönüş', sayi, 'tur')];
    if (parca.length) met.push(M('seri', 'Art arda en çok', Math.max(...parca.map((x) => Math.floor(x.tur + 0.1))), 'tur'), M('devir', 'En hızlı seri', Math.max(...parca.map((x) => x.tur / x.sn)), 'tur/sn', 1));
    return { sayac: sayi, metrikler: met };
  },
};

function durusMetrik(K, S, a, b, acilar) {
  const met = [], kes = (d) => d.slice(a, b + 1);
  const eg = ort(kes(K).map((f) => { if (!f) return NaN; const d = Math.abs(Math.atan2(f.n[11][1] - f.n[12][1], f.n[11][0] - f.n[12][0]) * 180 / Math.PI); return Math.min(d, 180 - d); }));
  for (const q of acilar) {
    if (q === 'omuzHizasi') { met.push(M('omuz_egim', 'Omuz eğikliği', eg, '°')); continue; }
    const d = GEREKEN[q][1] ? [0, 1].map((t) => sinyal(K, S, q, t)) : [sinyal(K, S, q)];
    const v = d.map((x) => ort(kes(x)));
    if (v.length === 2 && v.every(Number.isFinite)) met.push(M(q + '_sol', `${TARAF_AD[q]} (sol)`, v[0], '°'), M(q + '_sag', `${TARAF_AD[q]} (sağ)`, v[1], '°'));
    else if (Number.isFinite(ort(v))) met.push(M(q, TARAF_AD[q], ort(v), '°'));
  }
  return met;
}

/** Yalnız ölçülene dayanan kısa öneriler. Yetenek yorumu ve sağlık tavsiyesi YOK. */
function oneriler(h, met, eksik) {
  const m = Object.fromEntries(met.map((x) => [x.k, x.deger])), o = [];
  if (m.sol != null && !h.tekTaraf && !eksik) {
    const t = m.sol + m.sag, f = Math.abs(m.sol - m.sag) / Math.max(1, t);
    if (t >= 6 && f > 0.2) o.push(`${m.sol < m.sag ? 'Sol' : 'Sağ'} tarafını daha az kullandın (${Math.min(m.sol, m.sag)} / ${Math.max(m.sol, m.sag)}). Sonraki sette o taraftan başla.`);
  }
  if (m.ritim != null && m.ritim < 80) o.push('Tekrar araların değişiyor. Sayarak ya da metronomla eşit tempo dene.');
  if (m.son_bolum <= -15) o.push(`Son tekrarlarda yavaşladın (%${-m.son_bolum}). Seti kısalt ya da araları uzat, sonra yeniden ölç.`);
  if (m.hiz_sol != null && !h.tekTaraf && Math.abs(m.hiz_sol - m.hiz_sag) / Math.max(m.hiz_sol, m.hiz_sag) > 0.2) o.push(`${m.hiz_sol < m.hiz_sag ? 'Sol' : 'Sağ'} tarafın daha yavaş. O tarafla birkaç tekrar fazla çalış.`);
  if (m.fark > 10) o.push('Sol ve sağ adım süren farklı. Aynı hızda, aynı açıdan bir kez daha çekip karşılaştır.');
  if (m.gard != null && m.gard < 70) o.push('Ellerin sık sık omuz altına iniyor. Vuruştan sonra elini çenene geri getir.');
  if (m.inis_diz > 150) o.push('İnişte dizlerin neredeyse düz. Dizini bükerek yumuşak in.');
  if (h.derinlik && m.alt > h.derinlik + 10) o.push(`En dipte ${m.alt}° ölçüldü. Rahatsa biraz daha derine inmeyi dene.`);
  if (m.salinim > 8 && m.salinim <= 25) o.push('Gövden duruş sırasında oynuyor. Nefesini sakinleştir, bakışını tek noktada tut.');
  if (m.oyn_dirsek > 15) o.push('Dirsek açın her tekrarda değişiyor. Yavaşlayıp aynı bitirişi tekrarla.');
  if (m.bas > 40) o.push('Savuruşta başın çok kayıyor. Bakışını topta tut.');
  return o.slice(0, 3);
}

/**
 * Tek kişilik, kesintisiz çekim mi? Değilse sayı farklı kişilerin karışımıdır ve GÖSTERİLMEZ.
 * Eşikler 75 dalın serbest lisanslı videosu ve doğrulanmış 8 çekimle seçildi (docs/ai_analiz/12_tek_sporcu_denetimi.md).
 */
function cekimSorunu(kareler, sure) {
  const govde = (n) => { const o = orta(n[11], n[12]), h = orta(n[23], n[24]); return [(o[0] + h[0]) / 2, (o[1] + h[1]) / 2, uzak(o.slice(0, 2), h.slice(0, 2))]; };
  const G = kareler.map((f) => (f.n ? govde(f.n) : null));
  // Sahne kesmesi: tek karede büyük fark. Kayan kamera komşu kareleri de değiştirir, o yüzden komşularla kıyaslanır.
  const F = kareler.map((f) => f.f || 0);
  // İlk ve son yarım saniye sayılmaz: videolar siyah kareyle başlayıp bitebilir.
  const icte = (f) => f.t - kareler[0].t > 500 && kareler[kareler.length - 1].t - f.t > 500;
  if (F.some((x, i) => x >= 25 && icte(kareler[i]) && x >= 4 * medyan([...F.slice(Math.max(0, i - 8), i), ...F.slice(i + 1, i + 9)]))) return { sorun: 'kesme', neden: 'Videoda sahne değişiyor. Tek sporcuyu kesmeden çek ya da videonun kesintisiz bölümünü kırpıp seç.' };
  // İkinci kişi: sporcuya yakın boyda ve ondan ayrı duran biri. Uzaktaki küçük seyirci sayılmaz.
  let bakilan = 0, kalabalik = 0;
  kareler.forEach((f, i) => {
    const a = G[i];
    if (!f.k || !a) return;
    bakilan++;
    if (f.k.map(govde).some((b) => b[2] >= 0.6 * a[2] && Math.hypot(b[0] - a[0], b[1] - a[1]) > 0.6 * Math.max(a[2], b[2]))) kalabalik++;
  });
  const cokKisi = { sorun: 'cok_kisi', neden: 'Görüntüde birden çok kişi var; kimin ölçüleceği belli değil. Kadrajda yalnız bir sporcu olacak şekilde yeniden çek.' };
  if (kalabalik >= 2 && kalabalik / bakilan >= 0.25) return cokKisi;
  // Takip bir anda başka yere atlıyorsa (bir insanın gidemeyeceği hız) başkasına geçmiştir.
  const boy = medyan(G.map((b) => (b ? b[2] : NaN)));
  let atlama = 0, o = -1;
  G.forEach((b, i) => {
    if (!b) return;
    if (o >= 0 && kareler[i].t - kareler[o].t < 250 && Math.hypot(b[0] - G[o][0], b[1] - G[o][1]) > 1.2 * Math.max(boy, b[2], G[o][2])) atlama++;
    o = i;
  });
  if (atlama >= 2 && 60 * atlama / sure >= 2.5) return { sorun: 'atlama', neden: 'Takip bir kişide kalamadı. Kadrajda yalnız bir sporcu olsun, telefonu sabitle ve biraz yaklaş.' };
  return null;
}

/** @param h hareket tanımı (aiHareketler.js): { tur, p, tekTaraf?, derinlik? } */
function analizEt(kareler, h) {
  const sure = kareler.length > 1 ? (kareler[kareler.length - 1].t - kareler[0].t) / 1000 : 0;
  const gorunen = kareler.filter((f) => f.n && [11, 12, 23, 24].filter((i) => f.n[i][2] > 0.5).length >= 3).length / Math.max(1, kareler.length);
  const kalite = { sure: yuvarla(sure, 1), kareHizi: yuvarla(kareler.length / Math.max(0.1, sure)), gorunurluk: yuvarla(100 * gorunen) };
  const bos = (neden) => ({ gecerli: false, neden, sayac: 0, metrikler: [], oneriler: [], kalite });
  if (sure < 2) return bos('Çekim çok kısa. En az 5 saniye çek.');
  if (gorunen < 0.5) return bos('Sporcu karelerin yarısından azında görünüyor. Tüm vücut kadraja girsin, ışık yeterli olsun.');
  if (kalite.kareHizi < 8) return bos('Telefon bu çekimi yeterince hızlı işleyemedi. Hareketi videoya çekip "Videodan ölç" ile dene.');
  // Bu hareketlerde az kareyle yanlış el ya da sahte vuruş sayılıyor (scripts/olcumEgitimi.mjs, 15 kare/sn): uydurma sayı yerine videodan ölçüm.
  if (h.p?.enAzKare && kalite.kareHizi < h.p.enAzKare) return bos('Bu hareket canlı ölçüm için çok hızlı. Hareketi videoya çekip "Videodan ölç" ile dene.');
  const sorun = cekimSorunu(kareler, sure);
  if (sorun) return { ...bos(sorun.neden), sorun: sorun.sorun };
  const K = esitle(kareler), S = olcekler(K);
  const r = TURLER[h.tur](K, S, h.p || {});
  const met = [...r.metrikler, ...sonBolum(r.dizi, r.diziAd)].filter((x) => Number.isFinite(x.deger));
  if (!(r.sayac > 0)) return { ...bos(r.neden || 'Bu hareket algılanmadı. Çekim açısını ve seçtiğin hareketi kontrol et.'), metrikler: [] };
  const uyari = [];
  if (h.sinir) uyari.push(h.sinir);
  if (r.eksik && !(h.tekTaraf && h.tur === 'vurus')) uyari.push(r.eksik);
  if (r.uyumsuz) uyari.push('Hareketin ritmi düzensiz; sayı yaklaşık olabilir.');
  if (kalite.kareHizi < 18 && ['vurus', 'sicrama', 'salinim'].includes(h.tur)) uyari.push('Kare hızı düşük: hızlı hareketler kaçmış olabilir. "Videodan ölç" daha doğru sayar.');
  // Bu kadar kayma bir duruşta gövdeden değil, oynayan telefondan gelir.
  if (met.some((x) => x.k === 'salinim' && x.deger > 25)) uyari.push('Telefon çekim sırasında oynamış olabilir; sabitleyip yeniden ölç.');
  if (gorunen < 0.8) uyari.push('Vücudun bazı karelerde görünmedi.');
  return { gecerli: true, neden: null, sayac: r.sayac, sayacBirim: r.sayacBirim || '', metrikler: met, oneriler: oneriler(h, met, r.eksik || h.sinir), uyari, kalite };
}

export { analizEt, donusler, esitle, aci };
