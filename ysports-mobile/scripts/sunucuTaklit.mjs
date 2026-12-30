// functions/index.js'i yerel emülatörde çalıştırmak için firebase-functions ve firebase-admin'in KULLANILAN parçaları.
// ponytail: gerçek paket değil; yeni bir çağrı eklenirse burada da yazılmalı (yoksa sınav patlar). Yayından önce gerçek deploy denemesi ayrıca gerekir.
import { initializeApp as ac, getApps } from 'firebase/app';
import * as F from 'firebase/firestore';
export const onSchedule = (ayar, f) => Object.assign(f, { ayar });
export const onDocumentWritten = (yol, f) => Object.assign(f, { yol });
export const onDocumentUpdated = onDocumentWritten;
export const defineSecret = () => ({ value: () => 'deneme-anahtari' });
export const initializeApp = () => {};
export const FieldValue = { serverTimestamp: F.serverTimestamp };
let db;
const belge = (r) => ({
  id: r.id, path: r.path, get parent() { return { id: r.parent.id, parent: r.parent.parent && belge(r.parent.parent) }; },
  get: async () => anlik(await F.getDoc(r)), set: (v) => F.setDoc(r, v), update: (v) => F.updateDoc(r, v),
  create: (v) => F.runTransaction(db, async (t) => { if ((await t.get(r)).exists()) throw Object.assign(new Error('ALREADY_EXISTS'), { code: 6 }); t.set(r, v); }),
});
const anlik = (s) => ({ id: s.id, ref: belge(s.ref), exists: s.exists(), data: () => s.data() });
const sorgu = (q) => ({
  where: (...a) => sorgu(F.query(q, F.where(...a))), limit: (n) => sorgu(F.query(q, F.limit(n))), orderBy: (...a) => sorgu(F.query(q, F.orderBy(...a))),
  add: (v) => F.addDoc(q, v), get: async () => { const s = await F.getDocs(q); return { size: s.size, docs: s.docs.map(anlik) }; },
});
export const getFirestore = () => {
  if (!db) {
    const [ev, kapi] = (process.env.FIRESTORE_EMULATOR_HOST || '').split(':');
    if (!kapi || !/^(127\.0\.0\.1|localhost)$/.test(ev)) throw new Error('Yalnız yerel emülatör');
    db = F.getFirestore(getApps()[0] || ac({ projectId: 'demo-ysports', apiKey: 'x' })); F.connectFirestoreEmulator(db, ev, +kapi, { mockUserToken: 'owner' });
  }
  return { doc: (y) => belge(F.doc(db, y)), collection: (y) => sorgu(F.collection(db, y)), collectionGroup: (y) => sorgu(F.collectionGroup(db, y)) };
};
