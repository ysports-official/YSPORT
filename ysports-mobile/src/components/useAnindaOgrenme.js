/** Ajan ekranlarının ortak öğrenme verisi: yöneticinin öğrettikleri (canlı) ve kişinin bu telefondaki konu seçimleri. */
import { useCallback, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { addDoc, collection, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../services/FirebaseConfig';
import { secimEkle } from '../services/anindaOgrenme';

export const soruGonder = (soru, rol) => addDoc(collection(db, 'destekSorulari'), { uid: auth.currentUser.uid, soru: soru.slice(0, 2000), rol: rol || 'sporcu', createdAt: serverTimestamp() });

export default function useAnindaOgrenme() {
  const k = `ajanSecim_${auth.currentUser?.uid || ''}`;
  const [ogrenilen, setOgrenilen] = useState([]);
  const [secimler, setSecimler] = useState([]);
  useEffect(() => onSnapshot(collection(db, 'ajanBilgi'), (s) => setOgrenilen(s.docs.map((d) => ({ ...d.data(), id: d.id }))), () => {}), []);
  useEffect(() => { AsyncStorage.getItem(k).then((v) => setSecimler(JSON.parse(v || '[]'))).catch(() => {}); }, [k]);
  const secti = useCallback((ajan, soru, id) => setSecimler((l) => {
    const y = secimEkle(l, ajan, soru, id);
    AsyncStorage.setItem(k, JSON.stringify(y)).catch(() => {});
    return y;
  }), [k]);
  return { ogrenilen, secimler, secti };
}
