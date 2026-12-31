/**
 * BANA ÖZEL — her rolün kişisel alanı (21 Ara 2026).
 *
 * Kıyas: Serkanla Takas "Bana Özel" sekmesi — hesapla ilgili her şey tek
 * sekmede, başlıklı gruplarda, en altta Çıkış ve kırmızı Hesabımı Sil.
 * Eskiden Y SPORTS'ta ayarlar/çıkış/sözleşme her role farklı yoldan
 * açılıyordu; kulüp, federasyon ve il temsilcisinin hiç görünür yolu yoktu.
 *
 * YALNIZ ÇALIŞAN SATIR: henüz olmayan özellik (şifre değiştirme, 2 aşamalı
 * doğrulama…) burada gösterilmez — çalışmayan satır güven kaybettirir.
 */
import { imzaliMi } from '../../services/imzaKurallari';
import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, Share, Platform, TextInput } from 'react-native';
import * as Updates from 'expo-updates';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { kaydedilenler } from '../../services/sponsorKaydet';
import { rolBelgeleri } from '../../services/imzaBelgeleri';
import { guncelleniyor } from '../../services/metinDurumu';
import { DESTEK_EPOSTA } from '../../data/iletisim';
import { destegeYaz } from '../../services/destegeYaz';
import { sade } from '../../services/cevapAjani';
import { kartMesaji } from '../../services/odemeKurallari';
import Ikon from '../../theme/Ikon';
import { olcumeGit } from '../../services/sporcuDali';
import { sonUyarilar } from '../../services/sonUyarilar';
import { renk } from '../../theme';

const ROL_ADI = {
  sporcu: 'Sporcu', izleyici: 'İzleyici', sponsor: 'Sponsor', kulup: 'Kulüp',
  federasyon: 'Federasyon', temsilci: 'İl Temsilcisi', admin: 'Yönetici',
};

// Satır: { ikon, baslik, alt, ekran }      → Bana Özel stack'indeki ekran
//         { ..., sekme, ekran? }          → başka bir alt sekme
//         { ..., eylem }                  → ekran açmayan iş (paylaş, durum…)
// YALNIZ ÇALIŞAN SATIR: her `ekran` MainScreen'deki BanaOzelStack'te kayıtlı
// olmalı — rolErisimi.test.mjs bunu denetler.
const KURUM = (panel, bekleyen) => ({
  baslik: 'Kurumum',
  satirlar: [
    { ikon: 'panel', baslik: 'Panelim', alt: 'Kurum bilgilerin, duyurular, işlemler', ekran: panel },
    { ikon: 'liste', baslik: 'Sporcu listesi', alt: 'Ara, süz: branş, il, kulüp, yaş grubu, lisans', ekran: 'SporcuListesi' },
    ...(bekleyen ? [{ ikon: 'onay', baslik: 'Onay bekleyen sporcular', alt: 'Doğrulama sırası', ekran: 'SporcuListesi', params: { filtre: 'bekliyor' } }] : []),
    { ikon: 'kaydedildi', baslik: 'Takip listem', alt: 'Yetenek Avı\'nda eşleştiğin sporcular', ekran: 'ScoutList' },
    { ikon: 'yetenekAvi', baslik: 'Yetenek Avı', alt: 'Sporcuları kaydır, beğen, eşleş', sekme: 'Scout' },
  ],
});

