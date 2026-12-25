// Depolama kural testi — YEREL emülatör, canlı veriye dokunmaz. Java 17+ gerekir.
//   npx firebase-tools@13 emulators:exec --only firestore,storage --project demo-ysports "node ysports-mobile/scripts/depoKuralTesti.mjs"
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, setLogLevel } from 'firebase/firestore';
import { getStorage, connectStorageEmulator, ref, uploadBytes, getMetadata, deleteObject } from 'firebase/storage';

if (!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_STORAGE_EMULATOR_HOST) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const [fh, fp] = process.env.FIRESTORE_EMULATOR_HOST.split(':'), [sh, sp] = process.env.FIREBASE_STORAGE_EMULATOR_HOST.split(':');
const app = (uid) => initializeApp({ projectId: 'demo-ysports', apiKey: 'x', storageBucket: 'demo-ysports.appspot.com' }, uid);
const sahip = getFirestore(app('sahip')); connectFirestoreEmulator(sahip, fh, +fp, { mockUserToken: 'owner' });
const kur = (yol, v) => setDoc(doc(sahip, yol), v);
const dep = {};
const D = (uid, yol) => {
  if (!dep[uid]) { dep[uid] = getStorage(app('d-' + uid)); connectStorageEmulator(dep[uid], sh, +sp, { mockUserToken: { sub: uid, user_id: uid } }); }
  return ref(dep[uid], yol);
};
await kur('sporcular/c', { visibility: 'restricted', kulup: 'A' });
await kur('sporcular/y', { visibility: 'public', kulup: 'A' });
await kur('kulupler/k', { kulupAdi: 'A', onayli: true });
for (const u of ['c', 'y']) await kur(`users/${u}`, { role: 'sporcu' });
await kur('users/iz', { role: 'izleyici' });
await kur('admins/ad', { x: 1 });
let n = 0, kaldi = 0;
async function dene(ad, izin, is) {
  let g; try { await is(); g = true; } catch (e) { g = e.code === 'storage/unauthorized' ? false : e.code || e.message; }
  n++; if (g !== izin) { kaldi++; console.log(`KALDI ${ad}: beklenen ${izin}, gelen ${g}`); }
}
const yaz = (uid, yol, tur) => () => uploadBytes(D(uid, yol), new Uint8Array([1, 2, 3]), { contentType: tur });
const oku = (uid, yol) => () => getMetadata(D(uid, yol));
for (const u of ['c', 'y']) {
  await dene(`${u} fotoğraf yükler`, true, yaz(u, `profil/${u}/f.jpg`, 'image/jpeg'));
  await dene(`${u} video yükler`, true, yaz(u, `videos/${u}/v.mp4`, 'video/mp4'));
  await dene(`${u} kendi dosyasını okur`, true, oku(u, `videos/${u}/v.mp4`));
}
await dene('kaydı olmayan kendi fotoğrafını yükler', true, yaz('yeni', 'profil/yeni/f.jpg', 'image/jpeg'));
await dene('kaydı olmayan kendi fotoğrafını okur', true, oku('yeni', 'profil/yeni/f.jpg'));
await dene('kulüp gizli çocuğun videosunu açamaz', false, oku('k', 'videos/c/v.mp4'));
await dene('kulüp gizli çocuğun fotoğrafını açamaz', false, oku('k', 'profil/c/f.jpg'));
await dene('yabancı gizli çocuğun videosunu açamaz', false, oku('z', 'videos/c/v.mp4'));
await dene('herkes açık profilin videosunu açar', true, oku('z', 'videos/y/v.mp4'));
await dene('yönetici gizli videoyu inceler', true, oku('ad', 'videos/c/v.mp4'));
await dene('başkasının klasörüne yüklenemez', false, yaz('z', 'videos/c/x.mp4', 'video/mp4'));
await dene('SVG fotoğraf yüklenemez', false, yaz('y', 'profil/y/a.svg', 'image/svg+xml'));
await dene('video klasörüne başka dosya yüklenemez', false, yaz('y', 'videos/y/a.html', 'text/html'));
await dene('izleyici video depolayamaz', false, yaz('iz', 'videos/iz/v.mp4', 'video/mp4'));
await dene('hesap kaydı olmayan video depolayamaz', false, yaz('yeni', 'videos/yeni/v.mp4', 'video/mp4'));
await dene('sporcu kendi videosunu siler', true, () => deleteObject(D('y', 'videos/y/v.mp4')));
await dene('sporcu kendi fotoğrafını siler', true, () => deleteObject(D('y', 'profil/y/f.jpg')));
console.log(`${n - kaldi}/${n} geçti`);
process.exit(kaldi ? 1 : 0);
