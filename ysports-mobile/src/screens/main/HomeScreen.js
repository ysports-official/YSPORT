import { auth } from '../../services/FirebaseConfig';
import React, { useEffect, useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Image, Animated,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { getFirestore, doc, getDoc, collection, getDocs, query, orderBy, limit } from 'firebase/firestore';
import { getApp } from 'firebase/app';

import Ikon from '../../theme/Ikon';
import BugunKarti from '../../components/BugunKarti';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../../theme';

const LOGO = require('../../../assets/icon.png');
import { SPORTS_CATALOG } from '../../data/sportsCatalog';
import { sporcuSiradakiAdim } from '../../services/sporcuAdim';

// Tek tip menü kartı — her kartta bir başlık, bir alt satır.
function MenuKart({ ikon, baslik, alt, renk: r, onPress }) {
  return (
    <TouchableOpacity style={[s.aiBtn, { borderColor: r + '44', marginBottom: 12 }]} onPress={onPress} activeOpacity={0.85}>
      <I name={ikon} size={28} color={r} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={s.aiBtnTitle}>{baslik}</Text>
        <Text style={s.aiBtnSub}>{alt}</Text>
      </View>
      <Text style={[s.aiBtnArrow, { color: r }]}>›</Text>
    </TouchableOpacity>
  );
}

/**
 * Rol -> kurum paneli. Anahtarlar RoleSelectScreen'deki `key` değerleriyle
 * BİREBİR aynı olmalı; uyuşmazsa kullanıcı panelini yine göremez.
 * 'sporcu' burada YOK — sporcunun paneli zaten ana sayfanın kendisi.
 * 'admin' AYRI tutuldu: yönetici bir kurum değil, iç personeldir.
 */
// `ikon` degerleri EMOJI DEGIL, src/theme/Ikon.js adlaridir. RoleSelectScreen
// de ayni seti kullaniyor; emoji her Android surumunde farkli ciziliyor ve
// ikon.test.mjs emoji sayisinin artmasini engelliyor.
const KURUM_PANELLERI = {
  kulup:      { ekran: 'KulupPanel',        ikon: 'kulup',      baslik: 'Kulüp Paneli',
                alt: 'Sporcularını ve eşleşmeleri yönet' },
  federasyon: { ekran: 'FederasyonPanel',   ikon: 'federasyon', baslik: 'Federasyon Paneli',
                alt: 'Lisans doğrulama ve toplu istatistik' },
  temsilci:   { ekran: 'IlTemsilcisiPanel', ikon: 'temsilci',   baslik: 'İl Temsilcisi Paneli',
                alt: 'Görev ilindeki sporcular ve etkinlikler' },
};

export default function HomeScreen({ navigation, route }) {
  const role = route?.params?.role || 'sporcu';
  const uid  = route?.params?.uid  || '';

  const [profile, setProfile]   = useState(null);
  const [loading, setLoading]   = useState(true);
  const [stats,   setStats]     = useState({ sgd: null, olcum: 0, videos: 0, contracts: 0 });
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.03, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1,    duration: 800, useNativeDriver: true }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    (async () => {
      try {
        await auth.authStateReady();
        const u = auth.currentUser;
        if (!u) { setLoading(false); return; }
        const db = getFirestore(getApp());
        const snap = await getDoc(doc(db, 'users', u.uid));
        if (snap.exists()) setProfile(snap.data());
        if (role === 'sporcu') {
          // Eskiden "Performans Videoları" sayısı aslında ÖLÇÜM sayısıydı ve
          // SGD hiç okunmuyordu (hep 0). Artık her biri kendi kaynağından.
          const bos = { docs: [] };
          const [sp, perf, vid] = await Promise.all([
            getDoc(doc(db, 'sporcular', u.uid)).catch(() => null),
            getDocs(query(collection(db, 'sporcular', u.uid, 'performans'), limit(100))).catch(() => bos),
            getDocs(query(collection(db, 'sporcular', u.uid, 'videolar'), limit(20))).catch(() => bos),
          ]);
          const spv = sp?.exists() ? sp.data() : {};
          setStats({
            sgd: typeof spv.sgdScore === 'number' ? spv.sgdScore : null,
            // AI kamera kayıtları test ölçümü değildir (`olcumler` taşımaz, SGD'ye girmez).
            olcum: perf.docs.filter((d) => d.data().olcumler).length,
            videos: vid.docs.length,
            contracts: 0,
          });
        }
      } catch (e) {
        console.warn('HomeScreen load error:', e.message);
      } finally {
        setLoading(false);
      }
    })();
  }, [uid]);

  const displayName = profile?.fullName || profile?.displayName || profile?.ad || '';
  const city        = profile?.sehir || '';
  const branch      = profile?.sporDali || '';

  if (loading) {
    return (
      <View style={s.center}>
        <ActivityIndicator color={renk.vurgu} size="large" />
      </View>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Header */}
        <View style={s.header}>
          <Image source={LOGO} style={s.logo} />
          <View style={{ flex: 1, marginLeft: 12 }}>
            <Text style={s.greeting}>Merhaba</Text>
            <Text style={s.name}>{displayName}</Text>
            {(city || branch) ? (
              <Text style={s.sub}>{[branch, city].filter(Boolean).join(' • ')}</Text>
            ) : null}
          </View>
          {role === 'sporcu' && (
            <View style={s.sgdBadge}>
              <Text style={s.sgdNum}>{stats.sgd ?? '—'}</Text>
              <Text style={s.sgdLbl}>SGD</Text>
            </View>
          )}
        </View>

        {KURUM_PANELLERI[role] && <BugunKarti role={role} uid={auth.currentUser?.uid || uid} navigation={navigation} />}

        {/* SPORCU: ekranın tek büyük işi — sıradaki adım (Oura "one big thing").
            Boş ekran "0" göstermez, ne yapılacağını söyler. */}
        {role === 'sporcu' && (() => {
          const adim = sporcuSiradakiAdim(stats);
          return (
            <TouchableOpacity
              style={s.adimKart}
              onPress={() => navigation.navigate(adim.ekran, { uid, role })}
              activeOpacity={0.85}
            >
              <Text style={s.adimUst}>SIRADAKİ ADIM · {adim.ilerleme}</Text>
              <Text style={s.adimBaslik}>{adim.baslik}</Text>
              <Text style={s.adimAlt}>{adim.alt}</Text>
              <View style={s.adimBtn}><Text style={s.adimBtnText}>{adim.buton}  ›</Text></View>
            </TouchableOpacity>
          );
        })()}

        {role === 'sporcu' && (
          <>
            <MenuKart ikon="medal" baslik="Sporcu Kartım" alt="Fotoğraf, tanıtım videosu, sosyal medya — sponsorun gördüğü"
              renk={renk.uyari} onPress={() => navigation.navigate('SporcuKart', { uid, role })} />
            <MenuKart ikon="chart-bar" baslik="Profilim ve Videolarım" alt="Puanın, videoların, sözleşmelerin"
              renk={renk.basari} onPress={() => navigation.navigate('SporcuDashboard', { uid, role })} />
            <MenuKart ikon="robot" baslik="AI ile Ölç" alt="Kamerayla tekrar, tempo ve sıçrama ölçümü"
              renk={renk.vurgu} onPress={() => navigation.navigate('AICamera', { uid, role })} />
          </>
        )}

        {/* Yetenek Avı yalnızca kurumlar ve yönetici içindir */}
        {(KURUM_PANELLERI[role] || role === 'admin') && (
          <MenuKart ikon="magnify" baslik="Yetenek Avı" alt="Sporcuları kaydır, beğen, eşleş"
            renk={renk.mor} onPress={() => navigation.navigate('Scout')} />
        )}

        <MenuKart ikon="trophy" baslik="Spor Dalları" alt={`${SPORTS_CATALOG.length} branş · dala dokun, sporcuları gör`}
          renk={renk.uyari} onPress={() => navigation.navigate('Sports')} />

        {role === 'izleyici' && (
          <MenuKart ikon="cog" baslik="Ayarlar" alt="Hesap, bildirimler, gizlilik"
            renk={renk.metinIkinci} onPress={() => navigation.navigate('ProfileSettings', { uid, role })} />
        )}

        {/* Yönetici — yalnızca admin rolünde görünür. Yetki yine de sunucuda
            kontrol edilir; bu düğmeyi görmek yetki vermez. */}
        {role === 'admin' && (
          <TouchableOpacity
            style={[s.aiBtn, { borderColor: renk.cizgi, marginTop: 12 }]}
            onPress={() => navigation.navigate('AdminPanel')}
            activeOpacity={0.85}
          >
            <I name="wrench" size={28} color={renk.metinIkinci} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.aiBtnTitle}>Yönetici Paneli</Text>
              <Text style={s.aiBtnSub}>Video onayı ve platform yönetimi</Text>
            </View>
            <Text style={[s.aiBtnArrow, { color: renk.metinIkinci }]}>›</Text>
          </TouchableOpacity>
        )}

        {/* KURUM PANELLERİ — 4 Eyl 2026'da eklendi.
            Öncesinde bu üç panel navigatöre kayıtlıydı, ekranları yazılmıştı,
            sözleşmeleri ve gelir payları (%5 kulüp, %3 temsilci) tanımlıydı ama
            ÜRETİMDE HİÇBİR YOLDAN AÇILAMIYORDU: tek giriş, yalnızca yönetici
            ve 'preview' kanalında çalışan Panel Gezgini test aracıydı.
            Yani gerçek bir kulüp hesabı giriş yapıp sporcu ana sayfasına
            düşüyor ve panelini hiç göremiyordu.

            Yönetici düğmesindeki desen aynen izleniyor: düğmeyi GÖRMEK yetki
            vermez, yetki Firestore kurallarında uid'e göre kontrol edilir. */}
        {KURUM_PANELLERI[role] && (
          <TouchableOpacity
            style={[s.aiBtn, { borderColor: renk.vurguSis, marginTop: 12 }]}
            onPress={() => navigation.navigate(KURUM_PANELLERI[role].ekran)}
            activeOpacity={0.85}
          >
            <Ikon ad={KURUM_PANELLERI[role].ikon} boyut={24} renkli={renk.vurgu} />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={s.aiBtnTitle}>{KURUM_PANELLERI[role].baslik}</Text>
              <Text style={s.aiBtnSub}>{KURUM_PANELLERI[role].alt}</Text>
            </View>
            <Text style={[s.aiBtnArrow, { color: renk.vurgu }]}>›</Text>
          </TouchableOpacity>
        )}


        {/* Footer */}
        <Text style={s.footer}>Y SPORTS © 2026 — Küresel Sporcu Değerleme Ekosistemi</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  adimKart:    { backgroundColor: renk.yuzey, borderRadius: 20, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: renk.vurgu },
  adimUst:     { color: renk.metinIkinci, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  adimBaslik:  { color: renk.metin, fontSize: 24, fontWeight: '900', marginTop: 8 },
  adimAlt:     { color: renk.metinIkinci, fontSize: 15, marginTop: 6, lineHeight: 21 },
  adimBtn:     { backgroundColor: renk.vurgu, borderRadius: 14, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  adimBtnText: { color: renk.metin, fontSize: 17, fontWeight: '800' },
  safe:        { flex: 1, backgroundColor: renk.zemin },
  center:      { flex: 1, backgroundColor: renk.zemin, justifyContent: 'center', alignItems: 'center' },
  scroll:      { padding: 20, paddingBottom: 40 },
  header:      { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  logo:        { width: 48, height: 48, borderRadius: 12 },
  greeting:    { color: renk.metinSolgun, fontSize: 12 },
  name:        { color: renk.metin, fontSize: 18, fontWeight: '900' },
  sub:         { color: renk.metinSolgun, fontSize: 12, marginTop: 2 },
  sgdBadge:    { backgroundColor: renk.vurguSis, borderRadius: 12, padding: 10, alignItems: 'center', borderWidth: 1, borderColor: renk.vurguSis },
  sgdNum:      { color: renk.vurgu, fontSize: 20, fontWeight: '900' },
  sgdLbl:      { color: renk.metinSolgun, fontSize: 12, fontWeight: '700' },
  statRow:     { flexDirection: 'row', gap: 10, marginBottom: 20 },
  statCard:    { flex: 1, backgroundColor: renk.yuzey, borderRadius: 14, padding: 14, alignItems: 'center', borderWidth: 1 },
  statVal:     { fontSize: 22, fontWeight: '900', marginBottom: 4 },
  statLbl:     { color: renk.metinSolgun, fontSize: 13, fontWeight: '700', textAlign: 'center', lineHeight: 19 },
  aiBtn:       { backgroundColor: renk.yuzey, borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: renk.vurguSis, marginBottom: 24 },
  aiBtnTitle:  { color: renk.metin, fontSize: 15, fontWeight: '800' },
  aiBtnSub:    { color: renk.metinSolgun, fontSize: 12, marginTop: 2 },
  aiBtnArrow:  { color: renk.vurgu, fontSize: 28, fontWeight: '700' },
  kesfetBtn:   { backgroundColor: renk.yuzey, borderRadius: 16, padding: 18, flexDirection: 'row', alignItems: 'center', borderWidth: 1.5, borderColor: renk.morSis, marginBottom: 24, shadowColor: renk.mor, shadowRadius: 10, shadowOpacity: 0.25, elevation: 6 },
  kesfetIcon:  { fontSize: 28 },
  kesfetTitle: { color: renk.metin, fontSize: 15, fontWeight: '800' },
  kesfetSub:   { color: renk.mor, fontSize: 12, marginTop: 2 },
  kesfetBadge: { backgroundColor: renk.mor, borderRadius: 8, paddingHorizontal: 7, paddingVertical: 3, marginRight: 8 },
  kesfetBadgeText: { color: renk.metin, fontSize: 12, fontWeight: '900', letterSpacing: 1 },
  sectionTitle:{ color: renk.metinSolgun, fontSize: 12, fontWeight: '700', letterSpacing: 2, marginBottom: 12 },
  quickGrid:   { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 28 },
  quickCard:   { width: '47%', backgroundColor: renk.yuzey, borderRadius: 14, padding: 18, alignItems: 'center', borderWidth: 1, borderColor: renk.cizgi },
  quickIcon:   { fontSize: 28, marginBottom: 8 },
  quickLabel:  { color: renk.metin, fontSize: 13, fontWeight: '700' },
  footer:      { color: renk.cizgi, fontSize: 12, textAlign: 'center' },
});
