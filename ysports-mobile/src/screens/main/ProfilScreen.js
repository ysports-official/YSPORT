/**
 * Y SPORTS — Profil (Instagram tarzı "Bana Özel")
 *
 * Üstte fotoğraf + sayılar, altında ad / branş / not, iki buton, yuvarlak kısayollar
 * ve video ızgarası. Uzun liste (sözleşmeler, ayarlar, destek, çıkış) sağ üstteki
 * menü düğmesiyle açılan eski Bana Özel ekranında ("BanaOzelMenu") duruyor.
 * Geri almak için MainScreen'de BanaOzelAna'yı tekrar BanaOzelScreen yapmak yeter.
 */
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Image, Share, Dimensions } from 'react-native';
import { baglantiAc } from '../../services/destegeYaz';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { doc, getDoc } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { watchVideos } from '../../services/VideoService';
import { kaydedilenler } from '../../services/sponsorKaydet';
import { kartTamamlanma } from '../../services/kartKurallari';
import { kartMesaji } from '../../services/odemeKurallari';
import { ROL_BOLUMLERI } from './BanaOzelScreen';
import Ikon from '../../theme/Ikon';
import { Halka } from '../../components/Grafik';
import { olcumeGit } from '../../services/sporcuDali';
import { renk } from '../../theme';

const ROL_ADI = {
  sporcu: 'Sporcu', izleyici: 'İzleyici', sponsor: 'Sponsor', kulup: 'Kulüp',
  federasyon: 'Federasyon', temsilci: 'İl Temsilcisi', admin: 'Yönetici',
};

// Yuvarlak kısayollar (Instagram "öne çıkanlar" gibi). Sporcuda elle seçildi; diğer
// rollerde kendi Bana Özel bölümünün ilk satırları kullanılır.
const SPORCU_KISAYOL = [
  { ikon: 'ai', baslik: 'AI ile ölç', ekran: 'AICamera' },
  { ikon: 'sporDallari', baslik: 'Ölçüm gir', olcum: true },
  { ikon: 'sporcu', baslik: 'Kartım', ekran: 'SporcuKart' },
  { ikon: 'performans', baslik: 'Panelim', ekran: 'SporcuDashboard' },
  { ikon: 'sozlesme', baslik: 'Sözleşmeler', ekran: 'BanaOzelMenu', params: { tekBolum: 'Sözleşmeler' } },
  { ikon: 'yardim', baslik: 'Destek', ekran: 'Destek' },
];

const SUTUN = 3;
const KISAYOL = Math.min(72, Math.floor((Dimensions.get('window').width - 24 - 4 * 8) / 5));
const KARE = Math.floor((Dimensions.get('window').width - 4) / SUTUN);

function Sayi({ deger, etiket, onPress }) {
  return (
    <TouchableOpacity style={st.sayi} onPress={onPress} disabled={!onPress}>
      <Text style={st.sayiDeger}>{deger}</Text>
      <Text style={st.sayiEtiket}>{etiket}</Text>
    </TouchableOpacity>
  );
}

