import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, RefreshControl, Linking, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collectionGroup, collection, query, where, getDocs, limit, onSnapshot } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { db } from '../../services/FirebaseConfig';
import Ikon from '../../theme/Ikon';
import SikayetSheet from '../../components/SikayetSheet';
import { engellenenleriOku, engellileriEle } from '../../services/ModerasyonService';

/**
 * KEŞFET — sporcuların kendi videolarını gösterdiği ortak akış.
 *
 * GÖRÜNÜRLÜK: yalnızca visibility=='public' videolar. 18 yaş altı sporcuların
 * videoları 'restricted' yüklendiği için buraya HİÇ DÜŞMEZ (VideoService.js).
 * Bu, Firestore kuralıyla da ayrıca zorlanır — istemciye güvenilmiyor.
 *
 * ponytail: oynatıcı paketi eklemedik (yeni native modül = yeni APK).
 * Dokununca sistem oynatıcısında açılıyor; gerçek dikey akış gerektiğinde
 * expo-video eklenir.
 */

const C = {
  bg: '#090b11', card: '#161d2e', bdr: '#1e2d4a',
  text: '#fff', text2: '#8ba8d4', dim: '#4a6fa5', accent: '#1a4fff',
};

const fmtDate = ts => {
  const d = ts?.toDate?.();
  return d ? d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '';
};

const fmtDur = sec =>
  sec == null ? '' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

