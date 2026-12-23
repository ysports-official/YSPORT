import React from 'react';
import { renk } from '../theme';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image, Dimensions, StatusBar } from 'react-native';
import * as Updates from 'expo-updates';
import Ikon from '../theme/Ikon';

const { width } = Dimensions.get('window');
const LOGO = require('../../assets/icon.png');

const ROLES = [
  { key: 'sporcu',     ikon: 'sporcu',  label: 'Sporcu Girişi',        sub: 'Lisans, SGD değerleme ve video takibi', color: renk.vurgu },
  // İzleyici: Keşfet'i izler, sporcuları takip eder — VİDEO YÜKLEYEMEZ.
  { key: 'izleyici',   ikon: 'kesfet',  label: 'İzleyici Girişi',      sub: 'Sporcuları izle ve keşfet', color: renk.hata },
  // Sponsor: Piyasa'daki sporcu kartlarını görür; ölçüm ve sağlık verisi görmez
  // (Sponsor Aracılık Sözleşmesi m.8.2 → services/sponsorGorunum.js).
  { key: 'sponsor',    ikon: 'piyasa',  label: 'Sponsor Girişi',       sub: 'Sporcu kartlarını incele, iletişime geç', color: renk.uyari },
  { key: 'federasyon', ikon: 'federasyon', label: 'Federasyon Girişi',    sub: 'Lisans tescil ve hakem kurulu kontrolü', color: renk.mor },
  { key: 'kulup',      ikon: 'kulup', label: 'Kulüp Girişi',         sub: 'Altyapı, transfer ve yetenek gelişimi', color: renk.uyari },
  { key: 'temsilci',   ikon: 'temsilci', label: 'İl Temsilcisi Girişi', sub: 'Akıllı şehir spor koordinasyonu', color: renk.basari },
  // Admin: KM'deki desen — admins/{uid} belgesi varsa yetkili. Kodda şifre YOK,
  // yetki Firestore'dan gelir; giriş ekranı herkese açık olsa da panel açılmaz.
  { key: 'admin',      ikon: 'yonetici', label: 'Yönetici Girişi',      sub: 'İçerik onayı ve platform yönetimi', color: renk.metinIkinci },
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
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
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
  otaStampText: { color: renk.basari, fontSize: 11, textAlign: 'center', marginTop: 6, fontWeight: '700' },
  container: { flex: 1, backgroundColor: renk.zemin },
  header: { alignItems: 'center', paddingTop: 28, paddingBottom: 16 },
  logo: { width: 72, height: 72, marginBottom: 10, borderRadius: 16 },
  title: { color: renk.metin, fontSize: 26, fontWeight: '900', letterSpacing: 3 },
  sub: { color: renk.metinSolgun, fontSize: 11, marginTop: 4 },
  divider: { height: 1, backgroundColor: renk.yuzey2, marginHorizontal: 20, marginBottom: 16 },
  sectionTitle: { color: renk.metinIkinci, fontSize: 11, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', paddingHorizontal: 20, marginBottom: 10 },
  roleList: { paddingHorizontal: 16, gap: 10, flex: 1 },
  card: { backgroundColor: renk.yuzey, borderRadius: 16, borderWidth: 1, borderColor: renk.cizgi, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 46, height: 46, borderRadius: 13, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  // `icon: { fontSize: 22 }` kaldırıldı — emoji metni yerine ikon bileşeni
  // kullanılıyor, boyut artık `boyut` özelliğinden geliyor.
  cardText: { flex: 1 },
  cardLabel: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  cardSub: { color: renk.metinSolgun, fontSize: 11, marginTop: 3, lineHeight: 16 },
  arrow: { fontSize: 24, fontWeight: '700' },
  footer: { color: renk.metinSolgun, fontSize: 10, textAlign: 'center', paddingBottom: 20, paddingTop: 10 },
});
