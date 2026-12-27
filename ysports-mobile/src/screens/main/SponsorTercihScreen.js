/**
 * SPONSOR TERCİHİ — sponsor eşleştirme ajanının okuduğu users/{uid}.sponsorTercih:
 * { branslar, iller, istenmeyenBranslar }. Ajan yalnız TASLAK öneri yazar; teklif yöneticiden çıkar.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { ILLER } from '../../services/kartKurallari';
import { SPORTS_CATALOG } from '../../data/sportsCatalog';
import { renk } from '../../theme';
import PanelBaslik from '../../components/PanelBaslik';

const kucuk = (x) => x.toLocaleLowerCase('tr').trim();
/** "futbol, voleybol" → katalogdaki/il listesindeki doğru yazımlar; bilinmeyenler ayrı döner. */
export function listeTemizle(metin, gecerli) {
  const tamam = [], bilinmeyen = [];
  for (const p of String(metin || '').split(',').map((x) => x.trim()).filter(Boolean)) {
    const b = gecerli.find((g) => kucuk(g) === kucuk(p));
    if (b) { if (!tamam.includes(b)) tamam.push(b); } else bilinmeyen.push(p);
  }
  return { tamam: tamam.slice(0, 30), bilinmeyen };
}

const BRANSLAR = [...new Set(SPORTS_CATALOG.map((s) => s.name).filter(Boolean))];

function Alan({ ad, ipucu, deger, degis }) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={st.etiket}>{ad}</Text>
      <TextInput style={st.inp} value={deger} onChangeText={degis} placeholder={ipucu} placeholderTextColor={renk.metinSolgun} />
    </View>
  );
}

export default function SponsorTercihScreen({ navigation }) {
  const uid = auth.currentUser?.uid || '';
  const [f, setF] = useState({ branslar: '', iller: '', istenmeyen: '' });
  const [mesgul, setMesgul] = useState(false);

  useEffect(() => {
    if (!uid) return;
    getDoc(doc(db, 'users', uid)).then((d) => {
      const t = d.data()?.sponsorTercih || {};
      setF({ branslar: (t.branslar || []).join(', '), iller: (t.iller || []).join(', '), istenmeyen: (t.istenmeyenBranslar || []).join(', ') });
    }).catch(() => {});
  }, [uid]);

  const kaydet = async () => {
    const b = listeTemizle(f.branslar, BRANSLAR), i = listeTemizle(f.iller, ILLER), x = listeTemizle(f.istenmeyen, BRANSLAR);
    const bilinmeyen = [...b.bilinmeyen, ...i.bilinmeyen, ...x.bilinmeyen];
    if (bilinmeyen.length) { Alert.alert('Tanınmadı', `${bilinmeyen.join(', ')} — yazımı kontrol et.`); return; }
    setMesgul(true);
    try {
      await setDoc(doc(db, 'users', uid), { sponsorTercih: { branslar: b.tamam, iller: i.tamam, istenmeyenBranslar: x.tamam } }, { merge: true });
      Alert.alert('Kaydedildi', 'Eşleşen sporcular yöneticiye taslak olarak önerilecek.');
      navigation?.goBack?.();
    } catch (e) { Alert.alert('Kaydedilemedi', e.message); }
    setMesgul(false);
  };

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Tercihlerim" navigation={navigation} />
      <ScrollView contentContainerStyle={{ padding: 16 }} keyboardShouldPersistTaps="handled">
        <Text style={st.solgun}>Virgülle ayır. Bu tercihlere uyan sporcular yöneticiye öneri olarak gider; sana kendiliğinden teklif ya da mesaj gitmez.</Text>
        <Alan ad="İlgilendiğin branşlar" ipucu="Futbol, Voleybol" deger={f.branslar} degis={(v) => setF({ ...f, branslar: v })} />
        <Alan ad="İller" ipucu="İstanbul, İzmir" deger={f.iller} degis={(v) => setF({ ...f, iller: v })} />
        <Alan ad="İstemediğin branşlar" ipucu="Boş bırakabilirsin" deger={f.istenmeyen} degis={(v) => setF({ ...f, istenmeyen: v })} />
        <TouchableOpacity style={[st.btn, mesgul && { opacity: 0.5 }]} disabled={mesgul} onPress={kaydet}>
          <Text style={st.btnYazi}>{mesgul ? 'Kaydediliyor…' : 'Kaydet'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  etiket: { color: renk.metin, fontSize: 15, fontWeight: '600', marginBottom: 6 },
  solgun: { color: renk.metinSolgun, fontSize: 13, marginBottom: 16 },
  inp: { borderWidth: 1, borderColor: renk.cizgi, borderRadius: 10, color: renk.metin, padding: 12, backgroundColor: renk.yuzey },
  btn: { backgroundColor: renk.vurgu, borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 8 },
  btnYazi: { color: renk.metin, fontWeight: '700', fontSize: 15 },
});
