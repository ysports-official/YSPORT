/**
 * PAY ORANI ESKİ KALMIŞ SÖZLEŞMELER — kabul ve imza istenmez; metinde not görünür.
 * Kendiliğinden kalkar: metin yeni oranlarla güncellenince çelişki biter, sürüm değişir ve onay yeniden istenir.
 */
import { SOZLESMELER, gerekenBelgeler } from '../data/legalTexts.js';
import { metinleriOku } from './hukukAjani.js';
import { PAY_ORANLARI as P } from './ajanKurallari.js';

const eski = new Set(metinleriOku(SOZLESMELER, P).filter((m) => m.celiskiler.length).map((m) => m.surum));

/** belge: { surum } taşıyan her kayıt. */
export const guncelleniyor = (belge) => !!belge && eski.has(belge.surum);

/** Kabulü istenecek belgeler (giriş kapısı ve kayıt bunu kullanır). */
export const onayIstenen = (rol) => gerekenBelgeler(rol).filter((b) => !guncelleniyor(b));

export const METIN_NOTU = 'Bu metin güncelleniyor; şimdilik kabul edilemez ve imzalanamaz. '
  + `Planlanan paylar: sporcu %${P.sporcu}, Y SPORTS %${P.platform}, kulüp %${P.kulup}, federasyon %${P.federasyon}, il temsilcisi %${P.temsilci}. `
  + 'Kesin oranlar avukat onayından sonra yazılacak ve onayın yeniden istenecek.';
