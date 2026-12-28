/**
 * DİJİTAL İMZA — imzalanan metnin ve imzanın değişmediğini kanıtlayan özet. SAF fonksiyonlar.
 * Kayıt: imzalar/{uid}_{belge}_{surum}. Kural özeti SUNUCUDA yeniden hesaplar; kayıt değiştirilemez ve silinemez.
 * Bu BASİT elektronik imzadır (5070 m.3). El yazısıyla aynı sonucu yalnız nitelikli sertifikalı güvenli imza doğurur (m.4-5).
 */
import { sha256 } from './sha256.js';

const temiz = (m) => String(m || '').replace(/\|/g, ' ').trim().replace(/\s+/g, ' ').slice(0, 80);
export const imzaKimligi = (uid, belge, surum) => `${uid}_${belge}_${surum}`;
/** Firestore kuralındaki sıra ile AYNI olmak zorunda. */
export const imzaOzeti = (k) => sha256([k.uid, k.belge, k.surum, k.metinOzeti, k.ad, k.imza].join('|'));
/** Kişinin göreceği kısa kod: A1B2-C3D4-E5F6 */
export const dogrulamaKodu = (ozet) => ozet.slice(0, 12).toUpperCase().match(/.{4}/g).join('-');

export function imzaKaydi({ uid, rol, belge, metin, ad, imza, cihaz, kucuk }) {
  const adi = temiz(ad);
  if (adi.length < 3 || !/\s/.test(adi)) throw new Error('Adını ve soyadını yaz.');
  if (!imza) throw new Error('Lütfen kutuya imzanı çiz.');
  if (!metin) throw new Error('Belge metni bulunamadı.');
  const k = { uid, rol, belge: belge.anahtar, surum: belge.surum, metinOzeti: sha256(metin), ad: adi, imza, cihaz: String(cihaz).slice(0, 40), cocuk: kucuk !== false };
  const ozet = imzaOzeti(k);
  return { ...k, ozet, kod: dogrulamaKodu(ozet) };
}

/** @returns 'gecerli' | 'bozuk' | 'metinDegisti' (imza sağlam ama belgenin bugünkü metni başka) */
export function imzaDogrula(k, metin) {
  if (!k || imzaOzeti(k) !== k.ozet || dogrulamaKodu(k.ozet) !== k.kod) return 'bozuk';
  return metin && sha256(metin) === k.metinOzeti ? 'gecerli' : 'metinDegisti';
}
