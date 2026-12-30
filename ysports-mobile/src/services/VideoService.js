/**
 * Y SPORTS — Video yükleme
 *
 * Zincirin ilk halkası: video olmadan ölçüm de SGD puanı da havada kalır.
 *
 * Depolama yolu: videos/{uid}/{timestamp}.{ext}
 * Kayıt:        sporcular/{uid}/videolar/{docId}
 *
 * 18 yaş altı: video `visibility: 'restricted'` yüklenir — sporcu kaydındaki
 * visibility neyse video da onu alır (tek kaynak, ayrı yaş hesabı yapılmaz).
 */
import * as ImagePicker from 'expo-image-picker';
import {
  collection, addDoc, getDoc, getDocs, deleteDoc, doc, query, where, orderBy, onSnapshot, serverTimestamp,
} from 'firebase/firestore';
import { ref, deleteObject } from 'firebase/storage';
import { db, storage } from './FirebaseConfig';
import { hukukBak, kisiDurumu } from './HukukServisi';
import { validateAsset, dosyaUzantisi, icerikTuru } from './videoRules';
import { dosyaYukle } from './yerelDosya';
import { guvenlikHatirlat } from './guvenlikHatirlatma';

/** Galeriden video seçtirir. İptal edilirse null döner. */
export async function pickVideo() {
  if (!await guvenlikHatirlat('videoyu')) return null;
  const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!perm.granted) throw new Error('Galeri izni verilmedi. Ayarlardan izin verin.');

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    videoMaxDuration: 180,
    quality: 1,
  });
  if (res.canceled || !res.assets?.length) return null;

  const a = res.assets[0];
  const err = validateAsset({ fileSize: a.fileSize, durationMs: a.duration });
  if (err) throw new Error(err);

  return {
    uri: a.uri,
    seconds: a.duration ? Math.round(a.duration / 1000) : null,
    sizeBytes: a.fileSize ?? null,
  };
}

/**
 * Seçilen videoyu Storage'a yükler, Firestore'a kaydını yazar.
 * @param onProgress (0-100) yüzde
 * @returns kaydedilen doküman verisi
 */
export async function uploadVideo(uid, asset, title, onProgress, yayinlayanAdi) {
  if (!uid) throw new Error('Oturum bulunamadı.');
  const kisi = await kisiDurumu(uid);
  hukukBak('video', kisi);

  // Görünürlük sporcu kaydından gelir — reşit olmayan otomatik 'restricted'
  const snap = await getDoc(doc(db, 'sporcular', uid));
  // ve "genel keşif akışında yayın" rızası yoksa video akışa çıkmaz (Açık Rıza Beyanı).
  const visibility = snap.exists() && snap.data().visibility === 'public' && kisi.rizaKesfet
    ? 'public'
    : 'restricted';

  // Uzantı çıkarımı videoRules'ta ve test ediliyor: URI'de nokta yoksa eski
  // kod TÜM URI'yi uzantı sanıyordu ve yola '/' girince storage.rules'taki
  // videos/{uid}/{file} kalıbı eşleşmediği için yükleme reddediliyordu.
  const ext  = dosyaUzantisi(asset.uri);
  const path = `videos/${uid}/${Date.now()}.${ext}`;

  const url = await dosyaYukle(asset.uri, path, icerikTuru(ext), onProgress);
  const data = {
    title: title?.trim() || 'Performans videosu',
    url, path, visibility,
    durationSec: asset.seconds,
    sizeBytes: asset.sizeBytes,
    // ponytail: AI onayı henüz yok — insan/otomasyon sonradan 'approved' yazar
    reviewStatus: 'pending',
    createdAt: serverTimestamp(),
  };
  const created = await addDoc(collection(db, 'sporcular', uid, 'videolar'), data);

  // Herkese açık video → bildirim kaydı. Şu an uygulama içinde "yeni video"
  // rozetini besliyor; telefon bildirimi için iki şey daha gerekiyor:
  //   1) expo-notifications (native modül → yeni APK)
  //   2) Cloud Functions ile dağıtım (Blaze planı gerekiyor, proje Kıvılcım'da)
  // Kayıt bugünden tutuluyor ki push açıldığında geçmiş kaybolmasın.
  if (visibility === 'public') {
    try {
      await addDoc(collection(db, 'bildirimler'), {
        tur: 'yeni_video',
        sporcuUid: uid,
        sporcuAdi: yayinlayanAdi || 'Bir sporcu',
        videoId: created.id,
        videoBaslik: data.title,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      // Bildirim yazılamazsa video yine de yüklenmiş sayılır
      console.warn('[bildirim]', e.message);
    }
  }

  return { id: created.id, ...data, kucuk: kisi.kucuk };
}

/** Videoyu siler: önce dosya (kayıt giderse adresi kaybolur), sonra kayıt ve "yeni video" bildirimi. */
export async function videoSil(uid, v) {
  if (v.path) {
    try { await deleteObject(ref(storage, v.path)); }
    catch (e) { if (e.code !== 'storage/object-not-found') throw new Error('Dosya silinemedi. İnternetini kontrol edip yeniden dene.'); }
  }
  await deleteDoc(doc(db, 'sporcular', uid, 'videolar', v.id));
  try {
    const s = await getDocs(query(collection(db, 'bildirimler'), where('sporcuUid', '==', uid)));
    for (const d of s.docs) if (d.data().videoId === v.id) await deleteDoc(d.ref);
  } catch (e) { console.warn('[bildirim sil]', e.message); }
}

/** Sporcunun videolarını canlı dinler. Aboneliği iptal eden fonksiyon döner. */
export function watchVideos(uid, cb, onError) {
  const q = query(collection(db, 'sporcular', uid, 'videolar'), orderBy('createdAt', 'desc'));
  return onSnapshot(q,
    snap => cb(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    onError,
  );
}
