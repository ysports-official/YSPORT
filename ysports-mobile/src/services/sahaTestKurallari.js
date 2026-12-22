/** Saha testi hesabı ve kayıt süzgeci (saf). Zamanlar saniye. */
import { TESTLER, VIDEOLU } from '../data/sahaTestleri.js';

const G = 9.81;
const y = (n, b) => +n.toFixed(b);
const ort = (l) => l.reduce((a, x) => a + x, 0) / l.length;
const cm = (t) => (100 * G * t * t) / 8;
const hata = (mesaj) => ({ hata: mesaj });

/** Sıradaki işaretin adı; işaretleme bittiyse null. */
export function siradaki(test, n) {
  const t = TESTLER[test];
  if (t.tur === 'sicrama') return ['Kalkış', 'İniş'][n] || null;
  if (t.tur === 'sure') return t.noktalar[n] || null;
  if (t.tur === 'seri') return n >= 24 ? null : `${Math.floor(n / 2) + 1}. ${n % 2 ? 'bitiş' : 'başlangıç'}`;
  if (test === 'drop_jump') return ['İlk değme', 'Kalkış', 'İniş'][n] || null;
  return n >= 24 ? null : `${Math.floor(n / 2) + 1}. ${n % 2 ? 'iniş' : 'kalkış'}`;
}

/**
 * @param isaret  işaretlenen karelerin VIDEO zamanı (sn)
 * @param kare    videoda bir karenin süresi (sn)
 * @param yavas   çekim kaç kat yavaşlatılmış (1, 2, 4, 8)
 * @returns { deger, birim, belirsizlik, ek:[{ad,deger,birim}], fps } | { hata }
 */
export function videoHesap(test, { isaret, kare, yavas = 1 }) {
  const t = Object.hasOwn(TESTLER, test) ? TESTLER[test] : null;
  if (!t || !VIDEOLU.includes(t.tur) || !Array.isArray(isaret) || !isaret.every(Number.isFinite)
    || !(kare > 0 && kare < 0.2) || ![1, 2, 4, 8].includes(yavas)) return hata('Video okunamadı.');
  const z = isaret.map((x) => x / yavas), dt = kare / yavas, fps = Math.round(1 / dt);
  const f = z.slice(1).map((x, i) => x - z[i]);
  if (f.some((x) => x < dt * 0.5)) return hata('İşaretler sırayla ilerlemeli. Geri al ve yeniden işaretle.');
  const son = (deger, belirsizlik, ek = []) => ({ deger, birim: t.birim, belirsizlik, ek, fps });

  if (t.tur === 'sicrama') {
    if (f.length !== 1) return hata('Kalkış ve iniş karesini işaretle.');
    const u = f[0];
    if (u < 0.08 || u > 1) return hata(`Havada kalma ${y(u, 2)} sn çıktı; bu mümkün değil. Ağır çekim ayarını ve işaretleri kontrol et.`.replace('.', ','));
    return son(y(cm(u), 1), y((100 * G * u * dt) / 4, 1), [{ ad: 'Havada kalma', deger: y(u, 3), birim: 'sn' }]);
  }
  if (t.tur === 'sure') {
    if (z.length !== t.noktalar.length) return hata('Bütün noktaları işaretle.');
    const top = z[z.length - 1] - z[0];
    if (top < 0.3 || top > 180) return hata('Süre bu test için uygun değil. Ağır çekim ayarını ve işaretleri kontrol et.');
    return son(y(top, 2), y(Math.max(dt, 0.005), 2), f.length > 1 ? f.map((x, i) => ({ ad: `${t.noktalar[i]} → ${t.noktalar[i + 1]}`, deger: y(x, 2), birim: 'sn' })) : []);
  }
  if (t.tur === 'seri') {
    const l = f.filter((_, i) => i % 2 === 0);
    if (z.length % 2 || l.length < t.enAz) return hata(`En az ${t.enAz} koşunun başını ve bitişini işaretle.`);
    if (l.some((x) => x < 0.3 || x > 60)) return hata('Koşu süreleri uygun değil. İşaretleri kontrol et.');
    const enIyi = Math.min(...l), o = ort(l);
    return son(y(o, 2), y(Math.max(dt, 0.005), 2), [{ ad: 'En iyi', deger: y(enIyi, 2), birim: 'sn' }, { ad: 'Düşüş', deger: y(100 * (o / enIyi - 1), 1), birim: '%' }, { ad: 'Tekrar', deger: l.length, birim: '' }]);
  }
  // tekrarli: temas süresi 0,2 sn civarı; yavaş karede tek kare hata sonucu bozar.
  if (fps < 100) return hata(`Bu test için ağır çekim gerekir (saniyede en az 100 kare). Bu video ${fps} kare.`);
  const bas = t.ilk === 'kalkis' ? 1 : 0;   // f dizisinde ilk temasın yeri
  const cift = [];
  for (let i = bas; i + 1 < f.length; i += 2) cift.push({ temas: f[i], ucus: f[i + 1] });
  if (cift.length < t.enAz - bas) return hata(t.ilk === 'inis' ? 'İlk değme, kalkış ve inişi işaretle.' : `En az ${t.enAz} sıçramanın kalkış ve inişini işaretle.`);
  if (cift.some((c) => c.temas > 1 || c.ucus < 0.08 || c.ucus > 1)) return hata('Süreler mümkün değil. Ağır çekim ayarını ve işaretleri kontrol et.');
  const ri = (c) => cm(c.ucus) / 100 / c.temas;
  const en = [...cift].sort((a, b) => ri(b) - ri(a)).slice(0, t.enIyi), r = ort(en.map(ri));
  const temas = ort(en.map((c) => c.temas)), ucus = ort(en.map((c) => c.ucus));
  return son(y(r, 2), y(r * dt * Math.hypot(1 / temas, 2 / ucus), 2), [{ ad: 'Yerde kalma', deger: y(temas, 3), birim: 'sn' }, { ad: 'Yükseklik', deger: y(cm(ucus), 1), birim: 'cm' }, { ad: 'Kullanılan sıçrama', deger: en.length, birim: '' }]);
}

