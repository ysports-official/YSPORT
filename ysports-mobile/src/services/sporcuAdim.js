/**
 * Sporcunun ana ekranındaki TEK büyük iş: sıradaki adım.
 * Saf fonksiyon — node ile test edilir (sporcuAdim.test.mjs).
 *
 * Sıra: video → ölçüm (SGD için en az 4) → temsilci onayı → yeni ölçüm.
 */
export const GEREKEN_OLCUM = 4;

export function sporcuSiradakiAdim({ videos = 0, olcum = 0, sgd = null } = {}) {
  if (videos === 0) {
    return { ekran: 'MediaCenter', ilerleme: '1/3', baslik: 'İlk videonu yükle',
      alt: 'Keşfet\'te görünmek için branşından kısa bir performans videosu paylaş.', buton: 'Video yükle' };
  }
  if (olcum < GEREKEN_OLCUM) {
    return { ekran: 'PerformansGiris', ilerleme: '2/3', baslik: `Ölçümlerini tamamla (${olcum}/${GEREKEN_OLCUM})`,
      alt: `SGD puanın ${GEREKEN_OLCUM} test ölçümüyle oluşur. Kalan: ${GEREKEN_OLCUM - olcum}.`, buton: 'Ölçüm gir' };
  }
  if (sgd == null) {
    return { ekran: 'SporcuDashboard', ilerleme: '3/3', baslik: 'Puanın onay bekliyor',
      alt: 'İl temsilcin ölçümlerini doğrulayınca SGD puanın ve piyasa değerin yayınlanır.', buton: 'Durumu gör' };
  }
  return { ekran: 'AICamera', ilerleme: 'Hazır', baslik: `SGD ${sgd} — gelişimini sürdür`,
    alt: 'Yeni bir AI ölçümü yap; gelişim hızın piyasa değerini yükseltir.', buton: 'AI ile ölç' };
}
