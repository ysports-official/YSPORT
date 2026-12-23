// Storage yükleme adresi ve hata metinleri — bağımlılıksız, node ile test edilir.
export const yuklemeAdresi = (kova, yol) =>
  `https://firebasestorage.googleapis.com/v0/b/${kova}/o?uploadType=media&name=${encodeURIComponent(yol)}`;

/** HTTP durumunu Türkçe metne çevirir; başarılıysa null. */
export function yuklemeHatasi(durum) {
  if (durum >= 200 && durum < 300) return null;
  if (durum === 401) return 'Oturumun süresi dolmuş. Çıkış yapıp yeniden gir.';
  if (durum === 403) return 'Bu dosyayı yükleme iznin yok ya da dosya sınırı aşıyor.';
  if (durum === 402 || durum === 429) return 'Depolama kotası dolu. Biraz sonra yeniden dene.';
  return `Sunucu yüklemeyi kabul etmedi (${durum}). Biraz sonra yeniden dene.`;
}
