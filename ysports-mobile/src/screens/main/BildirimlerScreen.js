/**
 * BİLDİRİM MERKEZİ — Instagram "Bildirimler" / TikTok "Gelen kutusu" gibi bölümler:
 *  - Duyurular (yalnız sporcu): kendi kulübünün ve ilinin duyuruları.
 *  - Aktivite: başkalarının yeni videoları (bildirimler koleksiyonu).
 *  - Sistem: kullanıcının kendi durumu (veli onayı, imza, kart, video incelemesi) — hesaplanır.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, query, where, orderBy, limit, getDocs, doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { watchVideos } from '../../services/VideoService';
import { engellenenleriOku } from '../../services/ModerasyonService';
import { rolBelgeleri } from '../../services/imzaBelgeleri';
import { sistemBildirimleri, aktiviteBildirimleri, duyuruBildirimleri } from '../../services/bildirimKurallari';
import Ikon from '../../theme/Ikon';
import { renk } from '../../theme';

const ONEM_RENK = { uyari: renk.uyari, bilgi: renk.vurgu, tamam: renk.basari };

function zaman(ms) {
  if (!ms) return '';
  const dk = Math.round((Date.now() - ms) / 60000);
  if (dk < 60) return `${Math.max(dk, 1)} dk`;
  if (dk < 1440) return `${Math.round(dk / 60)} sa`;
  return `${Math.round(dk / 1440)} g`;
}

export default function BildirimlerScreen({ navigation, route }) {
  const role = route?.params?.role;
  const uid = route?.params?.uid || auth.currentUser?.uid;
  const [sekme, setSekme] = useState('sistem');
  const [user, setUser] = useState({});
  const [sporcu, setSporcu] = useState({});
  const [videolar, setVideolar] = useState([]);
  const [aktivite, setAktivite] = useState(null);
  const [duyuruKayit, setDuyuruKayit] = useState(null);   // null: yükleniyor, 'hata': alınamadı

  useEffect(() => {
    if (!uid) return undefined;
    getDoc(doc(db, 'users', uid)).then((s) => setUser(s.data() || {})).catch(() => {});
    (async () => {
      try {
        const [snap, engelliler] = await Promise.all([
          getDocs(query(collection(db, 'bildirimler'), where('tur', '==', 'yeni_video'), limit(50))),
          engellenenleriOku(),
        ]);
        setAktivite(aktiviteBildirimleri(snap.docs.map((d) => ({ id: d.id, ...d.data() })), { uid, engelliler }));
        // Akış'taki "yeni video" şeridi de görülmüş sayılsın
        AsyncStorage.setItem('kesfet_son_gorulen', String(Date.now())).catch(() => {});
      } catch { setAktivite([]); }
    })();
    if (role !== 'sporcu') return undefined;
    getDoc(doc(db, 'sporcular', uid)).then((s) => setSporcu(s.data() || {})).catch(() => {});
    // Süzme cihazda: kulüp/il adı elle yazıldığı için birebir sorgu kaçırıyor.
    // ponytail: son 100 duyuru; sayı büyürse duyuruya kulupUid/il anahtarıyla sorgu yazılır.
    getDocs(query(collection(db, 'duyurular'), orderBy('createdAt', 'desc'), limit(100)))
      .then((s) => setDuyuruKayit(s.docs.map((d) => ({ id: d.id, ...d.data() }))))
      .catch((e) => { console.warn('duyurular:', e.message); setDuyuruKayit('hata'); });
    return watchVideos(uid, setVideolar, () => setVideolar([]));
  }, [uid, role]);

  const sistem = sistemBildirimleri({ role, user, sporcu, videolar, belgeler: rolBelgeleri(role) });
  const kulup = sporcu.kulup || user.kulup;
  const il = user.sehir || sporcu.sehir || sporcu.il || user.city;
  const duyurular = Array.isArray(duyuruKayit) ? duyuruBildirimleri(duyuruKayit, { kulup, il }) : [];
  const liste = { sistem, aktivite: aktivite || [], duyuru: duyurular }[sekme];
  const bosMetin = {
    sistem: 'Her şey yolunda. Yapman gereken bir şey yok.',
    aktivite: aktivite === null ? 'Yükleniyor…' : 'Henüz yeni bir paylaşım yok.',
    duyuru: duyuruKayit === null ? 'Yükleniyor…'
      : duyuruKayit === 'hata' ? 'Duyurular alınamadı. İnternetini kontrol edip ekranı yeniden aç.'
        : !kulup && !il ? 'Ayarlar\'dan kulübünü ve şehrini ekleyince duyuruları burada görürsün.'
          : 'Kulübünden veya ilinden duyuru yok.',
  }[sekme];
  const uyariSayisi = sistem.filter((x) => x.onem === 'uyari').length;

  const satir = ({ item }) => (
    <TouchableOpacity style={st.satir} activeOpacity={item.hedef ? 0.7 : 1} disabled={!item.hedef}
      onPress={() => navigation.navigate(item.hedef.ekran, { role, uid, ...(item.hedef.params || {}) })}>
      <View style={[st.daire, { backgroundColor: (ONEM_RENK[item.onem] || renk.vurgu) + '22' }]}>
        <Ikon ad={item.ikon} boyut={22} renkli={ONEM_RENK[item.onem] || renk.vurgu} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={st.baslik}>{item.baslik}</Text>
        {!!item.alt && <Text style={st.alt} numberOfLines={item.tamMetin ? undefined : 2}>{item.alt}</Text>}
      </View>
      {item.ms ? <Text style={st.zaman}>{zaman(item.ms)}</Text> : item.hedef ? <Ikon ad="ileri" boyut={20} renkli={renk.metinSolgun} /> : null}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
        <Text style={st.ustBaslik}>Bildirimler</Text>
      </View>
      <View style={st.sekmeler}>
        {[['sistem', `Hesabım${uyariSayisi ? ` (${uyariSayisi})` : ''}`], ...(role === 'sporcu' ? [['duyuru', 'Duyurular']] : []), ['aktivite', 'Aktivite']].map(([k, ad]) => (
          <TouchableOpacity key={k} style={[st.sekme, sekme === k && st.sekmeSecili]} onPress={() => setSekme(k)}>
            <Text style={[st.sekmeYazi, sekme === k && { color: renk.metin }]}>{ad}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <FlatList
        data={liste}
        keyExtractor={(x) => String(x.id)}
        renderItem={satir}
        ListEmptyComponent={
          <Text style={st.bos}>{bosMetin}</Text>
        }
      />
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 20, paddingVertical: 14 },
  ustBaslik: { color: renk.metin, fontSize: 20, fontWeight: '800' },
  sekmeler: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  sekme: { flex: 1, alignItems: 'center', paddingVertical: 12, borderBottomWidth: 2, borderBottomColor: 'transparent' },
  sekmeSecili: { borderBottomColor: renk.metin },
  sekmeYazi: { color: renk.metinSolgun, fontSize: 15, fontWeight: '700' },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 14 },
  daire: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  baslik: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  zaman: { color: renk.metinSolgun, fontSize: 12 },
  bos: { color: renk.metinSolgun, textAlign: 'center', padding: 32, fontSize: 14 },
});