/** "12,5" → 12.5; aralık dışıysa hata. */
export function elleHesap(test, yazi) {
  const t = Object.hasOwn(TESTLER, test) ? TESTLER[test] : null, s = String(yazi).trim().replace(',', '.');
  if (t?.tur !== 'elle' || !/^\d{1,4}(\.\d{1,2})?$/.test(s)) return hata('Bir sayı yaz.');
  const n = Number(s);
  if (n < t.enAz || n > t.enCok) return hata(`${t.enAz}–${t.enCok} ${t.birim} arasında olmalı.`);
  return { deger: n, birim: t.birim, ek: [] };
}

/** Beş denemenin ortancası. 100 ms altı tahminle basılmıştır, sayılmaz. */
export function tepkiHesap(sureler) {
  const l = sureler.filter((x) => Number.isFinite(x) && x >= 100 && x <= 2000).sort((a, b) => a - b);
  if (l.length < 5) return hata('5 geçerli deneme gerekli.');
  const o = l.length % 2 ? l[(l.length - 1) / 2] : (l[l.length / 2 - 1] + l[l.length / 2]) / 2;
  return { deger: Math.round(o), birim: 'ms', ek: [{ ad: 'En hızlı', deger: Math.round(l[0]), birim: 'ms' }, { ad: 'En yavaş', deger: Math.round(l[l.length - 1]), birim: 'ms' }] };
}

/** Veritabanına giden biçim. */
export function kayitYap(test, sonuc, taraf) {
  const t = Object.hasOwn(TESTLER, test) ? TESTLER[test] : null;
  if (!t || !Number.isFinite(sonuc?.deger) || (t.taraf && !['sag', 'sol'].includes(taraf))) return null;
  return { test, deger: sonuc.deger, ek: sonuc.ek || [], yontem: VIDEOLU.includes(t.tur) ? 'video' : t.tur === 'tepki' ? 'ekran' : 'elle',
    ...(t.taraf ? { taraf } : {}), ...(sonuc.fps ? { fps: sonuc.fps, belirsizlik: sonuc.belirsizlik } : {}) };
}

const ms = (t) => t?.toMillis?.() ?? (typeof t === 'number' ? t : 0);
export const testSirala = (kayitlar, test, taraf) => kayitlar.filter((k) => k.test === test && Number.isFinite(k.deger) && (!taraf || k.taraf === taraf)).sort((a, b) => ms(b.createdAt) - ms(a.createdAt));
export const enIyisi = (test, l) => (l.length ? (TESTLER[test].yon === 'dusuk' ? Math.min : Math.max)(...l.map((k) => k.deger)) : null);
export const testSerisi = (test, l) => ({ id: test, label: TESTLER[test].ad, birim: TESTLER[test].birim, yon: TESTLER[test].yon, noktalar: [...l].reverse().map((k) => ({ t: ms(k.createdAt), deger: k.deger })) });

/** Fark ölçüm payından küçükse gelişme denmez. */
export function farkAnlam(test, yeni, eski) {
  if (!eski) return null;
  const f = y(yeni.deger - eski.deger, 2), pay = (yeni.belirsizlik || 0) + (eski.belirsizlik || 0);
  const yaz = `${f > 0 ? '+' : f < 0 ? '−' : ''}${String(Math.abs(f)).replace('.', ',')} ${TESTLER[test].birim}`.trim();
  if (f === 0) return { yazi: 'Geçen seferle aynı', iyi: null };
  if (Math.abs(f) <= pay) return { yazi: `Geçen sefere göre ${yaz}; ölçüm payı içinde, gelişme sayılmaz`, iyi: null };
  return { yazi: `Geçen sefere göre ${yaz}`, iyi: (TESTLER[test].yon === 'yuksek') === (f > 0) };
}
