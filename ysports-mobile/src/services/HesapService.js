/**
 * Y SPORTS — HESAP SİLME
 *
 * NEDEN VAR: Google Play "Hesap silme" politikası, hesap oluşturmaya izin veren
 * her uygulamadan İKİ yol istiyor:
 *   (1) uygulama içinde silme  → HesapSilScreen
 *   (2) uygulama kurmadan erişilebilen bir web adresi → site/hesap-silme.html
 * Ayrıca KVKK m.7 ve GDPR m.17 aynı hakkı zaten veriyor.
 *
 * DİKKAT — SUNUCU TARAFI YOK. Cloud Functions Blaze planı istiyor, proje Spark'ta.
 * Bu yüzden silme İSTEMCİDE, kullanıcının KENDİ yetkisiyle yürüyor. Sonuçları:
 *
 *   • Silinebilenler yalnızca güvenlik kurallarının sahibine izin verdiği
 *     kayıtlar. Bu bilinçli: sunucu anahtarı istemciye konmaz.
 *   • Bazı kayıtlar HUKUKEN saklanmak zorunda (aşağıdaki SAKLANANLAR).
 *     Bunlar kullanıcıya ekranda AÇIKÇA yazılıyor — "her şey silindi" demek
 *     yanlış beyan olurdu.
 *   • Silme sırası önemli: önce veri, EN SON kimlik. Kimlik önce silinirse
 *     kurallar geri kalan yazmaları reddeder ve yetim veri kalır.
 */