export const ROL_BOLUMLERI = {
  sporcu: {
    baslik: 'Sporculuğum',
    satirlar: [
      { ikon: 'onay', baslik: 'Yolum', alt: 'Kayıttan sponsora adımların ve hedeflerin', ekran: 'SporcuYolu' },
      { ikon: 'sporcu', baslik: 'Sporcu Kartım', alt: 'Fotoğraf, video, not — sponsorun gördüğü', ekran: 'SporcuKart' },
      { ikon: 'paylas', baslik: 'Kartımı paylaş', alt: 'Bağlantını sosyal medyada paylaş', eylem: 'kartPaylas' },
      { ikon: 'performans', baslik: 'Profilim ve Videolarım', alt: 'Puanın, videoların, sözleşmelerin', ekran: 'SporcuDashboard' },
      { ikon: 'video', baslik: 'Video yükle', alt: 'Branşından kısa performans videosu', ekran: 'MediaCenter' },
      { ikon: 'sporDallari', baslik: 'Ölçüm gir', alt: 'Resmî sonuç ve testlerini kaydet', eylem: 'olcum' },
    ],
  },
  sponsor: {
    baslik: 'Sponsorluğum',
    satirlar: [
      { ikon: 'kaydedildi', baslik: 'Takip ettiğim sporcular', alt: 'Piyasa\'da kaydettiklerin', sekme: 'Market', ekran: 'MarketList', params: { filtre: 'Kaydedilenler' } },
      { ikon: 'piyasa', baslik: 'Tüm sporcular', alt: 'Kartlar, branş filtresi', sekme: 'Market', ekran: 'MarketList', params: { filtre: 'Tümü' } },
      { ikon: 'sozlesme', baslik: 'Sponsorluk paketleri', alt: 'Fiyatlar ve başvuru', ekran: 'Paketler' },
      { ikon: 'ayarlar', baslik: 'Tercihlerim', alt: 'Sana uygun sporcular buna göre seçilir', ekran: 'SponsorTercih' },
    ],
  },
  kulup: KURUM('KulupPanel', false),
  federasyon: KURUM('FederasyonPanel', true),
  temsilci: KURUM('IlTemsilcisiPanel', true),
  izleyici: {
    baslik: 'Takip',
    satirlar: [
      { ikon: 'kesfet', baslik: 'Keşfet', alt: 'Sporcuların son videoları', sekme: 'Kesfet' },
      { ikon: 'sporDallari', baslik: 'Spor dalları', alt: 'Dala dokun, sporcuları gör', sekme: 'Sports' },
    ],
  },
  admin: {
    baslik: 'Yönetim',
    satirlar: [
      { ikon: 'yonetici', baslik: 'Yönetim paneli', alt: 'İçerik onayı ve hesaplar', ekran: 'AdminPanel' },
      { ikon: 'liste', baslik: 'Sporcu listesi', alt: 'Tüm kayıtlar', ekran: 'SporcuListesi' },
    ],
  },
};

const KURUM_KOLEKSIYONU = { kulup: 'kulupler', federasyon: 'federasyonlar', temsilci: 'ilTemsilcileri' };

function Satir({ ikon, baslik, alt, onPress, tehlike }) {
  return (
    <TouchableOpacity style={st.satir} onPress={onPress} activeOpacity={0.7}>
      <View style={[st.ikonKutu, tehlike && { backgroundColor: renk.hataSis }]}>
        <Ikon ad={ikon} boyut={22} renkli={tehlike ? renk.hata : renk.metin} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[st.baslik, tehlike && { color: renk.hata }]}>{baslik}</Text>
        {alt ? <Text style={st.alt}>{alt}</Text> : null}
      </View>
      <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
    </TouchableOpacity>
  );
}

const Baslik = ({ children }) => <Text style={st.grup}>{children}</Text>;

