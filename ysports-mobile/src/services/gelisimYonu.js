/**
 * GELİŞİM YÖNÜ — "gelecek vaat ediyor mu?" sorusunun dürüst cevabı.
 *
 * Yetenek ya da başarı TAHMİNİ yapmaz (sözleşmemiz de yasaklar). Yalnız sporcunun kendi ölçümlerinin
 * yönünü söyler: yükseliyor, aynı, geriledi, henüz belli değil. Dayanak: docs/ai_analiz/15_hiz_ve_gelisim.md
 * Yöntem: Theil–Sen eğimi (tek kötü çekim sonucu bozmaz); değişim, ölçümün kendi oynamasından büyük olmalı.
 */
export const KOSUL = Object.freeze({ olcum: 4, gun: 14 });
const GUN = 864e5;
const medyan = (d) => { const s = [...d].sort((a, b) => a - b), n = s.length; return n ? (s[(n - 1) >> 1] + s[n >> 1]) / 2 : NaN; };

/** Boyutlar. Her hareketten boyut başına TEK ölçü alınır (ilk bulunan): aynı gelişme iki kez sayılmaz. taban: yöntemin kendi hatası, %. */
const BOYUT = [
  { id: 'hiz', ad: 'Hız', taban: 4, olculer: [[/^(sprint|gecis)_\d+$/, -1], [/^hiz_ort$/, 1], [/^hiz_en$/, 1], [/^hiz_hareket$/, 1], [/^devir$/, 1]] },
  { id: 'sicrama', ad: 'Sıçrama', taban: 6, olculer: [[/^cmj$/, 1], [/^hava$/, 1]] },
  { id: 'kontrol', ad: 'Kontrol', taban: 8, olculer: [[/^salinim$/, -1], [/^ritim$/, 1], [/^oyn_/, -1], [/^oynama$/, -1], [/^sure$/, 1]] },
];

/** noktalar: [{ t: ms, deger }] · yon: 1 büyüğü iyi, -1 küçüğü iyi. */
export function egilim(noktalar, yon, taban) {
  const n = noktalar.filter((x) => Number.isFinite(x?.t) && Number.isFinite(x?.deger)).sort((a, b) => a.t - b.t);
  const gun = n.length ? (n[n.length - 1].t - n[0].t) / GUN : 0, m = Math.abs(medyan(n.map((x) => x.deger)));
  // Hepsi aynı güne sıkışmış ölçüm gelişim göstermez: en az üç ayrı gün aranır.
  if (n.length < KOSUL.olcum || gun < KOSUL.gun || new Set(n.map((x) => Math.floor(x.t / GUN))).size < 3 || !(m > 0)) return { durum: 'yetersiz', adet: n.length, gun: Math.floor(gun) };
  const egim = [];
  for (let i = 0; i < n.length; i++) for (let j = i + 1; j < n.length; j++) if (n[j].t - n[i].t >= GUN / 2) egim.push((n[j].deger - n[i].deger) / (n[j].t - n[i].t));
  const e = medyan(egim), kes = medyan(n.map((x) => x.deger - e * x.t));
  const oynama = 100 * 1.4826 * medyan(n.map((x) => Math.abs(x.deger - e * x.t - kes))) / m;
  const degisim = 100 * e * gun * GUN / m * yon;
  const uyum = egim.filter((x) => Math.sign(x) === Math.sign(e)).length / egim.length;
  const belli = Math.abs(degisim) > Math.max(taban, 2.2 * oynama) && uyum >= 0.75;
  return { durum: !belli ? 'ayni' : degisim > 0 ? 'yukseliyor' : 'geriledi', degisim: Math.round(degisim), adet: n.length, gun: Math.floor(gun) };
}

const KARAR = {
  yukseliyor: ['Gelişimin umut veriyor', 'Ölçümlerin kendi geçmişine göre yükseliyor. Aynı düzenle devam et.'],
  ayni: ['Seviyeni koruyorsun', 'Belirgin bir değişim yok. Bu kötü değildir; hedefini antrenörünle konuş.'],
  geriledi: ['Son ölçümlerin geriledi', 'Yorgunluk, hızlı boy uzaması ya da farklı çekim açısı bunu yapabilir. Dinlenip aynı açıdan yeniden ölç, antrenörünle bak.'],
  yetersiz: ['Henüz söylenemez', `Aynı hareketi en az ${KOSUL.gun} güne yayarak ${KOSUL.olcum} kez ölç ve kaydet.`],
};
export const GELISIM_NOTU = 'Bu, geleceği tahmin etmez. Araştırmalar gençlikteki sonucun yetişkinlikteki başarıyı çok az açıkladığını gösteriyor: geç parlayan da çok, erken parlayıp duran da.';

/** seriler: aiSerileri() çıktısı → { durum, baslik, metin, satirlar } */
export function gelisimYonu(seriler) {
  const satirlar = [];
  for (const h of seriler || []) for (const b of BOYUT) {
    for (const [desen, yon] of b.olculer) {
      const s = h.seriler.find((x) => desen.test(x.id));
      if (!s) continue;
      satirlar.push({ hareket: h.hareket, ad: h.ad, boyut: b.ad, olcu: s.label, ...egilim(s.noktalar, yon, b.taban) });
      break;
    }
  }
  const say = (d) => satirlar.filter((x) => x.durum === d).length, y = say('yukseliyor'), g = say('geriledi');
  // Çok ölçüsü olan sporcuda biri şansla oynar: karar için ölçülerin en az üçte biri aynı yöne gitmeli.
  const bakilan = y + g + say('ayni'), fark = Math.max(1, bakilan / 3);
  const durum = !bakilan ? 'yetersiz' : y - g >= fark ? 'yukseliyor' : g - y >= fark ? 'geriledi' : 'ayni';
  return { durum, baslik: KARAR[durum][0], metin: KARAR[durum][1], satirlar };
}
