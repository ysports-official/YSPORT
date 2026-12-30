/**
 * SPONSORLUK PAKETLERİ ve sporcuya özel ÖNERİLEN fiyat aralığı.
 *
 * Taban aralıklar TAHMİNİDİR (piyasa verisi toplanınca güncellenir); ekranda
 * "tahmini" diye yazılır. Son fiyatı sporcu (çocukta velisi) ile sponsor belirler.
 *
 * Hesap YALNIZ sponsorun zaten gördüğü alanlardan yapılır (sponsorGorunum.js):
 * branş, il, yaş grubu, doğrulanmış sosyal hesap sayısı, herkese açık video sayısı.
 * Ölçüm, sağlık, kilo, puan, sıralama ve yetenek/gelecek tahmini KULLANILMAZ
 * (Sponsor Aracılık Sözleşmesi m.8.2, KVKK).
 */

export const PAKETLER = [
  { id: 'malzeme', ad: 'Malzeme', birim: 'tek sefer', taban: [3000, 8000], cocuk: true,
    sponsor: 'Ayakkabı, forma, ekipman', sporcu: 'Ürünle fotoğraf veya video, teşekkür' },
  { id: 'yarisma', ad: 'Yarışma desteği', birim: 'etkinlik başına', taban: [5000, 15000], cocuk: true,
    sponsor: 'Yol, konaklama ve kayıt ücreti', sporcu: 'Yarışmada logo, sonrasında paylaşım' },
  { id: 'bronz', ad: 'Aylık Bronz', birim: 'ay', taban: [2000, 4000], cocuk: true,
    sponsor: 'Aylık destek', sporcu: 'Ayda 1 içerik' },
  { id: 'gumus', ad: 'Aylık Gümüş', birim: 'ay', taban: [4000, 8000], cocuk: true,
    sponsor: 'Aylık destek', sporcu: 'Ayda 2 içerik' },
  { id: 'altin', ad: 'Aylık Altın', birim: 'ay', taban: [8000, 15000], cocuk: true,
    sponsor: 'Aylık destek', sporcu: 'Ayda 4 içerik, formada logo' },
  { id: 'icerik', ad: 'İçerik', birim: 'paylaşım başına', taban: [1500, 4000], cocuk: false,
    sponsor: 'Paylaşım başına ücret', sporcu: 'Ürünü gösteren video' },
  { id: 'burs', ad: 'Burs / eğitim', birim: 'sezon', taban: [10000, 30000], cocuk: true,
    sponsor: 'Okul, antrenör veya kamp ücreti', sporcu: 'Dönem sonu teşekkür ve rapor' },
];

const POPULER = ['futbol', 'basketbol', 'voleybol'];
const BUYUKSEHIR = ['istanbul', 'ankara', 'izmir'];
const kucuk = (x) => String(x || '').toLocaleLowerCase('tr-TR').replace(/İ/g, 'i');
const yuvarla = (n) => Math.round(n / 500) * 500;

/** Bu paket bu sporcuya önerilebilir mi? (18 yaş altına İçerik paketi yok.) */
export const paketUygunMu = (paket, profil) => paket.cocuk || !profil?.cocuk;

/**
 * @param paket  PAKETLER öğesi
 * @param profil sponsorProfili() çıktısı (izinli alanlar)
 * @param videoSayisi herkese açık video sayısı
 * @returns {{ alt, ust, gerekce: string[] }}
 */
export function onerilenFiyat(paket, profil = {}, videoSayisi = 0) {
  let k = 1;
  const gerekce = [];
  if (POPULER.some((b) => kucuk(profil.sporDali).includes(b))) { k *= 1.3; gerekce.push('izleyicisi çok olan branş'); }
  if (BUYUKSEHIR.some((s) => kucuk(profil.sehir).includes(s))) { k *= 1.15; gerekce.push('büyükşehir'); }
  const sosyal = Object.keys(profil.sosyal || {}).length;
  if (sosyal >= 2) { k *= 1.3; gerekce.push(`${sosyal} doğrulanmış sosyal hesap`); }
  else if (sosyal === 1) { k *= 1.15; gerekce.push('doğrulanmış sosyal hesap'); }
  if (videoSayisi >= 3) { k *= 1.1; gerekce.push(`${videoSayisi} tanıtım videosu`); }
  if (!gerekce.length) gerekce.push('başlangıç fiyatı');
  return { alt: yuvarla(paket.taban[0] * k), ust: yuvarla(paket.taban[1] * k), gerekce };
}

/** Sponsorluk talebi destek sorusu olarak yöneticiye gider (yeni kural gerekmez). 18 yaş altının adı yazılmaz, yalnız kodu. */
const TALEP = 'Sponsorluk talebi: ';
export const talepMi = (soru) => String(soru || '').startsWith(TALEP);
export const talepMetni = (p, paket, firma = '') => TALEP + [
  p.cocuk ? '18 yaş altı sporcu (önce veliyle görüş)' : p.ad, [p.sporDali, p.sehir].filter(Boolean).join(' · '), `kod ${p.id}`,
  `paket: ${paket ? paket.ad : 'henüz seçilmedi'}`, firma && `firma: ${firma}`].filter(Boolean).join(', ') + '.';

export const tl = (n) => `₺${n.toLocaleString('tr-TR')}`;
