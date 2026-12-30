/** İNTERNET YOKSA DOĞRUSUNU SÖYLE — boş liste "kayıt yok", boş form "bilgin yok" sanılmasın. */
import React, { useEffect, useState } from 'react';
import { SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { renk } from '../theme';
import PanelBaslik from './PanelBaslik';

const yazi = { color: renk.metin, fontSize: 14, lineHeight: 20 };

/** '' bağlı · 'yok' internet kesik · 'geldi' geri geldi, sayfalar eski. Yeni paket gerekmez: Firestore cevabın önbellekten geldiğini söyler. */
export function useBaglanti(uid) {
  const [durum, setDurum] = useState('');
  useEffect(() => {
    if (!uid) return undefined;
    let bekle;
    const birak = onSnapshot(doc(db, 'users', uid), { includeMetadataChanges: true }, (s) => {
      clearTimeout(bekle);
      // 3 sn: kısa kopmalarda şerit yanıp sönmesin
      if (s.metadata.fromCache) bekle = setTimeout(() => setDurum('yok'), 3000);
      else setDurum((d) => (d === 'yok' ? 'geldi' : d));
    }, () => clearTimeout(bekle));   // sunucu reddettiyse internet vardır
    return () => { clearTimeout(bekle); birak(); };
  }, [uid]);
  useEffect(() => {
    if (durum !== 'geldi') return undefined;
    const t = setTimeout(() => setDurum(''), 20000);
    return () => clearTimeout(t);
  }, [durum]);
  return [durum, () => setDurum('')];
}

export function BaglantiSeridi({ durum, yenile }) {
  if (!durum) return null;
  const geldi = durum === 'geldi';
  return (
    <View accessibilityLiveRegion="polite" style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, minHeight: 48, backgroundColor: renk.yuzey2 }}>
      <Text style={[yazi, { flex: 1, paddingVertical: 8 }]}>{geldi ? 'İnternet geldi. Sayfaları yenile.' : 'İnternet yok. Gördüğün bilgiler eksik olabilir.'}</Text>
      {geldi && <TouchableOpacity onPress={yenile} accessibilityRole="button" style={{ minHeight: 48, justifyContent: 'center' }}><Text style={[yazi, { color: renk.vurgu, fontWeight: '700' }]}>Yenile</Text></TouchableOpacity>}
    </View>
  );
}

/** Form yerine açılır: boş form kaydedilirse gerçek bilginin üstüne yazılırdı. */
export default function Yuklenemedi({ baslik, navigation, route }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: renk.zemin }}>
      <PanelBaslik baslik={baslik} navigation={navigation} />
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16, padding: 32 }}>
        <Text style={[yazi, { textAlign: 'center' }]}>Bilgilerin yüklenemedi. İnternetini kontrol et.</Text>
        <TouchableOpacity accessibilityRole="button" onPress={() => navigation.replace(route.name, route.params)}
          style={{ minHeight: 48, paddingHorizontal: 24, justifyContent: 'center', borderRadius: 12, backgroundColor: renk.yuzey2 }}>
          <Text style={[yazi, { fontWeight: '700' }]}>Yeniden dene</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