export default function KesfetScreen() {
  const [videos,  setVideos]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [yeniler, setYeniler] = useState([]);   // son görülmeden sonra gelen bildirimler
  // Engellenen kullanıcıların videosu akışta GÖRÜNMEMELİ (Play UGC politikası).
  // Süzme cihazda: Firestore "şu uid'ler HARİÇ" diyemez.
  const [engelliler, setEngelliler] = useState([]);
  const [sikayetHedef, setSikayetHedef] = useState(null);

  // "Yeni video paylaşıldı" akışı. Telefon bildirimi için expo-notifications
  // (yeni APK) ve Cloud Functions (Blaze planı) gerekiyor; ikisi de yok.
  // O gelene kadar uygulama içinde şerit olarak gösteriliyor.
  useEffect(() => {
    // YARIŞ DURUMU KORUMASI
    // `unsub` async IIFE içinde atanıyor, temizlik fonksiyonu ise SENKRON
    // çalışıyor. Kullanıcı AsyncStorage okuması bitmeden sekme değiştirirse
    // temizlik `unsub` henüz undefined iken çalışır; dinleyici sonradan kurulur
    // ve BİR DAHA KAPATILMAZ — sekmeye her girişte bir dinleyici daha birikir,
    // hepsi unmount olmuş bileşene setState çağırır.
    let unsub;
    let iptal = false;
    (async () => {
      const sonGorulen = Number(await AsyncStorage.getItem('kesfet_son_gorulen')) || 0;
      if (iptal) return;                  // ekran çoktan kapandı, dinleyici kurma
      unsub = onSnapshot(
        query(collection(db, 'bildirimler'), where('tur', '==', 'yeni_video'), limit(50)),
        snap => {
          const list = snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            .filter(b => (b.createdAt?.toDate?.()?.getTime() ?? 0) > sonGorulen)
            .sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0));
          setYeniler(list);
        },
        () => {},
      );
    })();
    return () => { iptal = true; if (unsub) unsub(); };
  }, []);

  const okunduIsaretle = async () => {
    await AsyncStorage.setItem('kesfet_son_gorulen', String(Date.now()));
    setYeniler([]);
    load();
  };

  const load = useCallback(async () => {
    setError(null);
    try {
      // Engel listesi her yüklemede TAZE okunuyor: kullanıcı birini engelledikten
      // sonra yenilediğinde eski listeyle süzülüp engelli yeniden görünmesin.
      const engel = await engellenenleriOku();
      setEngelliler(engel);

      // orderBy YOK — bileşik dizin gerektiriyor. Sıralama cihazda yapılıyor.
      const snap = await getDocs(query(
        collectionGroup(db, 'videolar'),
        where('visibility', '==', 'public'),
        limit(60),
      ));
      const list = engellileriEle(
        snap.docs.map(d => ({ id: d.id, uid: d.ref.parent.parent?.id, ...d.data() })),
        engel,
        'uid',
      ).sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0));
      setVideos(list);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = async (v) => {
    if (!v.url) return;
    const ok = await Linking.canOpenURL(v.url);
    if (ok) Linking.openURL(v.url);
    else Alert.alert('Açılamadı', 'Video oynatıcı bulunamadı.');
  };

  /** Engellenen kişi anında akıştan çıkmalı — yenilemeyi beklememeli. */
  const engellendi = (uid) => {
    setEngelliler(p => (p.includes(uid) ? p : [...p, uid]));
    setVideos(p => p.filter(v => v.uid !== uid));
    setSikayetHedef(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={s.card} activeOpacity={0.85} onPress={() => open(item)}>
      <View style={s.thumb}>
        <Text style={s.thumbIcon}>▶</Text>
        {/* Şikâyet/engelle düğmesi: Google Play kullanıcı türetimli içerik
            politikası bu iki eylemi içeriğin GÖRÜNDÜĞÜ yerde istiyor.
            Basılı tutma değil GÖRÜNÜR düğme — keşfedilemeyen eylem yok
            sayılır. hitSlop ile dokunma alanı kartın kendisine karışmasın
            diye büyütüldü. */}
        <TouchableOpacity
          style={s.bildirBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Bu videoyu bildir veya kullanıcıyı engelle"
          onPress={() => setSikayetHedef({
            tur: 'video',
            id: item.id,
            sahipUid: item.uid,
            baslik: item.title || 'Taahhüt Videosu',
          })}
        >
          <Ikon ad="dahaFazla" boyut={18} renkli={C.text2} />
        </TouchableOpacity>
        {item.durationSec != null && (
          <Text style={s.duration}>{fmtDur(item.durationSec)}</Text>
        )}
        {item.reviewStatus === 'approved' && (
          <View style={s.badge}><Text style={s.badgeText}>ONAYLANDI ✓</Text></View>
        )}
      </View>
      <Text style={s.title} numberOfLines={2}>{item.title || 'Taahhüt Videosu'}</Text>
      <Text style={s.meta}>{fmtDate(item.createdAt)}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={s.topbar}>
        <Text style={s.header}>🔥 Keşfet</Text>
        <Text style={s.sub}>{videos.length} video</Text>
      </View>

      {yeniler.length > 0 && (
        <TouchableOpacity style={s.yeniSerit} onPress={okunduIsaretle} activeOpacity={0.85}>
          <Text style={s.yeniSeritText}>
            🆕 {yeniler.length} yeni video
            {yeniler[0]?.sporcuAdi ? ` · ${yeniler[0].sporcuAdi} paylaştı` : ''}
          </Text>
          <Text style={s.yeniSeritAlt}>Görmek için dokun</Text>
        </TouchableOpacity>
      )}

      {loading ? (
        <View style={s.center}><ActivityIndicator color={C.accent} size="large" /></View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.errText}>Videolar yüklenemedi</Text>
          <Text style={s.errDetail}>{error}</Text>
          <TouchableOpacity style={s.retry} onPress={load}>
            <Text style={s.retryText}>Tekrar dene</Text>
          </TouchableOpacity>
        </View>
      ) : videos.length === 0 ? (
        <View style={s.center}>
          <Text style={s.emptyIcon}>🎬</Text>
          <Text style={s.emptyTitle}>Henüz paylaşılan video yok</Text>
          <Text style={s.emptyText}>
            Medya Merkezi'nden video yükleyen sporcuların videoları burada görünür.
            {'\n\n'}18 yaş altı sporcuların videoları gizlilik gereği bu akışta yer almaz.
          </Text>
        </View>
      ) : (
        <FlatList
          data={videos}
          keyExtractor={i => i.id}
          renderItem={renderItem}
          numColumns={2}
          columnWrapperStyle={{ gap: 10 }}
          contentContainerStyle={s.list}
          refreshControl={
            <RefreshControl refreshing={loading} onRefresh={load} tintColor={C.accent} />
          }
        />
      )}

      <SikayetSheet
        hedef={sikayetHedef}
        onKapat={() => setSikayetHedef(null)}
        onEngellendi={engellendi}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: C.bg },
  topbar:    { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bdr },
  header:    { color: C.text, fontSize: 18, fontWeight: '800' },
  sub:       { color: C.dim, fontSize: 11 },
  yeniSerit:    { backgroundColor: '#1a4fff', paddingHorizontal: 16, paddingVertical: 10 },
  yeniSeritText:{ color: '#fff', fontSize: 12, fontWeight: '800' },
  yeniSeritAlt: { color: '#cfe0ff', fontSize: 10, marginTop: 2 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  list:      { padding: 16, gap: 10 },

  card:      { flex: 1, backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.bdr, overflow: 'hidden' },
  thumb:     { height: 150, backgroundColor: '#0d1117', justifyContent: 'center', alignItems: 'center' },
  thumbIcon: { fontSize: 32, color: C.text2 },
  duration:  { position: 'absolute', bottom: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.75)', color: '#fff', fontSize: 9, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: '700' },
  bildirBtn: { position: 'absolute', top: 4, right: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  badge:     { position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0,185,122,0.9)', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 8, fontWeight: '700' },
  title:     { color: C.text, fontSize: 11, fontWeight: '600', paddingHorizontal: 8, paddingTop: 8 },
  meta:      { color: C.dim, fontSize: 9, paddingHorizontal: 8, paddingBottom: 8, paddingTop: 3 },

  emptyIcon: { fontSize: 40, marginBottom: 12 },
  emptyTitle:{ color: C.text, fontSize: 14, fontWeight: '700', marginBottom: 8 },
  emptyText: { color: C.dim, fontSize: 11, lineHeight: 17, textAlign: 'center' },
  errText:   { color: '#e84545', fontSize: 13, fontWeight: '700', marginBottom: 6 },
  errDetail: { color: C.dim, fontSize: 10, textAlign: 'center', marginBottom: 14 },
  retry:     { borderWidth: 1, borderColor: C.accent, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  retryText: { color: C.accent, fontSize: 12, fontWeight: '700' },
});
