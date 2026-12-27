/**
 * DESTEK — kullanıcı soru yazar (destekSorulari). Destek ajanı taslak cevap önerir,
 * yönetici onaylayınca cevap buraya düşer. Kural: yalnız uid/soru/createdAt, ≤2000 karakter.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, addDoc, query, where, onSnapshot, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { renk } from '../../theme';
import PanelBaslik from '../../components/PanelBaslik';

export default function DestekScreen({ navigation }) {
  const uid = auth.currentUser?.uid || '';
  const [soru, setSoru] = useState('');
  const [liste, setListe] = useState([]);
  const [mesgul, setMesgul] = useState(false);
  const [okunamadi, setOkunamadi] = useState(false);

  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(query(collection(db, 'destekSorulari'), where('uid', '==', uid)), (s) => {
      const l = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      l.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setListe(l); setOkunamadi(false);
    }, () => setOkunamadi(true));
  }, [uid]);

  const gonder = async () => {
    const metin = soru.trim().slice(0, 2000);
    if (!metin) return;
    setMesgul(true);
    try {
      await addDoc(collection(db, 'destekSorulari'), { uid, soru: metin, createdAt: serverTimestamp() });
      setSoru('');
      Alert.alert('Gönderildi', 'Cevap bu sayfada görünecek.');
    } catch (e) { Alert.alert('Gönderilemedi', e.message); }
    setMesgul(false);
  };

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Destek" navigation={navigation} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16 }}>
        <Text style={st.baslik}>Sorunu yaz</Text>
        <Text style={st.solgun}>Şifre, kart numarası veya sağlık bilgisi yazma.</Text>
        <TextInput style={st.inp} multiline maxLength={2000} value={soru} onChangeText={setSoru}
          placeholder="Ör. Ölçümüm neden onaylanmadı?" placeholderTextColor={renk.metinSolgun} />
        <TouchableOpacity style={[st.btn, (!soru.trim() || mesgul) && { opacity: 0.5 }]} disabled={!soru.trim() || mesgul} onPress={gonder}>
          <Text style={st.btnYazi}>{mesgul ? 'Gönderiliyor…' : 'Gönder'}</Text>
        </TouchableOpacity>

        <Text style={[st.baslik, { marginTop: 24 }]}>Soruların</Text>
        {liste.length === 0 && <Text style={st.solgun}>{okunamadi ? 'Soruların şu an açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.' : 'Henüz soru yok.'}</Text>}
        {liste.map((q) => (
          <View key={q.id} style={st.kart}>
            <Text style={st.metin}>{q.soru}</Text>
            <Text style={q.cevap ? st.cevap : st.solgun}>{q.cevap || 'Cevap bekleniyor'}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  baslik: { color: renk.metin, fontSize: 17, fontWeight: '700', marginBottom: 6 },
  metin: { color: renk.metin, fontSize: 15 },
  solgun: { color: renk.metinSolgun, fontSize: 13, marginTop: 4 },
  cevap: { color: renk.basari, fontSize: 14, marginTop: 8 },
  inp: { minHeight: 110, textAlignVertical: 'top', borderWidth: 1, borderColor: renk.cizgi, borderRadius: 10, color: renk.metin, padding: 12, marginTop: 10, backgroundColor: renk.yuzey },
  btn: { backgroundColor: renk.vurgu, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12 },
  btnYazi: { color: renk.metin, fontWeight: '700', fontSize: 15 },
  kart: { backgroundColor: renk.yuzey, borderRadius: 10, padding: 12, marginTop: 10, borderWidth: 1, borderColor: renk.cizgi },
});
