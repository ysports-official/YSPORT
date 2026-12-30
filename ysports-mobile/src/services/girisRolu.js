/**
 * Kişinin açılışta bastığı kapı (Sporcu, Kulüp, Sponsor …). Hesabı henüz olmayan kişi hangi kapıdan geldiyse o rolle açılır.
 * Hesabı olan kişide geçerli rol her zaman kayıttaki roldür; yanlış kapıdan girse de kendi sayfasına düşer.
 * Rol sonradan değiştirilemez (firestore.rules), bu yüzden bilinmiyorsa TAHMİN EDİLMEZ, sorulur.
 */
export const ROL_ADI = Object.freeze({
  sporcu: 'Sporcu', izleyici: 'İzleyici', sponsor: 'Sponsor', kulup: 'Kulüp', federasyon: 'Federasyon', temsilci: 'İl Temsilcisi',
});
let kapi = null;
export const kapiSec = (rol) => { kapi = rol; };
/** Hesap açarken yazılacak rol; belli değilse null (ekran sorar). Yönetici hesabı uygulamadan açılmaz. */
export const acilacakRol = (profil, secilen) => profil?.role || [secilen, kapi].find((r) => Object.hasOwn(ROL_ADI, r || '')) || null;

/** Kayıt sürüyor mu? Oturum açılıp hesap kaydı henüz yazılmamışken App.js doğum tarihini yeniden sormasın diye. */
let suruyor = false; const dinleyenler = new Set();
export const kayitSuruyor = () => suruyor;
export const kayitDinle = (f) => { dinleyenler.add(f); return () => dinleyenler.delete(f); };
export async function kayitSirasinda(is) {
  suruyor = true; dinleyenler.forEach((f) => f());
  try { return await is(); } finally { suruyor = false; dinleyenler.forEach((f) => f()); }   // hata olsa da kapanır, ekran kilitlenmez
}
