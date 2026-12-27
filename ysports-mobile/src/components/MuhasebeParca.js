/** Muhasebe ve Ödeme takibi ekranlarının ortak parçaları: veri okuma, tutar/tarih yazımı, satır ve alan. */
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { renk } from '../theme';

const iki = (n) => String(n).padStart(2, '0');
export const gunYaz = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export const bugun = () => gunYaz(new Date());
export const goster = (t) => t.split('-').reverse().join('.');
export const tl = (k) => {
  const m = Math.abs(k);
  return `${k < 0 ? '-' : ''}${String(Math.floor(m / 100)).replace(/\B(?=(\d{3})+$)/g, '.')},${iki(m % 100)} TL`;
};

// ponytail: koleksiyonların tamamı okunur (eksik okuma yanlış sonuç verir); binlerce kayıtta ay ay toplama geçilir.
/** veri null: yükleniyor ya da okunamadı. Üçü de gelmeden hesap ve denetim yapılmaz. */
export function useMuhasebe() {
  const [v, setV] = useState({});
  const [hata, setHata] = useState(false);
  useEffect(() => {
    const dinle = ['defter', 'anlasmalar', 'anlasmaOlaylari'].map((ad) => onSnapshot(collection(db, ad), (s) => {
      setV((o) => ({ ...o, [ad]: s.docs.map((d) => { const x = d.data(); return { ...x, id: d.id, giris: gunYaz(x.at?.toDate?.() || new Date()) }; }) }));
    }, () => setHata(true)));
    return () => dinle.forEach((f) => f());
  }, []);
  const hazir = !hata && v.defter && v.anlasmalar && v.anlasmaOlaylari;
  return { hata, veri: hazir ? { defter: v.defter, anlasmalar: v.anlasmalar, olaylar: v.anlasmaOlaylari } : null };
}

export const Alan = ({ ad, ...p }) => (
  <View style={{ gap: 4 }}>
    <Text style={st.solgun}>{ad}</Text>
    <TextInput style={st.girdi} placeholderTextColor={renk.metinSolgun} accessibilityLabel={ad} {...p} />
  </View>
);
export const Satir = ({ ad, deger, kalin }) => (
  <View style={st.satir}><Text style={[kalin ? st.metin : st.solgun, { flexShrink: 1 }]}>{ad}</Text><Text style={[st.metin, kalin && { fontWeight: '700' }]}>{deger}</Text></View>
);
export const Dugme = ({ yazi, ikincil, pasif, onPress }) => (
  <TouchableOpacity style={[st.dugme, ikincil && st.ikincil, pasif && { opacity: 0.5 }]} disabled={pasif} onPress={onPress}><Text style={st.dugmeYazi}>{yazi}</Text></TouchableOpacity>
);

export const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ic: { padding: 16, gap: 12, paddingBottom: 60 },
  bolum: { color: renk.metin, fontSize: 17, fontWeight: '700' },
  kart: { backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, gap: 10, borderWidth: 1, borderColor: renk.cizgi },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  metin: { color: renk.metin, fontSize: 15 },
  solgun: { color: renk.metinIkinci, fontSize: 13, lineHeight: 18 },
  uyari: { color: renk.uyari, fontSize: 14 },
  girdi: { backgroundColor: renk.zemin, color: renk.metin, borderRadius: 10, borderWidth: 1, borderColor: renk.cizgi, padding: 10, fontSize: 15 },
  sira: { flexDirection: 'row', gap: 10 },
  dugme: { flex: 1, backgroundColor: renk.vurgu, borderRadius: 10, padding: 12, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontWeight: '700', textAlign: 'center' },
  ok: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  okYazi: { color: renk.metin, fontSize: 28 },
});
