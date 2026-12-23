/**
 * Telefondaki dosyayı Storage'a yükler (video ve profil fotoğrafı).
 *
 * NEDEN Firebase'in uploadBytes'ı DEĞİL: önce dosyadan blob ister.
 *  - fetch(uri).blob(): Expo 56 `fetch`i kendi sürümüyle değiştirdi; React Native
 *    o blob'u kuramıyor ve HER yükleme "Creating blobs from 'ArrayBuffer'..." ile düşüyordu.
 *  - XMLHttpRequest blob'u çalışır ama dosyanın tamamını belleğe alır; büyük video çökertir.
 * expo-file-system dosyayı diskten akıtır. storage.rules aynen geçerlidir (kullanıcının jetonu gider).
 */
import { createUploadTask, FileSystemUploadType } from 'expo-file-system/legacy';
import { ref, getDownloadURL } from 'firebase/storage';
import { auth, storage } from './FirebaseConfig';
import { yuklemeAdresi, yuklemeHatasi } from './yuklemeKurallari';

/** @param onProgress (0-100)  @returns indirme adresi */
export async function dosyaYukle(uri, yol, tur, onProgress) {
  if (!auth.currentUser) throw new Error('Oturum bulunamadı. Yeniden giriş yap.');
  const jeton = await auth.currentUser.getIdToken();
  const gorev = createUploadTask(yuklemeAdresi(storage.app.options.storageBucket, yol), uri, {
    httpMethod: 'POST',
    uploadType: FileSystemUploadType.BINARY_CONTENT,
    headers: { Authorization: `Firebase ${jeton}`, 'Content-Type': tur },
  }, (s) => s.totalBytesExpectedToSend > 0 && onProgress?.(Math.round((s.totalBytesSent / s.totalBytesExpectedToSend) * 100)));

  let yanit;
  try { yanit = await gorev.uploadAsync(); } catch (e) {
    throw new Error(`Bağlantı koptu ya da dosya okunamadı. Yeniden dene. (${e.message})`);
  }
  const hata = yuklemeHatasi(yanit?.status);
  if (hata) throw new Error(hata);
  return getDownloadURL(ref(storage, yol));
}
