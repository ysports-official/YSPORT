// Storage yükleme adresi ve hata metinleri — bağımlılıksız, node ile test edilir.
export const yuklemeAdresi = (kova, yol) =>
  `https://firebasestorage.googleapis.com/v0/b/${kova}/o?uploadType=media&name=${encodeURIComponent(yol)}`;

/** HTTP durumunu Türkçe metne çevirir; başarılıysa null. */
export function yuklemeHatasi(durum) {
  if (durum >= 200 && durum < 300) return null;
  if (durum === 401) return 'Oturumun süresi dolmuş. Çıkış yapıp yeniden gir.';
  if (durum === 403) return 'Bu dosyayı yükleme iznin yok ya da dosya sınırı aşıyor.';
  // 402: Firebase projesi Blaze planında değil; ücretsiz planda depo kapalı. Beklemekle düzelmez.
  if (durum === 402) return 'Dosya yükleme şu an kapalı. Sorun senin telefonunda değil; açılınca yeniden deneyebilirsin.';
  if (durum === 429) return 'Şu an çok yoğun. Biraz sonra yeniden dene.';
  return `Sunucu yüklemeyi kabul etmedi (${durum}). Biraz sonra yeniden dene.`;
}
