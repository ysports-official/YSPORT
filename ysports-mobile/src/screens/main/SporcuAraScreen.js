// Kulüp: "Sporcu ara" (keşif ajanı). Kurallar: src/services/kesifKurallari.js
// Görünürlük sponsor kuralının aynısı; sağlık/kilo hiç gösterilmez. Haftalık liste sunucuda üretilir.
import React, { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, getDocs, limit, query, setDoc, where, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { KESIF_OLCUMLERI, MEVKILER, mevkiVar, kesifAra, kesifSorgusu, kriterTemizle } from '../../services/kesifKurallari';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const yaz = (v, b) => `${String(v).replace('.', ',')} ${b}`;

const Alan = ({ ad, deger, degis, ...p }) => (
  <View style={st.alan}><Text style={st.etiket}>{ad}</Text>
    <TextInput style={st.girdi} value={String(deger ?? '')} onChangeText={degis} placeholderTextColor={renk.metinSolgun} {...p} /></View>
);
const Kart = ({ c }) => (
  <View style={st.kart}>
    <Text style={st.ad}>{c.ad || 'İsimsiz'}{c.yeni ? '  · yeni' : ''}</Text>
    <Text style={st.alt}>{[c.sporDali, c.mevki, c.sehir, c.yas !== null ? `${c.yas} yaş` : c.yasGrubu].filter(Boolean).join(' · ')}</Text>
    {Object.entries(c.olcum).map(([t, o]) => (
      <Text key={t} style={st.olcum}>{KESIF_OLCUMLERI[t].ad}: {yaz(o.deger, KESIF_OLCUMLERI[t].birim)} {o.onayli ? '(kulüp/temsilci onaylı)' : '(sporcunun kendi ölçümü)'}</Text>
    ))}
    {c.cocuk && <Text style={st.not}>18 yaş altı · veli onaylı. İletişim yalnız veli üzerinden.</Text>}
  </View>
);


export default function SporcuAraScreen({ navigation }) {
  const uid = auth.currentUser?.uid;
  const [k, setK] = useState({ brans: 'Futbol', il: '', mevki: '', yasEnAz: '', yasEnCok: '', esik: {}, yalnizOnayli: false });
  const [sonuc, setSonuc] = useState(null);
  const [haftalik, setHaftalik] = useState(null);
  const [durum, setDurum] = useState('');

  useEffect(() => {
    if (!uid) return;
    getDoc(doc(db, 'kulupler', uid, 'kesif', 'kriter')).then((d) => d.exists() && setK((o) => ({ ...o, ...d.data(), yasEnAz: d.data().yasEnAz ?? '', yasEnCok: d.data().yasEnCok ?? '' }))).catch(() => {});
    getDoc(doc(db, 'kulupler', uid, 'kesif', 'haftalik')).then((d) => d.exists() && setHaftalik(d.data().liste || [])).catch(() => {});
  }, [uid]);

  const ara = async () => {
    setDurum('araniyor');
    try {
      const temiz = kriterTemizle(k);
      const q = query(collection(db, 'sporcular'), ...kesifSorgusu(temiz).map(([a, op, v]) => where(a, op, v)), limit(100));
      const s = await getDocs(q);
      setSonuc(kesifAra(s.docs.map((d) => [d.id, d.data()]), temiz));
      setDurum('');
    } catch (e) { setDurum('Aranamadı: ' + e.message); }
  };
  const haftalikKaydet = async () => {
    try { await setDoc(doc(db, 'kulupler', uid, 'kesif', 'kriter'), { ...kriterTemizle(k), updatedAt: serverTimestamp() }); setDurum('Kaydedildi. Her pazartesi sabah bu ölçütlere uyan sporcular listelenir.'); }
    catch (e) { setDurum('Kaydedilemedi: ' + e.message); }
  };

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        <Text style={st.baslik}>Sporcu ara</Text>
      </View>
      <ScrollView contentContainerStyle={st.ic} keyboardShouldPersistTaps="handled">
        <View style={st.satir}>
          <Alan ad="Branş" deger={k.brans} degis={(v) => setK({ ...k, brans: v })} />
          <Alan ad="İl" deger={k.il} degis={(v) => setK({ ...k, il: v })} placeholder="hepsi" />
        </View>
        <View style={st.satir}>
          <Alan ad="Yaş en az" deger={k.yasEnAz} degis={(v) => setK({ ...k, yasEnAz: v })} keyboardType="number-pad" />
          <Alan ad="Yaş en çok" deger={k.yasEnCok} degis={(v) => setK({ ...k, yasEnCok: v })} keyboardType="number-pad" />
        </View>
        {mevkiVar(k.brans) && <><Text style={st.etiket}>Mevki</Text>
        <View style={st.cipler}>
          {['', ...MEVKILER].map((m) => (
            <TouchableOpacity key={m || 'hepsi'} style={[st.cip, k.mevki === m && st.cipSecili]} onPress={() => setK({ ...k, mevki: m })}>
              <Text style={[st.cipYazi, k.mevki === m && { color: renk.zemin }]}>{m || 'Hepsi'}</Text>
            </TouchableOpacity>
          ))}
        </View></>}
        <Text style={st.etiket}>Ölçüm eşikleri (boş = yok)</Text>
        {Object.entries(KESIF_OLCUMLERI).map(([t, o]) => (
          <Alan key={t} ad={`${o.ad} ${o.yon === 'dusuk' ? '<' : '≥'} (${o.birim})`} deger={k.esik[t] ?? ''} keyboardType="decimal-pad"
            degis={(v) => setK({ ...k, esik: { ...k.esik, [t]: v } })} placeholder={t === 'sprint_10' ? 'ör. 1,9' : ''} />
        ))}
        <TouchableOpacity style={st.cip} onPress={() => setK({ ...k, yalnizOnayli: !k.yalnizOnayli })}>
          <Text style={st.cipYazi}>{k.yalnizOnayli ? 'Yalnız onaylı ölçümler: AÇIK' : 'Yalnız onaylı ölçümler: kapalı'}</Text>
        </TouchableOpacity>
        <View style={st.satir}>
          <TouchableOpacity style={[st.dugme, { flex: 1 }]} onPress={ara} disabled={durum === 'araniyor'}><Text style={st.dugmeYazi}>Ara</Text></TouchableOpacity>
          <TouchableOpacity style={[st.dugme, st.ikincil, { flex: 1 }]} onPress={haftalikKaydet}><Text style={st.dugmeYazi}>Haftalık listeye kaydet</Text></TouchableOpacity>
        </View>
        {durum === 'araniyor' ? <ActivityIndicator color={renk.vurgu} /> : !!durum && <Text style={st.not}>{durum}</Text>}
        {sonuc && <Text style={st.bolum}>{sonuc.length} sporcu</Text>}
        {(sonuc || []).map((c) => <Kart key={c.id} c={c} />)}
        {haftalik && haftalik.length > 0 && <Text style={st.bolum}>Bu haftanın uygun sporcuları</Text>}
        {(haftalik || []).map((c) => <Kart key={'h' + c.id} c={c} />)}
        <Text style={st.not}>Yalnız açık profiller ve veli onaylı 18 yaş altı sporcular görünür. Sağlık ve kilo bilgisi hiçbir zaman gösterilmez. Y SPORTS transfer aracılığı yapmaz.</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '700' },
  ic: { padding: 16, gap: 10, paddingBottom: 60 },
  satir: { flexDirection: 'row', gap: 10 },
  alan: { flex: 1 },
  etiket: { color: renk.metinIkinci, fontSize: 13, marginBottom: 4 },
  girdi: { backgroundColor: renk.yuzey2, color: renk.metin, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, fontSize: 15 },
  cipler: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  cip: { backgroundColor: renk.yuzey2, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  cipSecili: { backgroundColor: renk.metin },
  cipYazi: { color: renk.metin, fontSize: 14 },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 12, padding: 14, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontWeight: '700' },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '700', marginTop: 10 },
  kart: { backgroundColor: renk.yuzey2, borderRadius: 12, padding: 12, gap: 2 },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13 },
  olcum: { color: renk.metin, fontSize: 14 },
  not: { color: renk.metinIkinci, fontSize: 12, lineHeight: 17 },
});
