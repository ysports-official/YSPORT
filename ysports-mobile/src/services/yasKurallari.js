/**
 * ÜLKEYE GÖRE YAŞ KURALLARI — saf fonksiyonlar, node ile test edilebilir.
 *
 * NEDEN VAR: Kod tek bir sabit kural kullanıyordu — "18 yaş altı = veli onayı".
 * Y SPORTS tüm dünyaya açılacağına göre bu YANLIŞ: çocuğun kendi başına rıza
 * verebileceği yaş ülkeye göre değişiyor (GDPR'da üye devletler bir aralık
 * içinde kendi eşiğini seçiyor; ABD'de COPPA ayrı bir eşik kullanıyor).
 *
 * TABLO HENÜZ DOLDURULMADI. Ülke eşikleri UYDURULAMAZ — yanlış eşik,
 * çocuğu korumasız bırakır ya da yetişkini gereksiz engeller. Değerler
 * `docs/hukuk/02_global_cocuk_verisi.md` araştırmasından, kaynak göstererek
 * girilecek. O zamana kadar HERKES için en katı kural uygulanır.
 *
 * TASARIM İLKESİ: bilinmeyen durumda EN KATI davran.
 *   - Ülke bilinmiyorsa  → en yüksek eşik (18)
 *   - Ülke tabloda yoksa → en yüksek eşik (18)
 * Böylece tablo eksikken bile hiçbir çocuk korumasız kalmaz; tablo
 * doldurulduğunda kural yalnızca GEVŞEr, asla sıkılaşmaz.
 */

/** Platformun mutlak alt yaş sınırı — hiçbir ülkede bunun altına inilmez. */
export const MUTLAK_ALT_YAS = 13;

/** Ülke bilinmiyor ya da tabloda yoksa uygulanan eşik. En katı değer. */
export const VARSAYILAN_RIZA_YASI = 18;

/**
 * Ülke kodu (ISO 3166-1 alpha-2) → çocuğun KENDİ BAŞINA rıza verebileceği yaş.
 * Bu yaşın ALTINDAKİ kullanıcı için veli onayı zorunludur.
 *
 * Buraya değer eklerken KAYNAK yaz. Kaynaksız satır kabul edilmez.
 * Örnek biçim:
 *   TR: { yas: 18, kaynak: 'KVKK — ... (doğrulanmalı)' },
 */
export const RIZA_YASI = {
  // Araştırma tamamlanınca doldurulacak. Boş bırakmak GÜVENLİ:
  // her ülke VARSAYILAN_RIZA_YASI (18) ile değerlendirilir.
};

/** Ülke kodunu normalize eder: 'tr', 'TR ', 'tr-TR' → 'TR'. Çözemezse null. */
export function ulkeKoduNormalize(deger) {
  if (!deger) return null;
  const s = String(deger).trim().toUpperCase().replace(/_/g, '-');
  const ilk = s.split('-')[0];
  return /^[A-Z]{2}$/.test(ilk) ? ilk : null;
}

/** O ülkede çocuğun kendi başına rıza verebileceği yaş. */
export function rizaYasi(ulkeKodu) {
  const k = ulkeKoduNormalize(ulkeKodu);
  if (!k) return VARSAYILAN_RIZA_YASI;
  const kayit = RIZA_YASI[k];
  return kayit && typeof kayit.yas === 'number' ? kayit.yas : VARSAYILAN_RIZA_YASI;
}

/**
 * Veli onayı gerekli mi?
 * @param yas    hesaplanmış yaş (sayı) — null/NaN ise GEREKLİ sayılır
 * @param ulkeKodu ISO alpha-2, bilinmiyorsa null
 *
 * Yaş bilinmiyorsa `true` döner: yaşı bilinmeyeni yetişkin saymak, bu projede
 * daha önce Google girişinde yapılan hatanın ta kendisiydi.
 */
export function veliOnayiGerekli(yas, ulkeKodu) {
  if (typeof yas !== 'number' || !Number.isFinite(yas)) return true;
  return yas < rizaYasi(ulkeKodu);
}

/** Sporcu kaydından yaş: tam doğum tarihi yoksa doğum yılından. Bilinmiyorsa null (0 DEĞİL). */
export function sporcuYasi(p, simdi = new Date()) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(p?.birthDate || '');
  const y = m ? Number(m[1]) : Number(p?.dogumYili) || 0;
  if (y < 1900) return null;
  const once = m && (simdi.getMonth() + 1) * 100 + simdi.getDate() < Number(m[2]) * 100 + Number(m[3]);
  const yas = simdi.getFullYear() - y - (once ? 1 : 0);
  return yas >= 0 && yas < 120 ? yas : null;
}

/** Platform bu yaşa hiç izin vermiyor mu? */
export function yasCokKucuk(yas) {
  if (typeof yas !== 'number' || !Number.isFinite(yas)) return false;
  return yas < MUTLAK_ALT_YAS;
}

/**
 * Tablonun tutarlılığını denetler. Testte ve geliştirmede çağrılır;
 * yanlış bir satır sessizce üretime kaçmasın.
 */
export function tabloyuDenetle() {
  const hatalar = [];
  for (const [kod, kayit] of Object.entries(RIZA_YASI)) {
    if (!/^[A-Z]{2}$/.test(kod)) hatalar.push(`${kod}: ISO alpha-2 değil`);
    if (typeof kayit?.yas !== 'number') hatalar.push(`${kod}: yas sayı değil`);
    else if (kayit.yas < MUTLAK_ALT_YAS || kayit.yas > 21) {
      hatalar.push(`${kod}: yas ${kayit.yas} makul aralıkta değil (${MUTLAK_ALT_YAS}-21)`);
    }
    if (!kayit?.kaynak) hatalar.push(`${kod}: KAYNAK yok — kaynaksız eşik kabul edilmez`);
  }
  return hatalar;
}
