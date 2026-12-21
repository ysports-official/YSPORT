// İmzalanabilir belgeler — legalTexts.js tek kaynağından. Anahtar: rol sözleşmesi
// (sporcu, sponsor, kulup…), 'aydinlatma' veya 'acik_riza'.
import { SOZLESMELER, BELGELER } from '../data/legalTexts.js';

export function imzaBelgesi(anahtar) {
  const b = BELGELER[anahtar] || SOZLESMELER[anahtar];
  return b ? { anahtar, baslik: b.baslik, surum: b.surum } : null;
}

/** Bir rolün imzalayacağı belgeler: kendi sözleşmesi (varsa) + KVKK aydınlatma + açık rıza. */
export function rolBelgeleri(rol) {
  return [SOZLESMELER[rol] ? rol : null, 'aydinlatma', 'acik_riza'].filter(Boolean).map(imzaBelgesi);
}
