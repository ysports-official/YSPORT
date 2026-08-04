// Onay karar mantığı — Firebase'e bağımlı değil, bu yüzden node ile test edilebilir.
import { gerekenBelgeler } from '../data/legalTexts.js';  // .js uzantisi: Metro da node de cozebilsin (test)

/**
 * Kayıtlı onaylara bakıp hangi belgelerin eksik/eskimiş olduğunu döner.
 * Sürüm eşleşmiyorsa onay YOK sayılır — metin değişmiş demektir.
 */
export function eksikHesapla(kayitli, rol) {
  const k = kayitli || {};
  return gerekenBelgeler(rol).filter(b => k[b.anahtar]?.surum !== b.surum);
}
