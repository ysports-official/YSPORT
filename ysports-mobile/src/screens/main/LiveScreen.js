import { renk } from '../../theme';
import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar, Animated, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { sporIkonu } from '../../theme/sporIkonu';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';

/**
 * 2 Ağu 2026 — SUPABASE KALDIRILDI.
 * Supabase projesi silinmiş (alan adı çözümlenmiyor), bu ekran o günden beri kalıcı
 * olarak uydurma maç gösteriyordu. Artık Firestore `matches` koleksiyonundan geliyor
 * ve Firestore'un kendi canlı dinlemesi (onSnapshot) kullanılıyor — Supabase realtime
 * aboneliğine gerek kalmadı.
 *
 * Maç yoksa UYDURMA MAÇ GÖSTERİLMEZ; dürüst boş durum gösterilir.
 *
 * DİKKAT 3 Ağu 2026 DÜZELTMESİ: ilk taşımada yanlışlıkla 'matches' koleksiyonu
 * kullanılmıştı. Y SPORTS'ta 'matches' CANLI MAÇ değil, ScoutFeed'in yazdığı
 * SCOUT↔SPORCU EŞLEŞMESİ demek (scoutId/athleteId/status:'pending'). Bu ekran
 * onları sorguluyor olacaktı — hem yanlış veri hem de scoutların özel
 * eşleşme kayıtlarının herkese sorgulanması. Doğru koleksiyon: 'liveEvents'.
 */
const SPORT_COLOR = [renk.hata, renk.basari, renk.vurgu, renk.mor, renk.uyari];