import {
  doc, getDoc, getDocs, deleteDoc, collection, query, where,
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { deleteUser, signOut } from 'firebase/auth';
import { db, auth, storage } from './FirebaseConfig';

/**
 * Silinmesi mümkün OLMAYAN kayıtlar ve gerekçeleri.
 * Ekranda birebir bu liste gösterilir — metin tek kaynaktan gelsin diye burada.
 */
export const SAKLANANLAR = [
  { baslik: 'Veli onayı kanıtı',
    sebep: 'Reşit olmayan bir kullanıcının velisinden onay alındığının kanıtı. '
         + 'Onayın varlığını sonradan ispatlayamazsak veri işlememiz hukuka aykırı hale gelir.' },
  { baslik: 'İmzalanmış sözleşmeler',
    sebep: 'Türk Ticaret Kanunu ve Vergi Usul Kanunu ticari belgelerin 10 yıl '
         + 'saklanmasını zorunlu kılıyor. Kişisel veri değil, sözleşme kaydıdır.' },
  { baslik: 'Hakkında yapılmış şikâyet kayıtları',
    sebep: 'Kullanıcı güvenliği incelemeleri; hesabı silip yeniden açarak '
         + 'incelemeden kaçılmasını engeller.' },
];

/** Firebase kimlik silmek için yaklaşık 5 dakikalık giriş ister; pay bırakıldı. */
const TAZE_GIRIS_MS = 4 * 60 * 1000;

/** Bir alt koleksiyonun tamamını siler. Boşsa sessizce geçer. */
async function altKoleksiyonuSil(yol) {
  const snap = await getDocs(collection(db, ...yol));
  for (const d of snap.docs) await deleteDoc(d.ref);
  return snap.size;
}

/**
 * Hesabı ve silinebilir tüm verisini kaldırır.
 *
 * @param rol  users/{uid}.role — hangi kurum kaydının silineceğini belirler
 * @param ilerleme(metin)  arayüze adım bildirir; ağ yavaşken ekran donuk kalmasın
 * @throws 'yeniden-giris' — Firebase son girişin taze olmasını istiyor
 */
export async function hesabiSil(rol = 'sporcu', ilerleme = () => {}) {
  const u = auth.currentUser;
  if (!u) throw new Error('Oturum bulunamadı. Tekrar giriş yapıp deneyin.');
  const uid = u.uid;

  // Taze giriş şartı EN BAŞTA: veri silinip kimlik kalırsa kişi bu ekrana bir daha ulaşamıyordu.
  if (!(Date.now() - Date.parse(u.metadata?.lastSignInTime) < TAZE_GIRIS_MS)) {
    const hata = new Error('Güvenlik gereği önce çıkış yapıp yeniden giriş yapman gerekiyor. '
      + 'Girişten sonra birkaç dakika içinde bu ekrana dönüp silebilirsin. Henüz hiçbir şey silinmedi.');
    hata.code = 'yeniden-giris';
    throw hata;
  }

  // ─ 1. Videolar: önce dosya, sonra kayıt ─
  // Ters sırada yapılırsa dosyanın adresi kaybolur ve Storage'da yetim
  // 200 MB'lık video kalır — silinmesi imkânsız hale gelir.
  ilerleme('Videolar siliniyor…');
  const videolar = await getDocs(collection(db, 'sporcular', uid, 'videolar'));
  for (const d of videolar.docs) {
    const yol = d.data()?.path;
    if (yol) {
      try {
        await deleteObject(ref(storage, yol));
      } catch (e) {
        // Dosya zaten yoksa kayıt silmeyi engellemesin.
        if (e.code !== 'storage/object-not-found') console.warn('video dosyası:', e.message);
      }
    }
    await deleteDoc(d.ref);
  }

  ilerleme('Ölçümler ve gönderiler siliniyor…');
  await altKoleksiyonuSil(['sporcular', uid, 'performans']);
  await altKoleksiyonuSil(['sporcular', uid, 'sosyalGonderiler']);
  for (const alt of ['yol', 'yonlendirme']) await altKoleksiyonuSil(['sporcular', uid, alt]);

  // Adını taşıyan duyurular (yeni video, sponsorluk)
  const duyurular = await getDocs(query(collection(db, 'bildirimler'), where('sporcuUid', '==', uid)));
  for (const d of duyurular.docs) await deleteDoc(d.ref);

  // ─ 2. Eşleşmeler ─
  // İki yönü de silinmeli: kullanıcı hem gözlemci hem hedef olabilir.
  // Hedef taraftaki kayıt sporcunun ADINI ve ŞEHRİNİ taşıyor; bırakılırsa
  // hesap silindikten sonra da kişisel veri ortada kalır.
  ilerleme('Eşleşmeler siliniyor…');
  for (const alan of ['scoutId', 'athleteId']) {
    const snap = await getDocs(query(collection(db, 'matches'), where(alan, '==', uid)));
    for (const d of snap.docs) await deleteDoc(d.ref);
  }

  // Profil fotoğrafı ve (kulüpse) temsilciye gönderdiği aday sporcuların adları
  try {
    const yol = (await getDoc(doc(db, 'sporcular', uid))).data()?.fotoYol;
    if (yol) await deleteObject(ref(storage, yol));
  } catch (e) { console.warn('fotoğraf dosyası:', e.message); }
  if (rol === 'kulup') {
    for (const alt of ['sponsorlar', 'takvim', 'egitim']) await altKoleksiyonuSil(['kulupler', uid, alt]);
    const adaylar = await getDocs(query(collection(db, 'pendingAthletes'), where('ekleyenKulup', '==', uid)));
    for (const d of adaylar.docs) await deleteDoc(d.ref);
  }

  if (rol === 'federasyon') await altKoleksiyonuSil(['federasyonlar', uid, 'egitim']);

  // ─ 3. Profil kayıtları ─
  ilerleme('Profil siliniyor…');
  if (rol === 'sporcu') {
    try { await deleteDoc(doc(db, 'sponsorKartlari', uid)); } catch (e) { console.warn('sponsor kartı silinemedi:', e.message); }
  }
  const kurumKoleksiyonu = { kulup: 'kulupler', federasyon: 'federasyonlar', temsilci: 'ilTemsilcileri' }[rol];
  for (const kol of ['sporcular', kurumKoleksiyonu].filter(Boolean)) {
    try { await deleteDoc(doc(db, kol, uid)); }
    catch (e) { console.warn(`${kol} silinemedi:`, e.message); }
  }
  if (rol === 'sponsor') {
    try { await deleteDoc(doc(db, 'sponsorTercihleri', uid)); } catch (e) { console.warn('sponsor tercihi silinemedi:', e.message); }
  }
  try {
    for (const d of (await getDocs(query(collection(db, 'hukukIzleri'), where('uid', '==', uid)))).docs) await deleteDoc(d.ref);
  } catch (e) { console.warn('hukuk kayıtları silinemedi:', e.message); }
  try { await deleteDoc(doc(db, 'hukukOzet', uid)); } catch (e) { console.warn('onay özeti silinemedi:', e.message); }
  try {
    await deleteDoc(doc(db, 'kocOzet', uid));
    for (const d of (await getDocs(query(collection(db, 'ajanGeri'), where('uid', '==', uid)))).docs) await deleteDoc(d.ref);
  } catch (e) { console.warn('ajan kayıtları silinemedi:', e.message); }
  try {
    for (const d of (await getDocs(query(collection(db, 'destekSorulari'), where('uid', '==', uid)))).docs) await deleteDoc(d.ref);
  } catch (e) { console.warn('destek soruları silinemedi:', e.message); }
  await deleteDoc(doc(db, 'users', uid));

  // ─ 4. Kimlik — EN SON ─
  ilerleme('Hesap kapatılıyor…');
  try {
    await deleteUser(u);
  } catch (e) {
    if (e.code === 'auth/requires-recent-login') {
      // Verisi çoktan silindi; kimliği silmek için taze oturum gerekiyor.
      // Kullanıcıyı çıkarıp yeniden giriş yaptırmak tek yol.
      await signOut(auth);
      const hata = new Error(
        'Verilerin silindi. Güvenlik gereği hesabın tamamen kapanması için '
        + 'tekrar giriş yapıp bu adımı bir kez daha çalıştırman gerekiyor.',
      );
      hata.code = 'yeniden-giris';
      throw hata;
    }
    throw e;
  }
}
