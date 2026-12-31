import React from 'react';
import { renk } from '../theme';
import { View, Text, TouchableOpacity, StyleSheet, SafeAreaView, Image, Dimensions, StatusBar, ScrollView } from 'react-native';
import { kapiSec } from '../services/girisRolu';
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

export default function RoleSelectScreen({ navigation }) {
  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      {/* Kısa telefonda son rol ekran dışında kalıyordu. */}
      <ScrollView showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Image source={LOGO} style={styles.logo} resizeMode="contain" />
        <Text style={styles.title}>Y SPORTS</Text>
        <Text style={styles.sub}>Sporcuyu sponsorla buluşturur</Text>
      </View>
      <View style={styles.divider} />
      <Text style={styles.sectionTitle}>Nasıl giriş yapacaksın?</Text>
      <View style={styles.roleList}>
        {ROLES.map(role => (
          <TouchableOpacity
            key={role.key}
            style={styles.card}
            activeOpacity={0.75}
            onPress={() => { kapiSec(role.key); navigation.navigate('Login', { role: role.key, roleLabel: role.label, roleColor: role.color }); }}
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
      <Text style={styles.footer}>© 2026 Y SPORTS, Tüm hakları saklıdır</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: renk.zemin },
  header: { alignItems: 'center', paddingTop: 28, paddingBottom: 16 },
  logo: { width: 72, height: 72, marginBottom: 10, borderRadius: 16 },
  title: { color: renk.metin, fontSize: 26, fontWeight: '900', letterSpacing: 3 },
  sub: { color: renk.metinIkinci, fontSize: 14, marginTop: 4 },
  divider: { height: 1, backgroundColor: renk.yuzey2, marginHorizontal: 20, marginBottom: 16 },
  sectionTitle: { color: renk.metin, fontSize: 18, fontWeight: '800', paddingHorizontal: 20, marginBottom: 10 },
  roleList: { paddingHorizontal: 16, gap: 10 },
  card: { backgroundColor: renk.yuzey, borderRadius: 16, borderWidth: 1, borderColor: renk.cizgi, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14 },
  iconBox: { width: 46, height: 46, borderRadius: 13, borderWidth: 1, justifyContent: 'center', alignItems: 'center' },
  // `icon: { fontSize: 22 }` kaldırıldı — emoji metni yerine ikon bileşeni
  // kullanılıyor, boyut artık `boyut` özelliğinden geliyor.
  cardText: { flex: 1 },
  cardLabel: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  cardSub: { color: renk.metinSolgun, fontSize: 13, marginTop: 3, lineHeight: 19 },
  arrow: { fontSize: 24, fontWeight: '700' },
  footer: { color: renk.metinSolgun, fontSize: 12, textAlign: 'center', paddingBottom: 20, paddingTop: 10 },
});
