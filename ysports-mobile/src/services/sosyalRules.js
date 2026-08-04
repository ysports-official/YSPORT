/**
 * Y SPORTS — sosyal medya gönderi bağlantısı kuralları (SAF fonksiyonlar)
 *
 * NEDEN BURADA: Bu dosya React'e, Firebase'e, hiçbir şeye bağlı değil —
 * bu yüzden `node sosyalRules.test.mjs` ile test edilebiliyor.
 *
 * ⚠️ ÖNEMLİ KARAR — "AI doğrulama" YOK:
 * Instagram ve TikTok'un gönderi içeriğine programatik erişimi kapalı
 * (Kaldırım Mühendisi tarafında fiilen denendi, Graph API açık gönderiyi
 * üçüncü tarafa vermiyor). Yani "@ysports etiketi var mı" sorusunu
 * uygulama KENDİ BAŞINA cevaplayamaz.
 *
 * Bu yüzden burada yapılan tek şey BAĞLANTININ BİÇİMİNİ denetlemek.
 * Etiketin gerçekten var olup olmadığına yönetici bakar (AdminPanel).
 * Sahte bir "AI taraması" göstermek, kullanıcıya yalan söylemektir.
 */

/** Kabul edilen alan adları → platform adı */
const ALAN_ADLARI = {
  'instagram.com':     'instagram',
  'www.instagram.com': 'instagram',
  'tiktok.com':        'tiktok',
  'www.tiktok.com':    'tiktok',
  'vm.tiktok.com':     'tiktok',   // paylaş düğmesinin verdiği kısa bağlantı
  'vt.tiktok.com':     'tiktok',
};

export const PLATFORM_ADI = { instagram: 'Instagram', tiktok: 'TikTok' };

/**
 * Yapıştırılan bağlantıyı denetler ve TEMİZLER.
 *
 * Sorgu dizesi (`?igsh=...`, `?_t=...`) ATILIR: bu parametreler takip
 * kimlikleri taşıyor ve saklamamız için hiçbir sebep yok.
 *
 * @returns {{ok: true, platform: string, url: string}
 *          |{ok: false, hata: string}}
 */
export function baglantiyiDenetle(ham) {
  const metin = String(ham ?? '').trim();
  if (!metin) return { ok: false, hata: 'Bağlantı boş.' };

  let u;
  try {
    u = new URL(metin);
  } catch {
    return { ok: false, hata: 'Bu bir bağlantı değil. Gönderinin linkini kopyalayıp yapıştırın.' };
  }

  if (u.protocol !== 'https:') {
    return { ok: false, hata: 'Bağlantı https:// ile başlamalı.' };
  }

  const platform = ALAN_ADLARI[u.hostname.toLowerCase()];
  if (!platform) {
    return { ok: false, hata: 'Yalnızca Instagram ve TikTok bağlantıları kabul ediliyor.' };
  }

  // Sadece alan adı yapıştırılmış olabilir — gönderi yolu şart.
  const yol = u.pathname.replace(/\/+$/, '');
  if (!yol || yol === '') {
    return { ok: false, hata: 'Bu profil/anasayfa bağlantısı. Gönderinin kendi linkini yapıştırın.' };
  }

  return { ok: true, platform, url: `https://${u.hostname.toLowerCase()}${yol}` };
}