export default function BanaOzelScreen({ navigation, route }) {
  const role = route?.params?.role || 'sporcu';
  // Profildeki kısayol yalnız bir bölümü açar (ör. Sözleşmeler); menü düğmesi hepsini.
  const tekBolum = route?.params?.tekBolum;
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const [profil, setProfil] = useState({});
  const [kurumOnayli, setKurumOnayli] = useState(null);
  const [sayac, setSayac] = useState(null);

  // İmza ekranından dönünce durum tazelensin diye her odaklanmada okunur
  useFocusEffect(React.useCallback(() => {
    if (uid) getDoc(doc(db, 'users', uid)).then((s) => setProfil(s.data() || {})).catch(() => {});
  }, [uid]));

  useEffect(() => {
    if (!uid) return;
    const kol = KURUM_KOLEKSIYONU[role];
    if (kol) getDoc(doc(db, kol, uid)).then((s) => setKurumOnayli(s.data()?.onayli === true)).catch(() => setKurumOnayli(false));
  }, [uid, role]);

  // Sponsor sayacı Piyasa'da kaydettikçe değişir; sekmeye her dönüşte tazelenir.
  useFocusEffect(React.useCallback(() => {
    if (role === 'sponsor') kaydedilenler().then((l) => setSayac(`${l.length} takip ettiğin sporcu`));
  }, [role]));

  const ad = profil.fullName || '';
  const cocuk = role === 'sporcu' && profil.isMinor === true;

  const eylemler = {
    olcum: () => olcumeGit(navigation, uid),
    kartPaylas: () => Share.share({ message: kartMesaji(ad) }),
  };

  const git = (r) => {
    if (r.eylem) return eylemler[r.eylem]();
    const params = { role, uid, ...(r.params || {}) };
    if (r.sekme) return navigation.navigate(r.sekme, r.ekran ? { screen: r.ekran, params } : undefined);
    return navigation.navigate(r.ekran, params);
  };

  const durum = async () => {
    let baglanti = 'bağlantı yok';
    try { await getDoc(doc(db, 'users', uid)); baglanti = 'çalışıyor'; } catch (e) { baglanti = `hata: ${e?.code || e?.message}`; }
    Alert.alert('Uygulama durumu', [
      `Sürüm: ${surumMetni()}`,
      `Rol: ${ROL_ADI[role] || role}`,
      `Sunucu bağlantısı: ${baglanti}`,
      KURUM_KOLEKSIYONU[role] ? `Kurum onayı: ${kurumOnayli ? 'onaylı' : 'yönetici onayı bekliyor'}` : null,
      cocuk ? `Veli onayı: ${VELI_DURUMU[profil.consentStatus] || 'bilinmiyor'}` : null,
    ].filter(Boolean).join('\n'), undefined, { cancelable: true });
  };

  const hataBildir = () => {
    const govde = [
      'Ne oldu? (hangi ekranda, neye dokununca)\n\n\nNe olmasını bekliyordun?\n\n',
      '— otomatik bilgiler, silme —',
      `Sürüm: ${surumMetni()}`, `Rol: ${role}`,
      `Cihaz: ${Platform.OS} ${Platform.Version} ${Platform.constants?.Model || ''}`,
      ...(sonUyarilar().length ? ['Son uyarılar:', ...sonUyarilar()] : []),
    ].join('\n');
    destegeYaz('Y SPORTS hata bildirimi', govde);
  };

  const bolum = ROL_BOLUMLERI[role];

  const [ara, setAra] = useState('');
  const gruplar = [
    ...(bolum ? [{ baslik: bolum.baslik, satirlar: bolum.satirlar.map((r) => ({ ...r, onPress: () => git(r) })) }] : []),
    { baslik: 'Hesabın', satirlar: [
      { ikon: 'ayarlar', baslik: 'Profil ve ayarlar', alt: 'Bilgilerin, sözleşmen, izinlerin', onPress: () => git({ ekran: 'ProfileSettings' }) },
      ...(cocuk ? [{ ikon: 'kilit', baslik: 'Veli onayı', alt: VELI_DURUMU[profil.consentStatus] || 'Durum bilinmiyor',
        onPress: () => Alert.alert('Veli onayı', VELI_ACIKLAMA, undefined, { cancelable: true }) }] : []),
    ] },
    { baslik: 'Kimler görebilir', satirlar: [
      { ikon: 'kilit', baslik: 'Gizlilik ve veri izinleri', alt: 'Veri izinlerin, engellediklerin', onPress: () => git({ ekran: 'ProfileSettings', params: { bolum: 'izinler' } }) },
      { ikon: 'guvenlik', baslik: 'Güvenlik ipuçları', alt: 'Çocuk sporcular ve para talepleri',
        onPress: () => Alert.alert('Güvenlik ipuçları', GUVENLIK, undefined, { cancelable: true }) },
    ] },
    { baslik: 'Sözleşmeler', satirlar: rolBelgeleri(role).map((b) => {
      const k = profil.imzalar?.[b.anahtar];
      const imzali = imzaliMi(k, b);
      return { ikon: imzali ? 'onay' : 'sozlesme', baslik: b.baslik,
        alt: imzali ? 'İmzalandı · yazdır / PDF' : guncelleniyor(b) ? 'Güncelleniyor · şimdilik imza gerekmiyor' : k ? 'Yeniden imzalaman gerekiyor' : 'Oku, imzala, yazdır',
        onPress: () => git({ ekran: 'SozlesmeImza', params: { anahtar: b.anahtar } }) };
    }) },
    { baslik: 'Destek', satirlar: [
      { ikon: 'yardim', baslik: role === 'temsilci' ? 'Koçuna sor' : 'Yardımcına sor', alt: 'Hemen cevap verir, bilmezse yöneticiye iletir', onPress: () => git({ ekran: 'Destek' }) },
      { ikon: 'yardim', baslik: 'E-posta ile yaz', alt: DESTEK_EPOSTA, onPress: () => destegeYaz('Y SPORTS destek') },
      { ikon: 'bayrak', baslik: 'Hata bildir', alt: 'Sürüm ve cihaz bilgisi otomatik eklenir', onPress: hataBildir },
      { ikon: 'uyari', baslik: 'Uygulama durumu', alt: 'Sürüm, sunucu bağlantısı, hesap onayı', onPress: durum },
    ] },
    { baslik: 'Oturum', satirlar: [
      { ikon: 'cikis', baslik: 'Çıkış', onPress: () => Alert.alert('Çıkış', 'Hesabından çıkmak istiyor musun?', [
        { text: 'Vazgeç', style: 'cancel' },
        { text: 'Çıkış Yap', style: 'destructive', onPress: () => auth.signOut() },
      ]) },
      { ikon: 'sil', baslik: 'Hesabımı Sil', tehlike: true, onPress: () => git({ ekran: 'HesapSil' }) },
    ] },
  ];

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={[st.ust, { flexDirection: 'row', alignItems: 'center', gap: 8 }]}>
        {navigation.canGoBack() && (
          <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri">
            <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
          </TouchableOpacity>
        )}
        <Text style={st.ustBaslik}>{tekBolum || (navigation.canGoBack() ? 'Menü' : 'Bana Özel')}</Text>
      </View>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ paddingBottom: 40 }}>
        {!tekBolum && <View style={st.kimlik}>
          <View style={st.avatar}><Text style={st.avatarHarf}>{(ad || ROL_ADI[role] || '?')[0].toLocaleUpperCase('tr-TR')}</Text></View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={st.ad} numberOfLines={1}>{ad || 'Hesabım'}</Text>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <View style={st.rozet}><Text style={st.rozetYazi}>{ROL_ADI[role] || role}</Text></View>
              {kurumOnayli === false && <View style={[st.rozet, { backgroundColor: renk.uyariSis }]}><Text style={[st.rozetYazi, { color: renk.uyari }]}>onay bekliyor</Text></View>}
            </View>
            {sayac && <Text style={st.alt}>{sayac}</Text>}
          </View>
        </View>}

        {kurumOnayli === false && (
          <Text style={st.not}>Kurum hesabın yönetici onayı bekliyor. Onaylanana kadar 18 yaş altı sporcuları ve tam listeyi göremezsin.</Text>
        )}

        {!tekBolum && <TextInput style={st.ara} value={ara} onChangeText={setAra} placeholder="Menüde ara"
          placeholderTextColor={renk.metinSolgun} accessibilityLabel="Menüde ara" />}

        {gruplar.filter((g) => !tekBolum || g.baslik === tekBolum).map((g) => {
          const q = sade(ara);   // "yardim" yazan da "Yardımcına sor"u bulur
          const satirlar = q ? g.satirlar.filter((r) => sade(`${g.baslik} ${r.baslik} ${r.alt || ''}`).includes(q)) : g.satirlar;
          if (!satirlar.length) return null;
          return (
            <View key={g.baslik}>
              {!tekBolum && <Baslik>{g.baslik}</Baslik>}
              {satirlar.map((r) => <Satir key={r.baslik} {...r} />)}
            </View>
          );
        })}
        <Text style={st.surum}>{surumMetni()}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const VELI_DURUMU = { pending: 'Veli onayı bekleniyor', approved: 'Velin onayladı', revoked: 'Veli onayı geri alındı' };
