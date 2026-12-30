/**
 * AY KAPATMA — bir ay ancak banka tutuyorsa, denetçide hata yoksa ve önceki aylar kapalıysa kilitlenir. SAF fonksiyonlar.
 * Beyanname vermez. Yanlış kapanan ay nedeni yazılarak açılır; açma ve kapatma geçmişi silinmez.
 */
import { HESAP, ayKarnesi, iptalMi } from './muhasebe.js';
import { bankaDurumu, satirlariBirlestir } from './banka.js';
import { denetle } from './denetimAjani.js';

const aySonu = (ay) => new Date(Date.UTC(Number(ay.slice(0, 4)), Number(ay.slice(5)), 0)).toISOString().slice(0, 10);
const kapaliAylar = (kapanislar) => kapanislar.filter((k) => k.durum === 'kapali').map((k) => k.ay).sort();
export const sonKapali = (kapanislar) => kapaliAylar(kapanislar).pop() || null;

/** Dökümlere göre ay sonundaki bakiye; o tarihe kadar hareket yoksa önceki kapanıştaki bakiye, o da yoksa null. */
export function aySonuBakiye(ay, dokumler, kapanislar) {
  const son = satirlariBirlestir(dokumler).filter((s) => s.tarih <= aySonu(ay)).pop();
  const on = kapanislar.filter((k) => k.durum === 'kapali' && k.ay < ay).sort((a, b) => a.ay.localeCompare(b.ay)).pop();
  if (on && (!son || son.tarih <= aySonu(on.ay))) return on.bankaKurus;
  return son ? son.bakiye : null;
}

/** Döküm sonraki aya da uzanıyor ve arada kopukluk yoksa ay sonu bakiyesi KANITLIDIR, sorulmaz; yoksa null. */
export function kanitliBakiye(ay, dokumler) {
  const l = satirlariBirlestir(dokumler), i = l.findIndex((s) => s.tarih > aySonu(ay));
  if (i < 0) return null;
  const bas = l[i].bakiye - l[i].kurus;
  return !i || l[i - 1].bakiye === bas ? bas : null;
}

/**
 * bankaKurus: kullanıcının bankada gördüğü ay sonu bakiyesi. Dökümde ay sonu eksikse yalnız bu yakalar.
 * Döner: { engeller: [metin], uyarilar: [bulgu], karne }
 */
export function kapanisKontrol(veri, ay, bankaKurus, bugun) {
  const { defter, dokumler, kapanislar } = veri, engeller = [];
  if (ay >= bugun.slice(0, 7)) engeller.push('Ay henüz bitmedi.');
  const kapali = kapaliAylar(kapanislar);
  if (kapali.some((k) => k >= ay)) engeller.push('Bu ay ya da sonrası zaten kapalı.');
  const acikEski = [...new Set(defter.map((f) => f.tarih.slice(0, 7)))].filter((a) => a < ay && !kapali.some((k) => k >= a)).sort()[0];
  if (acikEski) engeller.push(`Önce ${acikEski.slice(5)}.${acikEski.slice(0, 4)} ayını kapat.`);

  const bulgular = denetle({ ...veri, bugun }).filter((b) => b.tarih?.startsWith(ay) || b.kod === 'KAYIT_BOZUK');
  // Yıl aşımı geri alınamaz bir durumdur; mali müşavire sorulur, kapanışı durdurmaz.
  const durdurur = (b) => b.seviye === 'hata' && b.kod !== 'YIL_ASIMI';
  engeller.push(...bulgular.filter(durdurur).map((b) => `${b.baslik}: ${b.nerede}`));

  const satirlar = satirlariBirlestir(dokumler), ayin = satirlar.filter((s) => s.tarih.startsWith(ay));
  // Ayın içindeki hareketler birbirini izlemeli; ilk hareket önceki bakiyeden başlamalı.
  const onceki = [...satirlar].filter((s) => s.tarih < `${ay}-01`).pop();
  const onKapanis = kapanislar.filter((k) => k.durum === 'kapali' && k.ay < ay).sort((a, b) => a.ay.localeCompare(b.ay)).pop();
  const baslangic = onceki && (!onKapanis || onceki.tarih > aySonu(onKapanis.ay)) ? onceki.bakiye : onKapanis?.bankaKurus ?? null;
  let b = baslangic, kopuk = false;
  for (const s of ayin) { if (b !== null && b + s.kurus !== s.bakiye) kopuk = true; b = s.bakiye; }
  if (kopuk) engeller.push('Banka dökümünde eksik hareket var. Ayın tamamını kapsayan dökümü yükle.');

  if (bankaDurumu(veri).dokumBekleyen.some((f) => f.tarih.startsWith(ay))) engeller.push('Bu ayın banka dökümünü yükle.');
  const bizde = aySonuBakiye(ay, dokumler, kapanislar);
  const bankaKaydi = defter.some((f) => f.tarih.startsWith(ay) && !f.anahtar.startsWith('ters_') && !iptalMi(defter, f) && f.satirlar.some((s) => s.hesap === HESAP.banka));
  if (!Number.isInteger(bankaKurus)) engeller.push('Bankadaki ay sonu bakiyesini yaz.');
  else if (bizde !== null && bankaKurus !== bizde) engeller.push('Yazdığın ay sonu bakiyesi dökümle aynı değil. Dökümde ay sonu eksik olabilir.');
  else if (bizde === null && (bankaKaydi || bankaKurus !== 0)) engeller.push('Bu ayın banka dökümünü yükle.');
  return { engeller: [...new Set(engeller)], uyarilar: bulgular.filter((x) => !durdurur(x) && x.seviye !== 'bilgi'), karne: ayKarnesi(defter, ay) };
}

