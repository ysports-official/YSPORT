import React from 'react';
import { renk } from '../theme';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image, Dimensions, StatusBar } from 'react-native';
import * as Updates from 'expo-updates';
import Ikon from '../theme/Ikon';

const { width } = Dimensions.get('window');
const LOGO = require('../../assets/icon.png');

const ROLES = [
  { key: 'sporcu',     ikon: 'sporcu',  label: 'Sporcu Girişi',        sub: 'Lisans, SGD değerleme ve video takibi', color: '#1a4fff' },
  // İzleyici: Keşfet'i izler, sporcuları takip eder — VİDEO YÜKLEYEMEZ.
  { key: 'izleyici',   ikon: 'kesfet',  label: 'İzleyici Girişi',      sub: 'Sporcuları izle ve keşfet', color: renk.hata },
  // Sponsor: Piyasa'daki sporcu kartlarını görür; ölçüm ve sağlık verisi görmez
  // (Sponsor Aracılık Sözleşmesi m.8.2 → services/sponsorGorunum.js).
  { key: 'sponsor',    ikon: 'piyasa',  label: 'Sponsor Girişi',       sub: 'Sporcu kartlarını incele, iletişime geç', color: '#c9a227' },
  { key: 'federasyon', ikon: 'federasyon', label: 'Federasyon Girişi',    sub: 'Lisans tescil ve hakem kurulu kontrolü', color: '#8b2fff' },
  { key: 'kulup',      ikon: 'kulup', label: 'Kulüp Girişi',         sub: 'Altyapı, transfer ve yetenek gelişimi', color: '#c9a227' },
  { key: 'temsilci',   ikon: 'temsilci', label: 'İl Temsilcisi Girişi', sub: 'Akıllı şehir spor koordinasyonu', color: '#00b97a' },
  // Admin: KM'deki desen — admins/{uid} belgesi varsa yetkili. Kodda şifre YOK,
  // yetki Firestore'dan gelir; giriş ekranı herkese açık olsa da panel açılmaz.
  { key: 'admin',      ikon: 'yonetici', label: 'Yönetici Girişi',      sub: 'İçerik onayı ve platform yönetimi', color: '#94a3b8' },
];

// OTA damgası — hangi paketin çalıştığını ilk ekranda çıplak gözle görmek için
function otaStamp() {
  try {
    if (Updates.isEmbeddedLaunch) return 'yerleşik paket';
    const id = Updates.updateId;
    return id ? 'OTA ' + id.slice(0, 8) : 'OTA';
  } catch (_) { return 'yerleşik paket'; }
}

export default function RoleSelectScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090b11" />
      <View style={styles.header}>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Y SPORTS</Text>
        <Text style={styles.sub}>Küresel Sporcu Değerleme Ekosistemi</Text>
        <Text style={styles.otaStampText}>{otaStamp()}</Text>
      </View>
      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>Giriş Türünü Seçin</Text>
      <View style={styles.roleList}>
        {ROLES.map(role => (
          <TouchableOpacity
            key={role.key}
            style={styles.card}
            activeOpacity={0.75}
            onPress={() => navigation.navigate('Login', { role: role.key, roleLabel: role.label, roleColor: role.color })}
          >
            <View style={[styles.iconBox, { backgroundColor: role.color + '22', borderColor: role.color + '55' }]}>
              <Ikon ad={role.ikon} boyut={24} renkli={role.color} />
            </View>
            <View style={styles.cardText}>
              <Text style={styles.cardLabel}>{role.label}</Text>
              <Text style={styles.cardSub}>{role.sub}</Text>
            </View>
            <Text style={[styles.arrow, { color: role.color }]}>›</Text>
          </TouchableOpacity>
        ))}
      </View>
      <Text style={styles.footer}>© 2025 Y SPORTS • Tüm hakları saklıdır</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  otaStampText: { color: '#00b97a', fontSize: 11, textAlign: 'center', marginTop: 6, fontWeight: '700' },
  container: { flex: 1, backgroundColor: '#090b11' },
  header: { alignItems: 'center', paddingTop: 28, paddingBottom: 16 },
  logo: { width: 72, height: 72, marginBottom: 10, borderRadius: 16 },
  title: { color: '#fff', fontSize: 26, fontWeight: '900', letterSpacing: 3 },
  sub: { color: '#4a6fa5', fontSize: 11, marginTop: 4 },
  divider: { height: 1, backgroundColor: '#1e2d4a', marginHorizontal: 20, marginBottom: 16 },
  sectionTitle: { color: '#8ba8d4', fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', paddingHorizontal: 20, marginBottom: 10 },
  roleList: { paddingHorizontal: 16, gap: 10, flex: 1 },
  card: { backgroundColor: '#161d2e', borderRadius: 16, borderWidth: 1, borderColor: '#1e2d4a', padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 46, height: 46, borderRadius: 13, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  // `icon: { fontSize: 22 }` kaldırıldı — emoji metni yerine ikon bileşeni
  // kullanılıyor, boyut artık `boyut` özelliğinden geliyor.
  cardText: { flex: 1 },
  cardLabel: { color: '#fff', fontSize: 15, fontWeight: '700' },
  cardSub: { color: '#4a6fa5', fontSize: 11, marginTop: 3, lineHeight: 16 },
  arrow: { fontSize: 24, fontWeight: '700' },
  footer: { color: '#2a3a5a', fontSize: 10, textAlign: 'center', paddingBottom: 20, paddingTop: 10 },
});
