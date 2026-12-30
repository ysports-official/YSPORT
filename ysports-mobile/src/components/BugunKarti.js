/** Kurum ana ekranının en üstü: bugün yapılacaklar. Sekmeye/ekrana her dönüşte tazelenir. */
import React, { useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { rolBelgeleri } from '../services/imzaBelgeleri';
import { guncelleniyor } from '../services/metinDurumu';
import { puanBekliyor } from '../services/puanDurumu';
import { bugunIsleri, adayBekliyor, veliBekliyor, GUNLER } from '../services/bugunKurallari';
import { haftaBasi } from '../services/kocAjani';
import { bugun } from './MuhasebeParca';
import { kapsamSuzgeci } from '../services/kurumKapsami';
import Ikon from '../theme/Ikon';
import { renk } from '../theme';

const KOLEKSIYON = { kulup: 'kulupler', federasyon: 'federasyonlar', temsilci: 'ilTemsilcileri' };

async function oku(role, uid) {
  const [k, u] = await Promise.all([getDoc(doc(db, KOLEKSIYON[role], uid)), getDoc(doc(db, 'users', uid))]);
  const kurum = k.data() || {};
  const v = { role, kurum, user: u.data() || {}, belgeler: rolBelgeleri(role).filter((b) => !guncelleniyor(b)) };
  // Okunamayan sayı null kalır: satır yazılmaz
  const say = (q, f = () => true) => getDocs(q).then((s) => s.docs.filter((d) => f(d.data())).length).catch(() => null);
  const sporcular = collection(db, 'sporcular');
  if (role === 'kulup') {
    v.antrenman = await getDoc(doc(db, 'kulupler', uid, 'takvim', GUNLER[new Date().getDay()]))
      .then((s) => (s.data()?.saat || '').trim()).catch(() => '');
    if (kapsamSuzgeci(role, kurum).length) v.veli = await say(query(sporcular, where('kulup', '==', kurum.kulupAdi), limit(300)), veliBekliyor);
  } else if (role === 'federasyon' && kapsamSuzgeci(role, kurum).length) {
    v.bekleyen = await say(query(sporcular, where('sporDali', '==', kurum.sporDali), where('onayDurumu', '==', 'bekliyor'), limit(300)));
  } else if (kurum.onayli === true && kurum.il) {
    [v.bekleyen, v.puansiz, v.yeniHafta] = await Promise.all([
      say(query(collection(db, 'pendingAthletes'), where('il', '==', kurum.il), limit(300)), adayBekliyor),
      say(query(sporcular, where('sehir', '==', kurum.il), limit(100)), puanBekliyor),
      getDoc(doc(db, 'kocOzet', uid)).then((s) => s.data()?.hafta !== haftaBasi(bugun())).catch(() => false),
    ]);
  }
  return bugunIsleri(v);
}

export default function BugunKarti({ role, uid, navigation }) {
  const [isler, setIsler] = useState(null);
  const [hata, setHata] = useState(false);

  const yukle = useCallback(() => {
    let acik = true;
    if (uid) oku(role, uid).then((l) => { if (acik) { setIsler(l); setHata(false); } }).catch(() => { if (acik) setHata(true); });
    return () => { acik = false; };
  }, [role, uid]);
  useFocusEffect(yukle);

  const git = ({ sekme, ekran, params }) => {
    const p = { role, uid, ...params };
    // initial:false → geri tuşu Bana Özel'in köküne döner
    if (sekme) navigation.navigate(sekme, { screen: ekran, params: p, initial: false });
    else navigation.navigate(ekran, p);
  };

  return (
    <View style={st.kart}>
      <Text style={st.ust}>BUGÜN</Text>
      {hata ? (
        <TouchableOpacity onPress={yukle} style={st.satir}>
          <Text style={st.alt}>Yüklenemedi. İnterneti kontrol et, yeniden denemek için dokun.</Text>
        </TouchableOpacity>
      ) : isler === null ? <Text style={st.bos}>Yükleniyor…</Text>
        : isler.length === 0 ? <Text style={st.bos}>Bekleyen işin yok.</Text>
          : isler.map((i) => {
            const r = i.onem === 'uyari' ? renk.uyari : renk.vurgu;
            return (
              <TouchableOpacity key={i.id} style={st.satir} disabled={!i.hedef} activeOpacity={0.7} onPress={() => git(i.hedef)}>
                <View style={[st.daire, { backgroundColor: r + '22' }]}><Ikon ad={i.ikon} boyut={22} renkli={r} /></View>
                <View style={{ flex: 1 }}>
                  <Text style={st.baslik}>{i.baslik}</Text>
                  <Text style={st.alt}>{i.alt}</Text>
                </View>
                {i.hedef && <Ikon ad="ileri" boyut={20} renkli={renk.metinSolgun} />}
              </TouchableOpacity>
            );
          })}
    </View>
  );
}

const st = StyleSheet.create({
  kart: { backgroundColor: renk.yuzey, borderRadius: 20, padding: 16, marginBottom: 16 },
  ust: { color: renk.metinIkinci, fontSize: 12, fontWeight: '800', letterSpacing: 1, marginBottom: 4 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, paddingVertical: 8 },
  daire: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center' },
  baslik: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  bos: { color: renk.metinIkinci, fontSize: 15, paddingVertical: 12 },
});