/** Veritabanına yazılacak kapanış belgesi. eski: aynı ayın önceki belgesi (yeniden kapatma) */
export function kapat(veri, ay, bankaKurus, bugun, giren) {
  const { engeller, karne } = kapanisKontrol(veri, ay, bankaKurus, bugun);
  if (engeller.length) throw new Error(engeller[0]);
  const eski = veri.kapanislar.find((k) => k.ay === ay);
  return { ay, durum: 'kapali', karne, bankaKurus, gecmis: [...(eski?.gecmis || []), { tur: 'kapat', gun: bugun, giren, neden: '' }] };
}
export function yenidenAc(veri, ay, neden, bugun, giren) {
  const n = String(neden || '').trim();
  if (n.length < 5) throw new Error('Ayı neden açtığını yaz.');
  if (sonKapali(veri.kapanislar) !== ay) throw new Error('Yalnız en son kapatılan ay açılabilir.');
  const { ay: a, karne, bankaKurus, gecmis } = veri.kapanislar.find((k) => k.ay === ay);
  return { ay: a, durum: 'acik', karne, bankaKurus, gecmis: [...gecmis, { tur: 'ac', gun: bugun, giren, neden: n.slice(0, 200) }] };
}

const para = (k) => `${k < 0 ? '-' : ''}${Math.floor(Math.abs(k) / 100)},${String(Math.abs(k) % 100).padStart(2, '0')}`;
/** Mali müşavire gönderilecek metin: özet + CSV satırları (Excel'e yapıştırılabilir). */
export function musavirMetni(defter, ay, k) {
  const gun = (t) => t.split('-').reverse().join('.');
  // Hücredeki ayraç/satır sonu sütunu kaydırmasın; = + - @ ile başlayan metin Excel'de formül olmasın.
  const h = (m) => { const t = String(m).replace(/[;\r\n"]+/g, ' ').trim(); return /^[=+\-@]/.test(t) ? `'${t}` : t; };
  const l = defter.filter((f) => f.tarih.startsWith(ay)).sort((a, b) => a.tarih.localeCompare(b.tarih));
  return [
    `Y SPORTS ${ay.slice(5)}.${ay.slice(0, 4)} ay özeti (ön hesap, beyanname değildir)`,
    `Gelir (KDV hariç): ${para(k.karne.gelir)} TL`, `Gider (KDV hariç): ${para(k.karne.gider)} TL`,
    `Ödenecek KDV: ${para(k.karne.odenecekKdv)} TL`, `Sonraki aya devreden KDV: ${para(k.karne.devredenKdv)} TL`,
    `Ay sonu banka bakiyesi: ${para(k.bankaKurus)} TL`, '',
    'Tarih;Belge no;Açıklama;Hesap;Borç;Alacak',
    ...l.flatMap((f) => f.satirlar.map((s) => [gun(f.tarih), h(f.belgeNo), h(f.aciklama), s.hesap, para(s.borc), para(s.alacak)].join(';'))),
  ].join('\n');
}
