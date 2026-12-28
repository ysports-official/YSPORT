/**
 * İLETİŞİM BİLGİLERİ — TEK KAYNAK
 *
 * ⚠️ NEDEN VAR: `destek@ysports.com.tr` adresi kodda ve hukuki metinlerde
 * 10 ayrı yerde geçiyordu ama BÖYLE BİR ADRES YOK — alan adı henüz alınmadı.
 *
 * Bu sadece bir yazım hatası değil, işlevsel bir kusur:
 *   - KVKK aydınlatma metni bu adresi VERİ SAHİBİ BAŞVURU adresi gösteriyor.
 *     Adres yoksa kişi yasal hakkını kullanamaz.
 *   - ParentConsentScreen veliye "onayını geri almak için buraya yaz" diyor.
 *     Yani veli, çocuğunun hesabıyla ilgili onayını GERİ ALAMIYOR.
 *   - Çalışmayan adres, adres olmamasından daha kötüdür: kullanıcı yazdığını
 *     sanar, ulaşmadığını bilmez.
 *
 * Adres tek yerden geldiği için karar verilince TEK SATIR değişecek.
 */

/**
 * Destek ve veri sahibi başvuru adresi.
 *
 * ⚠️ GEÇİCİ: alan adı alınana kadar çalışan bir adres kullanılmalı.
 * Alan adı alındığında burası güncellenir; başka hiçbir yeri değiştirmek
 * gerekmez. `iletisim.test.mjs` bu adresin kodda başka yerde
 * TEKRAR YAZILMADIĞINI denetliyor.
 */
export const DESTEK_EPOSTA = 'yalcinperik@gmail.com';

/** Veri sorumlusunun tescilli ticaret unvanı. */
export const UNVAN = 'Yalçın Perik Yazılım ve Danışmanlık';

/** Ticari iletide zorunlu (yönetmelik m.8): tacirde MERSİS, esnafta vergi numarası. Alınınca yaz, ör. 'MERSİS 0123…'. */
export const TICARI_NO = '';

/** Yerleşim yeri — hukuki metinlerde ve mağaza listelemesinde kullanılır. */
export const SEHIR = 'Samsun, Türkiye';

/**
 * Gizlilik politikasının yayın adresi.
 * Play Store bunu ZORUNLU tutuyor ve şu an YOK — henüz yayınlanmadı.
 * Yayınlanınca doldurulacak; boş kaldığı sürece mağaza başvurusu reddedilir.
 */
export const GIZLILIK_URL = '';

/**
 * Hesap silme talep sayfasının yayın adresi.
 *
 * Play Store "Hesap silme" politikası İKİ yol istiyor: uygulama içi akış
 * (HesapSilScreen — var) ve uygulamayı KURMADAN erişilebilen bir web adresi.
 * Uygulamayı silmiş bir kullanıcı da hesabını kapatabilmeli.
 *
 * Sayfa yazıldı: `site/hesap-silme.html`. Gizlilik politikasıyla AYNI depoya
 * konacağı için ikisi birlikte yayına girer; o zaman burası doldurulur.
 */
export const HESAP_SILME_URL = '';

export default { DESTEK_EPOSTA, UNVAN, TICARI_NO, SEHIR, GIZLILIK_URL, HESAP_SILME_URL };
