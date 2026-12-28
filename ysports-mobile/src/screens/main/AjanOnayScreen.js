// Yönetici: ajan önerilerini onayla / reddet. Kurallar: src/services/ajanKurallari.js, firestore.rules (ajanOnerileri)
// Onay yalnız temsilci görevini ve destek cevabını yürütür; teklif, hatırlatma ve pay raporu GÖNDERİLMEZ.
import React, { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDocs, limit, query, updateDoc, where, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { karar } from '../../services/ajanKurallari';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const PAY_ADI = { sporcu: 'Sporcu', platform: 'Y SPORTS', kulup: 'Kulüp', federasyon: 'Federasyon', temsilci: 'İl temsilcisi' };
const AJAN = { kayit: 'Kayıt', temsilci: 'Temsilci', destek: 'Destek', sponsor: 'Sponsor eşleştirme', muhasebe: 'Muhasebe raporu', denetim: 'Muhasebe denetçisi', hukuk: 'Hukuk denetçisi' };
const NE_OLUR = {
  temsilci: 'Onaylarsan görevler temsilcinin ekranına düşer.',
  destek: 'Onaylarsan cevap soruyu soran kişiye gider. Aşağıya yazarsan taslağın yerine senin cevabın gider.',
  kayit: 'Onay yalnız "taslak uygun" demektir; mesajı sen gönderirsin.',
  sponsor: 'Onay yalnız "taslak uygun" demektir; teklifi sen gönderirsin. Tutar ve koşul senin kararın.',
  hukuk: 'Yalnız uyarı; ayrıntısı Hukuk ekranında.',
  denetim: 'Yalnız uyarı; düzeltmeyi Muhasebe ekranından sen yaparsın.',
  muhasebe: 'Yalnız rapor; para hareketi yok. Paylar belirlenen orana göre, vergi hariç.',
};
const tl = (k) => (k / 100).toLocaleString('tr-TR', { minimumFractionDigits: 2 }) + ' TL';

function Ayrinti({ o }) {
  const v = o.veri || {};
  if (o.ajan === 'temsilci') return (v.gorevler || []).map((g) => <Text key={g.sporcu + g.is} style={st.satir}>• {g.is}</Text>);
  if (o.ajan === 'destek') return <Text style={st.satir}>{v.taslak ? `Taslak: ${v.taslak}` : 'Taslak yok — cevabı aşağıya yaz.'}</Text>;
  if (o.ajan === 'sponsor') return (v.sporcular || []).map((s) => <Text key={s.id} style={st.satir}>• {s.ad} · {s.sporDali} · {s.sehir} · {s.yasGrubu}</Text>);
  if (o.ajan === 'muhasebe') return (
    <View>
      <Text style={st.satir}>Toplam: {tl(v.toplamKurus || 0)}</Text>
      <Text style={st.satir}>{Object.entries(v.paylar || {}).map(([a, k]) => `${PAY_ADI[a] || a}: ${tl(k)}`).join(' · ')}</Text>
    </View>
  );
  return null;
}

export default function AjanOnayScreen({ navigation }) {
  const [liste, setListe] = useState(null);
  const [notlar, setNotlar] = useState({});
  const [hata, setHata] = useState('');
  const yukle = useCallback(async () => {
    try {
      const s = await getDocs(query(collection(db, 'ajanOnerileri'), where('durum', '==', 'bekliyor'), limit(100)));
      setListe(s.docs.map((d) => ({ id: d.id, ...d.data() })));
    } catch (e) { setHata(e.message); setListe([]); }
  }, []);
  useEffect(() => { yukle(); }, [yukle]);

  const ver = async (o, onay) => {
    const k = karar(o, onay, notlar[o.id] || '');
    if (!k) return;
    try { await updateDoc(doc(db, 'ajanOnerileri', o.id), { ...k, kararTarihi: serverTimestamp() }); setListe((l) => l.filter((x) => x.id !== o.id)); }
    catch (e) { setHata(e.message); }
  };

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        <Text style={st.baslik}>Ajan önerileri</Text>
      </View>
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {!!hata && <Text style={st.uyari}>{hata}</Text>}
        {liste === null && <ActivityIndicator color={renk.vurgu} />}
        {liste && liste.length === 0 && <Text style={st.satir}>Bekleyen öneri yok. Bu liste sunucu açılınca dolar. Şu an çalışan denetçiler: Muhasebe, Hukuk, Ajanlar ve Büyüme.</Text>}
        {(liste || []).map((o) => (
          <View key={o.id} style={st.kart}>
            <Text style={st.etiket}>{AJAN[o.ajan] || o.ajan}</Text>
            <Text style={st.ad}>{o.baslik}</Text>
            <Text style={st.satir}>{o.metin}</Text>
            <Ayrinti o={o} />
            <Text style={st.not}>{NE_OLUR[o.ajan]}</Text>
            <TextInput style={st.girdi} multiline placeholder={o.ajan === 'destek' ? 'Cevabın (boşsa taslak gider)' : 'Not (isteğe bağlı)'}
              placeholderTextColor={renk.metinSolgun} value={notlar[o.id] || ''} onChangeText={(v) => setNotlar({ ...notlar, [o.id]: v })} />
            <View style={st.dugmeler}>
              <TouchableOpacity style={[st.dugme, st.ikincil]} onPress={() => ver(o, false)}><Text style={st.dugmeYazi}>Reddet</Text></TouchableOpacity>
              <TouchableOpacity style={st.dugme} onPress={() => ver(o, true)}><Text style={st.dugmeYazi}>Onayla</Text></TouchableOpacity>
            </View>
          </View>
        ))}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '700' },
  ic: { padding: 16, gap: 12, paddingBottom: 60 },
  kart: { backgroundColor: renk.yuzey2, borderRadius: 12, padding: 12, gap: 4 },
  etiket: { color: renk.vurgu, fontSize: 12, fontWeight: '700' },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  satir: { color: renk.metin, fontSize: 14, lineHeight: 20 },
  not: { color: renk.metinIkinci, fontSize: 12, marginTop: 4 },
  uyari: { color: renk.uyari, fontSize: 13 },
  girdi: { backgroundColor: renk.zemin, color: renk.metin, borderRadius: 10, padding: 10, minHeight: 44, marginTop: 6 },
  dugmeler: { flexDirection: 'row', gap: 10, marginTop: 6 },
  dugme: { flex: 1, backgroundColor: renk.vurgu, borderRadius: 12, padding: 12, alignItems: 'center' },
  ikincil: { backgroundColor: renk.zemin },
  dugmeYazi: { color: renk.metin, fontWeight: '700' },
});
