// Firestore kural testi — YEREL emülatör, canlı veriye dokunmaz. Java 17+ gerekir.
//   npx firebase-tools@13 emulators:exec --only firestore --project demo-ysports "node ysports-mobile/scripts/kuralTesti.mjs"
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, updateDoc, deleteDoc, serverTimestamp, setLogLevel } from 'firebase/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const [ev, kapi] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const dbler = {};
const kim = (uid) => {
  if (!dbler[uid]) {
    dbler[uid] = getFirestore(initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, uid));
    connectFirestoreEmulator(dbler[uid], ev, +kapi, { mockUserToken: uid === 'sahip' ? 'owner' : { sub: uid, user_id: uid } });
  }
  return dbler[uid];
};
const kur = (yol, v) => setDoc(doc(kim('sahip'), yol), v);
await kur('users/s1', { role: 'sporcu' });
await kur('sporcular/s1', { kulup: 'A Kulübü', sehir: 'Samsun', visibility: 'restricted' });
await kur('sporcular/s2', { visibility: 'restricted' });   // kulübü ve ili boş
await kur('kulupler/kA', { kulupAdi: 'A Kulübü', onayli: true });
await kur('kulupler/kB', { kulupAdi: 'B Kulübü', onayli: true });
await kur('kulupler/kX', { kulupAdi: 'A Kulübü', onayli: false });
await kur('kulupler/kBos', { onayli: true });
await kur('ilTemsilcileri/tS', { il: 'Samsun', onayli: true });
await kur('ilTemsilcileri/tI', { il: 'İzmir', onayli: true });
await kur('ilTemsilcileri/tBos', { onayli: true });

const mac = { sporAdi: 'Futbol', sure: 60, cekim: 'canli', olaylar: [{ k: 'sut', t: 1, s: 1 }], kaynak: 'mac_analizi' };
const onay = (uid, tur) => ({ onaylayan: uid, onayTur: tur, onayTarihi: serverTimestamp() });
const P = (uid, id, s = 's1') => doc(kim(uid), `sporcular/${s}/performans/${id}`);
let kaldi = 0, n = 0;
async function dene(ad, izin, is) {
  let g; try { await is(); g = true; } catch (e) { g = e.code === 'permission-denied' ? false : e.message; }
  n++; if (g !== izin) { kaldi++; console.log(`KALDI ${ad}: beklenen ${izin}, gelen ${g}`); }
}
const yeni = (uid, id, ek, s) => () => setDoc(P(uid, id, s), { ...mac, createdAt: serverTimestamp(), ...ek });

await dene('sporcu kendi sayımını yazar', true, yeni('s1', 'm1'));
await dene('sporcu ölçüm formu yazar', true, () => setDoc(P('s1', 'f1'), { olcumler: { gol: 1 } }));
await dene('sporcu onaysız kaydını düzeltir', true, () => updateDoc(P('s1', 'm1'), { sure: 61 }));
await dene('sporcu onaylı kayıt uyduramaz', false, yeni('s1', 'm2', onay('s1', 'kulup')));
await dene('sporcu kulüp adına onay uyduramaz', false, yeni('s1', 'm2', onay('kA', 'kulup')));
await dene('sporcu sonradan onay ekleyemez', false, () => updateDoc(P('s1', 'm1'), onay('s1', 'kulup')));
await dene('başka kulüp onaylayamaz', false, () => updateDoc(P('kB', 'm1'), onay('kB', 'kulup')));
await dene('onaysız kulüp onaylayamaz', false, () => updateDoc(P('kX', 'm1'), onay('kX', 'kulup')));
await dene('başka ilin temsilcisi onaylayamaz', false, () => updateDoc(P('tI', 'm1'), onay('tI', 'temsilci')));
await dene('kulüp temsilci gibi onaylayamaz', false, () => updateDoc(P('kA', 'm1'), onay('kA', 'temsilci')));
await dene('kulüp onaylarken sayıyı değiştiremez', false, () => updateDoc(P('kA', 'm1'), { ...onay('kA', 'kulup'), olaylar: [] }));
await dene('kulüp ölçüm formunu onaylayamaz', false, () => updateDoc(P('kA', 'f1'), onay('kA', 'kulup')));
await dene('kendi kulübü onaylar', true, () => updateDoc(P('kA', 'm1'), onay('kA', 'kulup')));
await dene('sporcu onaylı kaydı değiştiremez', false, () => updateDoc(P('s1', 'm1'), { sure: 9 }));
await dene('sporcu onaylı kaydın üstüne yazamaz', false, yeni('s1', 'm1'));
await dene('ikinci onay ilkini ezemez', false, () => updateDoc(P('tS', 'm1'), onay('tS', 'temsilci')));
await dene('kulüp sporcusu için sayar', true, yeni('kA', 'k1', onay('kA', 'kulup')));
await dene('temsilci ilindeki sporcu için sayar', true, yeni('tS', 't1', onay('tS', 'temsilci')));
await dene('kulüp onaysız kayıt açamaz', false, yeni('kA', 'k2'));
await dene('kulüp ek alan yazamaz', false, yeni('kA', 'k2', { ...onay('kA', 'kulup'), olcumler: { gol: 9 } }));
await dene('kulüp geçmiş tarihli kayıt açamaz', false, yeni('kA', 'k2', { ...onay('kA', 'kulup'), createdAt: new Date(0) }));
await dene('başka kulüp sayamaz', false, yeni('kB', 'k2', onay('kB', 'kulup')));
await dene('adsız kulüp, kulüpsüz sporcu eşleşmez', false, yeni('kBos', 'k2', onay('kBos', 'kulup'), 's2'));
await dene('ilsiz temsilci, ilsiz sporcu eşleşmez', false, yeni('tBos', 'k2', onay('tBos', 'temsilci'), 's2'));
await dene('kulüp kayıt silemez', false, () => deleteDoc(P('kA', 'k1')));
await dene('yabancı okuyamaz', false, () => getDoc(P('z', 'm1')));
await dene('kulüp okur', true, () => getDoc(P('kA', 'm1')));
await dene('sporcu onaylı kaydı silebilir (hesap silme)', true, () => deleteDoc(P('s1', 'm1')));
await dene('sporcu diğer alt koleksiyona yazar', true, () => setDoc(doc(kim('s1'), 'sporcular/s1/izinler/a'), { x: 1 }));
await dene('sporcu performans altına gizli yol açamaz', false, () => setDoc(doc(kim('s1'), 'sporcular/s1/performans/k1/x/y'), { x: 1 }));
console.log(`${n - kaldi}/${n} geçti`);
process.exit(kaldi ? 1 : 0);
