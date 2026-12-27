/** Yöneticinin cevap ajanına yeni cevap öğretmesi ya da var olanı düzeltmesi. Sınavdan geçmeyen kaydedilmez. */
import React, { useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { doc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { ROLLER, ogretimDenetle } from '../services/cevapAjani';
import { Alan, Dugme, paketYaz, st } from './MuhasebeParca';
import { renk } from '../theme';

export default function OgretForm({ ilk, bilgiler, kapat }) {
  const [d, setD] = useState({ soru: '', cevap: '', roller: [], ...ilk });
  const [hata, setHata] = useState([]);
  const [mesgul, setMesgul] = useState(false);
  const kaydet = async () => {
    const yeni = { id: ilk.id, soru: d.soru.trim(), cevap: d.cevap.trim(), roller: d.roller };
    const s = ogretimDenetle(yeni, bilgiler);
    if (s.length) return setHata(s);
    setMesgul(true);
    const { id, ...v } = yeni, h = await paketYaz([[doc(db, 'ajanBilgi', id), { ...v, durum: 'acik' }]]);
    setMesgul(false);
    return h ? setHata([h]) : kapat(true);
  };
  return (
    <View style={{ gap: 10 }}>
      <Text style={st.solgun}>Soruyu herkes için genel yaz. Kişi adı, telefon ve özel bilgi ekleme; bu cevabı seçtiğin rollerdeki herkes okur.</Text>
      <Alan ad="Soru" value={d.soru} onChangeText={(soru) => setD({ ...d, soru })} maxLength={200} />
      <Alan ad="Cevap" value={d.cevap} onChangeText={(cevap) => setD({ ...d, cevap })} multiline maxLength={1000} style={[st.girdi, { minHeight: 110, textAlignVertical: 'top' }]} />
      <Text style={st.solgun}>Kimlere cevap versin?</Text>
      <View style={[st.sira, { flexWrap: 'wrap' }]}>
        {Object.entries(ROLLER).map(([r, ad]) => {
          const var_ = d.roller.includes(r);
          return (
            <TouchableOpacity key={r} accessibilityRole="checkbox" accessibilityState={{ checked: var_ }} onPress={() => setD({ ...d, roller: var_ ? d.roller.filter((x) => x !== r) : [...d.roller, r] })}
              style={{ borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, backgroundColor: var_ ? renk.vurgu : renk.yuzey2 }}>
              <Text style={{ color: renk.metin }}>{ad}</Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {hata.map((h) => <Text key={h} style={st.uyari}>{h}</Text>)}
      <View style={st.sira}><Dugme yazi="Vazgeç" ikincil onPress={() => kapat(false)} /><Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Ajana öğret'} pasif={mesgul} onPress={kaydet} /></View>
    </View>
  );
}
