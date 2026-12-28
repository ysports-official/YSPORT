/**
 * Genel puan (SGD) en az 4 genel test ister. Okçuluk, satranç, golf gibi 12 dalda bu kadar genel test tanımlı değil;
 * o dallarda puan HİÇ çıkmaz. Orada "puan" değil, temsilcinin ölçümü doğrulamış olması beklenir. SAF.
 */
import { SPORTS_CATALOG, testAlanlari } from '../data/sportsCatalog.js';
import { ESKI_ANAHTAR, MIN_TEST, NORMS } from './SgdService.js';

const PUANSIZ = new Set(SPORTS_CATALOG.filter((s) => testAlanlari(s.id).filter((a) => a.puanaGirer !== false).length < MIN_TEST).map((s) => s.name));
export const puanlanabilir = (dal) => !PUANSIZ.has(dal);
/** Bu sporcunun ölçümü hâlâ doğrulanmayı bekliyor mu? */
export const puanBekliyor = (s) => (puanlanabilir(s.sporDali) ? typeof s.sgdScore !== 'number' : !s.sgdDogrulayan);
/** "Ölçüm" adımına sayılan sonuçlar: puan çıkan dalda yalnız puana giren testler, çıkmayan dalda hepsi. */
export const olcumSayisi = (dal, olcumler) => Object.keys(olcumler).filter((k) => !puanlanabilir(dal) || NORMS[ESKI_ANAHTAR[k] || k]).length;
