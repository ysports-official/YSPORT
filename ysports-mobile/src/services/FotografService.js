/**
 * Y SPORTS — Profil fotoğrafı
 *
 * Depolama yolu: profil/{uid}/{timestamp}.{ext}
 * Kayıt:        sporcular/{uid}.fotoUrl
 *
 * ÇOCUK KORUMASI: fotoğrafın görünürlüğü ayrı hesaplanmaz, sporcu kaydındaki
 * `visibility` neyse odur (18 yaş altı => 'restricted'). storage.rules aynı
 * alanı okuyor. Tek kaynak; iki yerde ayrı yaş hesabı yapılırsa biri
 * güncellenip diğeri unutulur.
 *
 * KONUM SIZINTISI: telefon fotoğrafları EXIF içinde GPS koordinatı taşır ve
 * KVKK metnimiz "GPS koordinatı işlenmez" diyor. `allowsEditing: true` ile
 * kırpma zorunlu tutuluyor; kırpma görseli yeniden kodlar ve pratikte EXIF'i
 * düşürür. Bu TAM BİR GARANTİ DEĞİLDİR — kesin çözüm sunucu tarafında
 * yeniden kodlamaktır (veli onayı sunucusuyla aynı işe bağlı).
 */
import * as ImagePicker from 'expo-image-picker';
import { ref, deleteObject } from 'firebase/storage';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { storage, db } from './FirebaseConfig';
import { hukukBak, kisiDurumu } from './HukukServisi';
import { dogrulaGorsel, dosyaUzantisi, icerikTuru, yolOlustur } from './fotografKurallari';
import { dosyaYukle } from './yerelDosya';
import { guvenlikHatirlat } from './guvenlikHatirlatma';

/** Galeriden fotoğraf seçtirir. İptal edilirse null döner. */
export async function fotografSec() {
  if (!await guvenlikHatirlat('fotoğrafı')) return null;
  const izin = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!izin.granted) throw new Error('Galeri izni verilmedi. Ayarlardan izin verebilirsin.');

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,   // kırpma EXIF'i düşürür (bkz. dosya başlığı)
    aspect: [1, 1],        // profil dairesel gösteriliyor; kare olmayan kırpılır
    quality: 0.8,          // yeniden kodlama + boyut düşürme
  });
  if (res.canceled || !res.assets?.length) return null;

  const a = res.assets[0];
  const hata = dogrulaGorsel({ fileSize: a.fileSize, uri: a.uri, width: a.width, height: a.height });
  if (hata) throw new Error(hata);

  return { uri: a.uri, sizeBytes: a.fileSize ?? null, width: a.width, height: a.height };
}

/**
 * Fotoğrafı yükler ve sporcu kaydına yazar.
 * @param onProgress (0-100)
 * @returns { url, path }
 */
export async function fotografYukle(uid, secim, onProgress) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  if (!secim?.uri) throw new Error('Fotoğraf seçilmedi.');
  hukukBak('fotograf', await kisiDurumu(uid));

  const uz = dosyaUzantisi(secim.uri);
  const yol = yolOlustur(uid, uz);

  const url = await dosyaYukle(secim.uri, yol, icerikTuru(uz), onProgress);

  // Eski fotoğrafın yolunu al ki yükleme başarılı olduktan SONRA silelim.
  // Önce silip sonra yüklersek, yükleme patladığında kullanıcı fotoğrafsız kalır.
  let eskiYol = null;
  try {
    const snap = await getDoc(doc(db, 'sporcular', uid));
    if (snap.exists()) eskiYol = snap.data().fotoYol || null;
  } catch (_) { /* okunamazsa eski dosya kalır; kotayı biraz yer, veri kaybı olmaz */ }

  await setDoc(doc(db, 'sporcular', uid), {
    fotoUrl: url,
    fotoYol: yol,
    fotoGuncellendi: serverTimestamp(),
  }, { merge: true });

  if (eskiYol && eskiYol !== yol) {
    try { await deleteObject(ref(storage, eskiYol)); } catch (_) { /* yoksa sorun değil */ }
  }

  return { url, path: yol };
}

/** Fotoğrafı kaldırır: önce kayıt, sonra dosya. */
export async function fotografKaldir(uid) {
  if (!uid) throw new Error('Oturum bulunamadı.');

  let yol = null;
  try {
    const snap = await getDoc(doc(db, 'sporcular', uid));
    if (snap.exists()) yol = snap.data().fotoYol || null;
  } catch (_) { /* yoksay */ }

  // Kayıt önce temizlenir: dosya silinip kayıt kalırsa ekranda kırık görsel çıkar.
  await setDoc(doc(db, 'sporcular', uid), {
    fotoUrl: null, fotoYol: null, fotoGuncellendi: serverTimestamp(),
  }, { merge: true });

  if (yol) {
    try { await deleteObject(ref(storage, yol)); } catch (_) { /* zaten yoksa sorun değil */ }
  }
}
