/** SOSYAL HESAP ONAYI — il temsilcisi hesabı açar, biyografideki koda bakar, onaylar. Sponsor yalnız onaylı hesabı görür. */
import React, { useState } from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { deleteField, doc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { sosyalListe } from '../services/kartKurallari';
import { renk } from '../theme';

/** Karar yalnız ekranda görülen hesaba yazılır: sporcu o arada adı değiştirdiyse iptal olur. */
const kararYaz = ({ uid, ag, kullanici }, deger) => runTransaction(db, async (t) => {
  const ref = doc(db, 'sporcular', uid);
  if ((await t.get(ref)).data()?.sosyal?.[ag] !== kullanici) throw new Error('Sporcu bu hesabı az önce değiştirdi. Paneli yeniden aç.');
  t.set(ref, { sosyalDogrulama: { [ag]: deger ?? deleteField() }, updatedAt: serverTimestamp() }, { merge: true });
});

export default function SosyalOnay({ sporcular, onDegis }) {
  const [mesgul, setMesgul] = useState('');
  const { bekleyen, onayli } = sosyalListe(sporcular);

  const karar = async (h, deger) => {
    setMesgul(h.uid + h.ag);
    try { await kararYaz(h, deger); onDegis(h.uid, h.ag, deger); }
    catch (e) { Alert.alert('Kaydedilemedi', e.code === 'permission-denied' ? 'Bu sporcu için yetkin yok.' : e.message); }
    finally { setMesgul(''); }
  };
  const sor = (baslik, metin, dugme, is) => Alert.alert(baslik, metin, [{ text: 'Vazgeç', style: 'cancel' }, { text: dugme, onPress: is }]);
  const Dugme = ({ yazi, renkli, h, bas }) => (
    <TouchableOpacity style={[st.dugme, { borderColor: renkli }]} disabled={mesgul === h.uid + h.ag} accessibilityRole="button"
      accessibilityLabel={`${yazi}: ${h.ad} ${h.agAd}`} onPress={bas}>
      <Text style={{ color: renkli, fontWeight: '700', fontSize: 13 }}>{yazi}</Text>
    </TouchableOpacity>
  );

  return (
    <>
      <Text style={st.baslik}>Sosyal Hesap Onayı ({bekleyen.length})</Text>
      <View style={st.kart}>
        <Text style={st.solgun}>{bekleyen.length
          ? 'Hesabı aç, biyografisinde sporcunun kodunu ara. Kod varsa onayla. Sponsor yalnız onaylı hesapları görür.'
          : 'Onay bekleyen sosyal hesap yok.'}</Text>
      </View>
      {bekleyen.map((h) => (
        <View key={h.uid + h.ag} style={st.kart}>
          <Text style={st.ad}>{h.ad}</Text>
          <Text style={st.solgun}>{h.agAd} · {h.kullanici}</Text>
          <Text style={st.solgun}>Aranacak kod: <Text style={st.ad}>{h.kod}</Text></Text>
          <View style={st.satir}>
            <Dugme yazi="Hesabı aç" renkli={renk.vurgu} h={h} bas={() => Linking.openURL(h.url).catch(() => Alert.alert('Açılamadı', h.url))} />
            <Dugme yazi="Onayla" renkli={renk.basari} h={h} bas={() => sor('Kodu gördün mü?', `${h.agAd} hesabı ${h.kullanici} biyografisinde ${h.kod} yazıyorsa onayla.`, 'Gördüm, onayla', () => karar(h, true))} />
            <Dugme yazi="Kod yok" renkli={renk.hata} h={h} bas={() => karar(h, false)} />
          </View>
        </View>
      ))}
      {onayli.map((h) => (
        <View key={h.uid + h.ag} style={[st.kart, st.satir, { marginTop: 0 }]}>
          <Text style={[st.solgun, { flex: 1 }]}>{h.ad} · {h.agAd} · {h.kullanici} <Text style={{ color: renk.basari }}>onaylı</Text></Text>
          <Dugme yazi="Geri al" renkli={renk.metinSolgun} h={h} bas={() => sor('Onayı geri al', `${h.ad} için ${h.agAd} onayı kalkar ve sponsor hesabı göremez.`, 'Onayı kaldır', () => karar(h, null))} />
        </View>
      ))}
    </>
  );
}

const st = StyleSheet.create({
  baslik: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 12, marginBottom: 8 },
  kart: { backgroundColor: renk.yuzey, borderWidth: 1, borderColor: renk.cizgi, borderRadius: 12, padding: 14, marginBottom: 4 },
  ad: { color: renk.metin, fontWeight: '700', fontSize: 14 },
  solgun: { color: renk.metinSolgun, fontSize: 13, lineHeight: 19 },
  satir: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginTop: 8 },
  dugme: { minHeight: 44, justifyContent: 'center', borderWidth: 1, borderRadius: 8, paddingHorizontal: 12 },
});