export default function LiveScreen() {
  const [events,   setEvents]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [err,      setErr]      = useState('');
  const [dot]                   = useState(new Animated.Value(1));

  // Canlı dot animasyonu
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(dot, { toValue: 0.2, duration: 600, useNativeDriver: true }),
        Animated.timing(dot, { toValue: 1,   duration: 600, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  // Firestore canlı dinleme — Supabase realtime aboneliğinin yerini aldı
  useEffect(() => {
    const q = query(
      collection(db, 'liveEvents'),
      where('status', 'in', ['live', 'upcoming']),
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const rows = snap.docs.map((d, i) => {
          const v = d.data();
          return {
            id: d.id,
            title: v.title || 'Karşılaşma',
            sport: v.sport || '—',
            status: v.status,
            location: v.location || '',
            home_team: v.homeTeam || v.home_team || '',
            away_team: v.awayTeam || v.away_team || '',
            score: v.score || '-',
            time_info: v.timeInfo || v.time_info || '',
            color: SPORT_COLOR[i % SPORT_COLOR.length],
          };
        });
        setEvents(rows);
        setErr('');
        setLoading(false);
      },
      (e) => {
        console.warn('LiveScreen matches:', e.message);
        // Hata durumunda SAHTE MAÇ GÖSTERİLMEZ
        setEvents([]);
        setErr('Karşılaşmalar yüklenemedi. Bağlantını kontrol edip tekrar dene.');
        setLoading(false);
      },
    );
    return unsub;
  }, []);

  const live     = events.filter(e => e.status === 'live');
  const upcoming = events.filter(e => e.status === 'upcoming');

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
        <View style={s.topbar}>
          <Animated.View style={[s.liveDot, { opacity: dot }]} />
          <Text style={s.title}>CANLI YAYINLAR</Text>
        </View>
        <View style={s.center}>
          <ActivityIndicator color={renk.hata} size="large" />
          <Text style={s.loadingText}>Canlı veriler yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <View style={s.topbar}>
        <Animated.View style={[s.liveDot, { opacity: dot }]} />
        <Text style={s.title}>CANLI YAYINLAR</Text>
        <View style={s.realtimeBadge}><Text style={s.realtimeText}>Canlı</Text></View>
        <Text style={s.liveCount}>{live.length} canlı</Text>
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {live.length > 0 && (
          <>
            <Text style={s.sectionTitle}>DEVAM EDEN</Text>
            {live.map(e => <EventCard key={e.id} event={e} />)}
          </>
        )}

        {upcoming.length > 0 && (
          <>
            <Text style={s.sectionTitle}>YAKLAŞAN</Text>
            {upcoming.map(e => <EventCard key={e.id} event={e} />)}
          </>
        )}

        {err ? (
          <View style={s.emptyBox}>
            <I name="alert-circle-outline" size={48} color={renk.metinSolgun} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>Yüklenemedi</Text>
            <Text style={s.emptySub}>{err}</Text>
          </View>
        ) : events.length === 0 ? (
          <View style={s.emptyBox}>
            <I name="access-point" size={48} color={renk.metinSolgun} style={s.emptyIcon} />
            <Text style={s.emptyTitle}>Şu an aktif maç yok</Text>
            <Text style={s.emptySub}>Maç başladığında otomatik güncellenecek</Text>
          </View>
        ) : null}

        <View style={s.comingSoon}>
          <I name="broadcast" size={32} color={renk.metinSolgun} style={s.csIcon} />
          <Text style={s.csTitle}>Canlı Yayın Geliyor</Text>
          <Text style={s.csSub}>Gerçek zamanlı maç akışı yakında aktif olacak</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function EventCard({ event: e }) {
  return (
    <TouchableOpacity
      style={[s.card, { borderColor: (e.color || renk.metinSolgun) + '44' }]}
      activeOpacity={0.8}
      onPress={() => Alert.alert(
        `${e.home_team}  vs  ${e.away_team}`,
        `Skor: ${e.score}\n${e.status === 'live' ? 'Canlı — ' + e.time_info : 'Başlangıç: ' + e.time_info}\n\nGerçek zamanlı maç akışı yakında aktif olacak.`,
        [{ text: 'Tamam' }]
      )}
    >
      <View style={s.cardTop}>
        <I name={sporIkonu(e.sport)} size={22} color={e.color || renk.metinSolgun} />
        {e.status === 'live' ? (
          <View style={s.liveBadge}><Text style={s.liveBadgeText}>● CANLI</Text></View>
        ) : (
          <Text style={[s.minText, { color: renk.metinSolgun }]}>{e.time_info}</Text>
        )}
      </View>
      <View style={s.scoreRow}>
        <Text style={s.teamName}>{e.home_team}</Text>
        <Text style={[s.score, { color: e.color || renk.metinSolgun }]}>{e.score}</Text>
        <Text style={s.teamName}>{e.away_team}</Text>
      </View>
      {e.status === 'live' && (
        <Text style={[s.minText, { color: e.color, textAlign: 'center', marginTop: 6 }]}>{e.time_info}</Text>
      )}
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: renk.zemin },
  center:        { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 12 },
  loadingText:   { color: renk.metinSolgun, fontSize: 13, marginTop: 8 },
  topbar:        { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi, gap: 8 },
  liveDot:       { width: 10, height: 10, borderRadius: 5, backgroundColor: renk.hata },
  title:         { color: renk.metin, fontSize: 16, fontWeight: '800', flex: 1 },
  realtimeBadge: { backgroundColor: renk.vurguSis, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  realtimeText:  { color: renk.vurgu, fontSize: 12, fontWeight: '700' },
  demoBadge:     { backgroundColor: renk.uyariSis, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  demoText:      { color: renk.uyari, fontSize: 12, fontWeight: '700' },
  liveCount:     { color: renk.hata, fontSize: 12, fontWeight: '700', backgroundColor: renk.hataSis, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  scroll:        { padding: 16, paddingBottom: 40 },
  sectionTitle:  { color: renk.metinSolgun, fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 12, marginTop: 8 },
  card:          { backgroundColor: renk.yuzey, borderRadius: 14, padding: 16, marginBottom: 10, borderWidth: 1 },
  cardTop:       { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sportIcon:     { fontSize: 20 },
  liveBadge:     { backgroundColor: renk.hataSis, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  liveBadgeText: { color: renk.hata, fontSize: 10, fontWeight: '800' },
  scoreRow:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  teamName:      { color: renk.metin, fontSize: 13, fontWeight: '700', flex: 1 },
  score:         { fontSize: 20, fontWeight: '900', marginHorizontal: 12 },
  minText:       { color: renk.metinSolgun, fontSize: 12, fontWeight: '700' },
  emptyBox:      { alignItems: 'center', paddingTop: 60, paddingBottom: 20 },
  emptyIcon:     { fontSize: 48, marginBottom: 12 },
  emptyTitle:    { color: renk.metin, fontSize: 16, fontWeight: '700', marginBottom: 8 },
  emptySub:      { color: renk.metinSolgun, fontSize: 12, textAlign: 'center' },
  comingSoon:    { alignItems: 'center', paddingTop: 20, paddingBottom: 20 },
  csIcon:        { fontSize: 32, marginBottom: 8 },
  csTitle:       { color: renk.metinSolgun, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  csSub:         { color: renk.cizgi, fontSize: 12, textAlign: 'center' },
});