export default function ProfilScreen({ navigation, route }) {
  const role = route?.params?.role || 'sporcu';
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const sporcu = role === 'sporcu';

  const [u, setU] = useState({});       // users/{uid}
  const [k, setK] = useState({});       // sporcular/{uid} (kart)
  const [videolar, setVideolar] = useState([]);
  const [takip, setTakip] = useState(0);

  useFocusEffect(React.useCallback(() => {
    if (!uid) return undefined;
    getDoc(doc(db, 'users', uid)).then((s) => setU(s.data() || {})).catch(() => {});
    if (sporcu) getDoc(doc(db, 'sporcular', uid)).then((s) => setK(s.data() || {})).catch(() => {});
    if (role === 'sponsor') kaydedilenler().then((l) => setTakip(l.length));
    return sporcu ? watchVideos(uid, setVideolar, () => setVideolar([])) : undefined;
  }, [uid, role, sporcu]));

  // Sporcu Kartım ile AYNI birleştirme ve hesap: iki ekranda iki ayrı yüzde olmasın.
  const kk = { ...u, ...Object.fromEntries(Object.entries(k).filter(([, v]) => v !== null && v !== '')) };
  const ad = [kk.ad, kk.soyad].filter(Boolean).join(' ') || kk.fullName || kk.displayName || '';
  const altSatir = [kk.sporDali || kk.sport, kk.sehir || kk.city].filter(Boolean).join(' · ');
  const foto = k.fotoUrl || u.photoURL || null;
  const imzaSayisi = Object.keys(u.imzalar || {}).length;
  const { yuzde: doluluk, eksik: eksikler } = kartTamamlanma({ ...kk, videoVar: videolar.length > 0 });

  const git = (r) => {
    if (r.olcum) return olcumeGit(navigation, uid);
    const params = { role, uid, ...(r.params || {}) };
    if (r.sekme) return navigation.navigate(r.sekme, r.ekran ? { screen: r.ekran, params } : undefined);
    return navigation.navigate(r.ekran, params);
  };
  const kisayollar = sporcu
    ? SPORCU_KISAYOL
    : [...(ROL_BOLUMLERI[role]?.satirlar || []).filter((r) => !r.eylem).slice(0, 4),
       { ikon: 'yardim', baslik: 'Destek', ekran: 'Destek' },
       { ikon: 'ayarlar', baslik: 'Ayarlar', ekran: 'ProfileSettings' }];

  const paylas = () => Share.share({ message: kartMesaji(ad) });
  const duzenle = () => navigation.navigate(sporcu ? 'SporcuKart' : 'ProfileSettings', { role, uid });

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <Text style={st.ustAd} numberOfLines={1}>{ad || ROL_ADI[role]}</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Bildirimler', { role, uid })} hitSlop={12}
          accessibilityLabel="Bildirimler" style={{ marginLeft: 'auto', marginRight: 22 }}>
          <Ikon ad="bildirim" boyut={26} renkli={renk.metin} />
        </TouchableOpacity>
        <TouchableOpacity onPress={() => navigation.navigate('BanaOzelMenu', { role, uid })} hitSlop={12}
          accessibilityLabel="Menü">
          <Ikon ad="menu" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
      </View>

      <ScrollView>
        <View style={st.bas}>
          <TouchableOpacity onPress={duzenle}>
            {foto
              ? <Image source={{ uri: foto }} style={st.avatar} />
              : <View style={[st.avatar, st.avatarBos]}><Text style={st.harf}>{(ad[0] || '?').toUpperCase()}</Text></View>}
          </TouchableOpacity>
          <View style={st.sayilar}>
            {sporcu && <Sayi deger={videolar.length} etiket="Video" />}
            {sporcu && <Sayi deger={`%${doluluk}`} etiket="Kart" onPress={duzenle} />}
            {role === 'sponsor' && <Sayi deger={takip} etiket="Takip" onPress={() => navigation.navigate('Market', { screen: 'MarketList', params: { role, uid, filtre: 'Kaydedilenler' } })} />}
            <Sayi deger={imzaSayisi} etiket="İmza" onPress={() => navigation.navigate('BanaOzelMenu', { role, uid })} />
          </View>
        </View>

        <View style={st.bilgi}>
          <Text style={st.ad}>{ad || 'Adını ekle'}</Text>
          <Text style={st.rozet}>{ROL_ADI[role] || role}</Text>
          {altSatir ? <Text style={st.alt}>{altSatir}</Text> : null}
          {k.sporcuNotu ? <Text style={st.not} numberOfLines={3}>{k.sporcuNotu}</Text> : null}
          {sporcu && eksikler.length > 0 && (
            <TouchableOpacity style={st.eksik} onPress={duzenle}>
              <Halka oran={doluluk / 100} boyut={40} kalinlik={4}><Text style={st.eksikYuzde}>{doluluk}</Text></Halka>
              <View style={{ flex: 1 }}>
                <Text style={st.ad}>Kartını tamamla</Text>
                <Text style={st.alt} numberOfLines={2}>Eksik: {eksikler.join(', ')}</Text>
              </View>
              <Ikon ad="ileri" boyut={20} renkli={renk.metinSolgun} />
            </TouchableOpacity>
          )}
        </View>

        <View style={st.butonlar}>
          <TouchableOpacity style={st.buton} onPress={duzenle}><Text style={st.butonYazi}>Profili düzenle</Text></TouchableOpacity>
          {sporcu && <TouchableOpacity style={st.buton} onPress={paylas}><Text style={st.butonYazi}>Paylaş</Text></TouchableOpacity>}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={st.kisayollar}>
          {kisayollar.map((r) => (
            <TouchableOpacity key={r.baslik} style={st.kisayol} onPress={() => git(r)}>
              <View style={st.daire}><Ikon ad={r.ikon} boyut={26} renkli={renk.metin} /></View>
              <Text style={st.kisayolYazi} numberOfLines={1}>{r.baslik}</Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {sporcu && (
          <>
            <View style={st.sekme}><View style={st.sekmeIc}><Ikon ad="izgara" boyut={24} renkli={renk.metin} /></View></View>
            <View style={st.izgara}>
              <TouchableOpacity style={[st.kare, st.kareEkle]} onPress={() => navigation.navigate('MediaCenter', { role, uid })}>
                <Ikon ad="ekle" boyut={34} renkli={renk.vurgu} />
                <Text style={st.kareYazi}>Video yükle</Text>
              </TouchableOpacity>
              {videolar.map((v) => (
                <TouchableOpacity key={v.id} style={st.kare} onPress={() => v.url && baglantiAc(v.url)}>
                  <Ikon ad="oynat" boyut={34} renkli={renk.metin} />
                  <Text style={st.kareYazi} numberOfLines={1}>{v.baslik || v.title || v.sporDali || 'Video'}</Text>
                  {v.visibility !== 'public' && <Text style={st.kareDurum}>Gizli</Text>}
                </TouchableOpacity>
              ))}
            </View>
            {!videolar.length && (
              <Text style={st.bos}>Henüz video yok. İlk videonu yükle; Keşfet'te ve sponsorların gördüğü kartta görünsün.</Text>
            )}
          </>
        )}
        <View style={{ height: 40 }} />
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 10 },
  ustAd: { color: renk.metin, fontSize: 22, fontWeight: '800', flex: 1, marginRight: 12 },
  bas: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingTop: 6 },
  avatar: { width: 88, height: 88, borderRadius: 44, borderWidth: 1, borderColor: renk.cizgi },
  avatarBos: { backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center' },
  harf: { color: renk.metin, fontSize: 36, fontWeight: '800' },
  sayilar: { flex: 1, flexDirection: 'row', justifyContent: 'space-around', marginLeft: 12 },
  sayi: { alignItems: 'center', minWidth: 64 },
  sayiDeger: { color: renk.metin, fontSize: 19, fontWeight: '800' },
  sayiEtiket: { color: renk.metinIkinci, fontSize: 13, marginTop: 2 },
  bilgi: { paddingHorizontal: 16, paddingTop: 12 },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '700' },
  rozet: { color: renk.metinSolgun, fontSize: 14, marginTop: 2 },
  alt: { color: renk.metinIkinci, fontSize: 14, marginTop: 2 },
  not: { color: renk.metin, fontSize: 14, marginTop: 6, lineHeight: 20 },
  eksik: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, marginTop: 12 },
  eksikYuzde: { color: renk.metin, fontSize: 12, fontWeight: '800' },
  butonlar: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 14 },
  buton: { flex: 1, backgroundColor: renk.yuzey2, borderRadius: 10, paddingVertical: 9, alignItems: 'center' },
  butonYazi: { color: renk.metin, fontSize: 14, fontWeight: '700' },
  kisayollar: { paddingHorizontal: 12, paddingVertical: 16, gap: 8 },
  kisayol: { alignItems: 'center', width: KISAYOL },
  daire: { width: KISAYOL - 4, height: KISAYOL - 4, borderRadius: KISAYOL, borderWidth: 1.5, borderColor: renk.cizgi, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center' },
  kisayolYazi: { color: renk.metin, fontSize: 11, marginTop: 6 },
  sekme: { alignItems: 'center', borderTopWidth: 1, borderColor: renk.cizgi },
  sekmeIc: { paddingVertical: 10, paddingHorizontal: 32, borderBottomWidth: 2, borderBottomColor: renk.metin },
  izgara: { flexDirection: 'row', flexWrap: 'wrap', gap: 2, paddingTop: 2 },
  kare: { width: KARE, height: KARE, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center' },
  kareEkle: { backgroundColor: renk.yuzey2 },
  kareYazi: { color: renk.metinIkinci, fontSize: 12, marginTop: 6, paddingHorizontal: 6 },
  kareDurum: { position: 'absolute', top: 6, right: 6, color: renk.uyari, fontSize: 12, fontWeight: '700' },
  bos: { color: renk.metinSolgun, fontSize: 13, textAlign: 'center', padding: 24, lineHeight: 19 },
});