const VELI_ACIKLAMA = '18 yaşından küçük olduğun için hesabın velinin onayıyla açılır. '
  + 'Veli onayı olmadan profilin herkese ve sponsorlara kapalı kalır. Velin onayını istediği zaman geri alabilir.';
const GUVENLIK = '• Y SPORTS sporcudan hiçbir ad altında ücret istemez. Para isteyen her talep sahtedir.\n\n'
  + '• 18 yaş altı sporcularla iletişim yalnız platform üzerinden ve veli bilgisiyle yürür.\n\n'
  + '• Şüpheli bir mesaj veya hesap görürsen "Hata bildir" ya da destek adresinden bize yaz.';

function surumMetni() {
  const id = Updates.updateId;
  return `${Updates.runtimeVersion || ''} · ${id ? 'OTA ' + id.slice(0, 8) : 'gömülü paket'}${Updates.channel ? ' · ' + Updates.channel : ''}`;
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { paddingHorizontal: 20, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  ustBaslik: { color: renk.metin, fontSize: 20, fontWeight: '800' },
  kimlik: { flexDirection: 'row', alignItems: 'center', padding: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center' },
  avatarHarf: { color: renk.metin, fontSize: 30, fontWeight: '900' },
  ad: { color: renk.metin, fontSize: 20, fontWeight: '800' },
  rozet: { alignSelf: 'flex-start', backgroundColor: renk.vurguSis, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, marginVertical: 4 },
  rozetYazi: { color: renk.metinIkinci, fontSize: 12, fontWeight: '700' },
  grup: { color: renk.metinSolgun, fontSize: 14, fontWeight: '700', borderTopWidth: 6, borderTopColor: renk.yuzey, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 20, paddingVertical: 12 },
  ikonKutu: { width: 44, height: 44, borderRadius: 22, backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center' },
  baslik: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  alt: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  not: { color: renk.uyari, fontSize: 13, lineHeight: 19, paddingHorizontal: 20, paddingBottom: 8 },
  ara: { backgroundColor: renk.yuzey2, color: renk.metin, borderRadius: 12, marginHorizontal: 20, marginBottom: 8, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15 },
  surum: { color: renk.metinSolgun, fontSize: 12, textAlign: 'center', marginTop: 20 },
});
