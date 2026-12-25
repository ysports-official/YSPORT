// Veli onayı uçtan uca: gerçek oturum, gerçek doğrulama bağlantısı. YEREL emülatör.
//   npx firebase-tools@13 emulators:exec --only auth,firestore --project demo-ysports "node ysports-mobile/scripts/veliAkisTesti.mjs"
import assert from 'node:assert';
import { initializeApp } from 'firebase/app';
import { applyActionCode, connectAuthEmulator, createUserWithEmailAndPassword, getAuth, reload, sendEmailVerification } from 'firebase/auth';
import { collection, connectFirestoreEmulator, doc, getDocs, getFirestore, query, serverTimestamp, setDoc, setLogLevel, updateDoc, where } from 'firebase/firestore';

const F = process.env.FIRESTORE_EMULATOR_HOST, A = process.env.FIREBASE_AUTH_EMULATOR_HOST;
if (!F || !A) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const kur = (ad) => {
  const app = initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, ad), auth = getAuth(app), db = getFirestore(app);
  connectAuthEmulator(auth, `http://${A}`, { disableWarnings: true }); connectFirestoreEmulator(db, F.split(':')[0], +F.split(':')[1]);
  return { auth, db };
};
const red = (p) => assert.rejects(p, (e) => e.code === 'permission-denied');
const cocuk = kur('cocuk'), veli = kur('veli');
const c = (await createUserWithEmailAndPassword(cocuk.auth, 'cocuk@x.com', 'test1234')).user;
await setDoc(doc(cocuk.db, 'parentalConsents/ABCD2345'), { uid: c.uid, role: 'sporcu', athleteName: 'A', athleteEmail: c.email, birthDate: '2012-01-01', parentEmail: 'veli@x.com', status: 'pending', createdAt: serverTimestamp(), expiresAt: new Date(Date.now() + 36e5) }, { merge: true });
const v = (await createUserWithEmailAndPassword(veli.auth, 'veli@x.com', 'test1234')).user;
const liste = () => getDocs(query(collection(veli.db, 'parentalConsents'), where('parentEmail', '==', 'veli@x.com')));
const onayla = (db) => updateDoc(doc(db, 'parentalConsents/ABCD2345'), { status: 'approved', parentName: 'V', parentTc: null, permissions: {}, approvedAt: serverTimestamp(), consentProof: { jetonKimligi: 'ABCD2345', metinSurumleri: {}, onayZamani: serverTimestamp() } });
await red(liste()); await red(onayla(veli.db)); await red(onayla(cocuk.db));
await sendEmailVerification(v);
const kodlar = (await (await fetch(`http://${A}/emulator/v1/projects/demo-ysports/oobCodes`)).json()).oobCodes;
await applyActionCode(veli.auth, kodlar.find((k) => k.email === 'veli@x.com').oobCode);
await reload(v); assert.equal(v.emailVerified, true); await v.getIdToken(true);
assert.equal((await liste()).size, 1);
await onayla(veli.db);
await updateDoc(doc(veli.db, 'parentalConsents/ABCD2345'), { status: 'revoked', revokedAt: serverTimestamp() });
console.log('veli akışı geçti');
process.exit(0);
