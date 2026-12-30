import React, { useState } from 'react';
import { BottomTabBar, createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
// `Text` ve `Platform` kaldırıldı: sekme ikonları emoji metni olmaktan
// çıkıp gerçek ikon bileşenine dönüşünce ikisi de kullanılmaz oldu.
import { View } from 'react-native';
import EylemSayfasi from '../components/EylemSayfasi';
import { BaglantiSeridi, useBaglanti } from '../components/Baglanti';
import { renk } from '../theme';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ikon, { IKONLAR } from '../theme/Ikon';

import HomeScreen            from './main/HomeScreen';
import MarketScreen, { PaketlerScreen } from './main/MarketScreen';
import BanaOzelScreen        from './main/BanaOzelScreen';
import ProfilScreen          from './main/ProfilScreen';
import SporcuListesiScreen   from './main/SporcuListesiScreen';
import SozlesmeImzaScreen    from './main/SozlesmeImzaScreen';
import ScoutFeedScreen       from './main/ScoutFeedScreen';
import KesfetScreen          from './main/KesfetScreen';
import SportsScreen          from './main/SportsScreen';
import SportDetailScreen     from './main/SportDetailScreen';
import LiveScreen            from './main/LiveScreen';
import SporcuDashboardScreen from './main/SporcuDashboardScreen';
import ProfileSettingsScreen from './main/ProfileSettingsScreen';
import ContractScreen        from './main/ContractScreen';
import MediaCenterScreen     from './main/MediaCenterScreen';
import OnboardingScreen      from './main/OnboardingScreen';
import FederasyonPanelScreen from './main/FederasyonPanelScreen';
import IlTemsilcisiPanelScreen from './main/IlTemsilcisiPanelScreen';
import KulupPanelScreen        from './main/KulupPanelScreen';
import ScoutListScreen         from './main/ScoutListScreen';
import PerformansGirisScreen   from './main/PerformansGirisScreen';
import AdminPanelScreen        from './main/AdminPanelScreen';
import PanelGezginiScreen      from './main/PanelGezginiScreen';
import HesapSilScreen          from './main/HesapSilScreen';
import SporcuKartScreen        from './main/SporcuKartScreen';
import SporcuDetayScreen       from './main/SporcuDetayScreen';
// AIScreen lazy loaded — WebView/FileSystem native modülleri startup'ta yüklenmesin

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

// ─── HomeStack: Ana Sayfa + AI Kamera ───
function HomeStack({ route }) {
  const role = route?.params?.role || 'sporcu';
  const uid  = route?.params?.uid  || '';
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen
        name="HomeMain"
        component={HomeScreen}
        initialParams={{ role, uid }}
      />
      <Stack.Screen
        name="AICamera"
        getComponent={() => require('./main/AIScreen').default}
      />
      <Stack.Screen name="MacAnalizi" getComponent={() => require('./main/MacAnaliziScreen').default} />
      <Stack.Screen name="SahaTesti" getComponent={() => require('./main/SahaTestiScreen').default} />
      <Stack.Screen name="HizliKayit" getComponent={() => require('./main/HizliKayitScreen').default} />
      <Stack.Screen name="SporcuAra" getComponent={() => require('./main/SporcuAraScreen').default} />
      <Stack.Screen name="Destek" getComponent={() => require('./main/DestekScreen').default} options={{ title: 'Destek' }} />
      <Stack.Screen name="SponsorTercih" getComponent={() => require('./main/SponsorTercihScreen').default} options={{ title: 'Sponsor tercihlerim' }} />
      <Stack.Screen name="AjanOnay" getComponent={() => require('./main/AjanOnayScreen').default} />
      <Stack.Screen name="DestekYanit" getComponent={() => require('./main/DestekYanitScreen').default} />
      <Stack.Screen name="Muhasebe" getComponent={() => require('./main/MuhasebeScreen').default} />
      <Stack.Screen name="Banka" getComponent={() => require('./main/BankaScreen').default} />
      <Stack.Screen name="Hukuk" getComponent={() => require('./main/HukukScreen').default} />
      <Stack.Screen name="Ajanlar" getComponent={() => require('./main/AjanlarScreen').default} />
      <Stack.Screen name="BasDenetim" getComponent={() => require('./main/BasDenetimScreen').default} />
      <Stack.Screen name="Buyume" getComponent={() => require('./main/BuyumeScreen').default} />
      <Stack.Screen name="OdemeTakip" getComponent={() => require('./main/OdemeTakipScreen').default} />
      <Stack.Screen name="SporcuDashboard" component={SporcuDashboardScreen} />
      <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
      <Stack.Screen name="ContractView"    component={ContractScreen}        />
      <Stack.Screen name="MediaCenter"     component={MediaCenterScreen}     />
      <Stack.Screen name="Onboarding"        component={OnboardingScreen}      />
      <Stack.Screen name="FederasyonPanel"    component={FederasyonPanelScreen}    />
      <Stack.Screen name="IlTemsilcisiPanel" component={IlTemsilcisiPanelScreen} />
      <Stack.Screen name="KulupPanel"        component={KulupPanelScreen}        />
      <Stack.Screen name="ScoutList"         component={ScoutListScreen}         />
      <Stack.Screen name="SporcuDetay"       component={SporcuDetayScreen}       />
      <Stack.Screen name="PerformansGiris"   component={PerformansGirisScreen}   />
      <Stack.Screen name="AdminPanel"        component={AdminPanelScreen}        />
      <Stack.Screen name="PanelGezgini"      component={PanelGezginiScreen}      />
      <Stack.Screen name="SporcuKart"        component={SporcuKartScreen}        />
      <Stack.Screen name="SporcuListesi"     component={SporcuListesiScreen}     initialParams={{ uid, role }} />
      <Stack.Screen name="SporcuYolu" getComponent={() => require('./main/SporcuYoluScreen').default} />
      <Stack.Screen name="SponsorEkibi" getComponent={() => require('./main/SponsorEkibiScreen').default} />
      <Stack.Screen name="FederasyonIliski" getComponent={() => require('./main/FederasyonIliskiScreen').default} />
      <Stack.Screen name="TemsilciDestek" getComponent={() => require('./main/TemsilciDestekScreen').default} />
      <Stack.Screen name="SozlesmeImza" component={SozlesmeImzaScreen} initialParams={{ uid, role }} />
      <Stack.Screen name="Bildirimler" getComponent={() => require('./main/BildirimlerScreen').default} initialParams={{ uid, role }} />
      {/* Hesap silme Ayarlar'dan açılır; Ayarlar bu stack'te olduğu için
          burada kayıtlı olmak zorunda (kardeş stack'e navigate edilemez). */}
      <Stack.Screen
        name="HesapSil"
        component={HesapSilScreen}
        initialParams={{ uid, role }}
      />
    </Stack.Navigator>
  );
}

// ─── BanaOzelStack: kişisel alan ve açtığı ekranlar ───
// 21 Ara 2026: bu ekranlar önce Home stack'ine gidiyordu; alt menüde
// "Ana Sayfa" seçili görünüyor, geri tuşu Bana Özel'e dönmüyordu. Kendi
// stack'inde aynı ekranlar yeniden kayıtlı (navigator başına ayrı kayıt).
function BanaOzelStack({ role, uid }) {
  const p = { role, uid };
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {/* Instagram tarzı profil denemesi. Geri almak: BanaOzelAna → BanaOzelScreen. */}
      <Stack.Screen name="BanaOzelAna"       component={ProfilScreen}            initialParams={p} />
      <Stack.Screen name="BanaOzelMenu"      component={BanaOzelScreen}          initialParams={p} />
      <Stack.Screen name="Bildirimler"       getComponent={() => require('./main/BildirimlerScreen').default} initialParams={p} />
      <Stack.Screen name="ProfileSettings"   component={ProfileSettingsScreen}   initialParams={p} />
      <Stack.Screen name="ContractView"      component={ContractScreen}          initialParams={p} />
      <Stack.Screen name="HesapSil"          component={HesapSilScreen}          initialParams={p} />
      <Stack.Screen name="SporcuKart"        component={SporcuKartScreen}        initialParams={p} />
      <Stack.Screen name="SporcuDashboard"   component={SporcuDashboardScreen}   initialParams={p} />
      <Stack.Screen name="MediaCenter"       component={MediaCenterScreen}       initialParams={p} />
      <Stack.Screen name="AICamera"          getComponent={() => require('./main/AIScreen').default} />
      <Stack.Screen name="MacAnalizi"        getComponent={() => require('./main/MacAnaliziScreen').default} />
      <Stack.Screen name="SahaTesti"        getComponent={() => require('./main/SahaTestiScreen').default} />
      <Stack.Screen name="HizliKayit"        getComponent={() => require('./main/HizliKayitScreen').default} />
      <Stack.Screen name="KulupPanel"        component={KulupPanelScreen}        initialParams={p} />
      <Stack.Screen name="FederasyonPanel"   component={FederasyonPanelScreen}   initialParams={p} />
      <Stack.Screen name="IlTemsilcisiPanel" component={IlTemsilcisiPanelScreen} initialParams={p} />
      <Stack.Screen name="ScoutList"         component={ScoutListScreen}         initialParams={p} />
      <Stack.Screen name="SporcuDetay"       component={SporcuDetayScreen}       />
      <Stack.Screen name="AdminPanel"        component={AdminPanelScreen}        initialParams={p} />
      <Stack.Screen name="PanelGezgini"      component={PanelGezginiScreen}      initialParams={p} />
      <Stack.Screen name="SporcuListesi"     component={SporcuListesiScreen}     initialParams={p} />
      <Stack.Screen name="SporcuYolu" getComponent={() => require('./main/SporcuYoluScreen').default} />
      <Stack.Screen name="SponsorEkibi" getComponent={() => require('./main/SponsorEkibiScreen').default} />
      <Stack.Screen name="FederasyonIliski" getComponent={() => require('./main/FederasyonIliskiScreen').default} />
      <Stack.Screen name="TemsilciDestek" getComponent={() => require('./main/TemsilciDestekScreen').default} />
      <Stack.Screen name="Paketler"          component={PaketlerScreen} />
      <Stack.Screen name="SponsorTercih" getComponent={() => require('./main/SponsorTercihScreen').default} options={{ title: 'Sponsor tercihlerim' }} />
      {/* Destek, kulüp paneli, yönetici paneli ve panel gezgini bu sekmeden açılır. Denetim: gezinti.test.mjs */}
      <Stack.Screen name="Destek"            getComponent={() => require('./main/DestekScreen').default} />
      <Stack.Screen name="SporcuAra"         getComponent={() => require('./main/SporcuAraScreen').default} />
      <Stack.Screen name="AjanOnay"          getComponent={() => require('./main/AjanOnayScreen').default} />
      <Stack.Screen name="DestekYanit"       getComponent={() => require('./main/DestekYanitScreen').default} />
      <Stack.Screen name="Muhasebe"       getComponent={() => require('./main/MuhasebeScreen').default} />
      <Stack.Screen name="Banka"       getComponent={() => require('./main/BankaScreen').default} />
      <Stack.Screen name="Hukuk"       getComponent={() => require('./main/HukukScreen').default} />
      <Stack.Screen name="Ajanlar"       getComponent={() => require('./main/AjanlarScreen').default} />
      <Stack.Screen name="BasDenetim" getComponent={() => require('./main/BasDenetimScreen').default} />
      <Stack.Screen name="Buyume"       getComponent={() => require('./main/BuyumeScreen').default} />
      <Stack.Screen name="OdemeTakip"       getComponent={() => require('./main/OdemeTakipScreen').default} />
      <Stack.Screen name="PerformansGiris"   component={PerformansGirisScreen} />
      <Stack.Screen name="SozlesmeImza"      component={SozlesmeImzaScreen}      initialParams={p} />
    </Stack.Navigator>
  );
}

// ─── Sekme ikonu ───
// Eskiden EMOJİ basılıyordu. Emoji her Android sürümünde
// ve her üreticide farklı çiziliyor; boyutu, ağırlığı ve rengi kontrol
// edilemiyor, tema rengine uymuyor. Artık gerçek ikon seti kullanılıyor —
// renk doğrudan sekmenin aktif/pasif rengini alıyor, opaklık hilesi gerekmiyor.
function TabIcon({ ad, focused, color }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Ikon ad={!focused && IKONLAR[`${ad}Bos`] ? `${ad}Bos` : ad} boyut={26} renkli={color} />
    </View>
  );
}

// ─── Role göre sade menü (7 Kas 2026) ───
// Eskiden herkes aynı 6 sekmeyi görüyordu (boş "Canlı" dahil). Kullanıcı
// araştırması: sekme azaldıkça kaybolma azalır (Oura 5 → 3). Her rol yalnızca
// KENDİ işine yarayan 3 sekmeyi görür; diğer ekranlara Ana Sayfa'dan gidilir.
// "Canlı" veri gelene kadar menüde yok (boş sekme güven kaybettirir).
// 21 Ara 2026: her rolün EN SAĞDA "Bana Özel" sekmesi var (hesap, sözleşme,
// çıkış, hesap silme tek yerde — Serkanla Takas kıyası). İzleyici ve sponsorun
// Ana Sayfa'sı yalnız ayarlara giden yoldu; onların Home'u menüden kalktı.
export const ROL_SEKMELERI = {
  // 21 Ara 2026: sporcu Instagram/TikTok düzeni — Akış · Spor Dalları · Ekle · Piyasa · Profil.
  sporcu:     ['Kesfet', 'Sports', 'Ekle', 'Market', 'BanaOzel'],
  izleyici:   ['Kesfet', 'Sports', 'BanaOzel'],
  sponsor:    ['Market', 'BanaOzel'],
  kulup:      ['Home', 'Scout', 'Market', 'BanaOzel'],
  federasyon: ['Home', 'Scout', 'Sports', 'BanaOzel'],
  temsilci:   ['Home', 'Scout', 'Market', 'BanaOzel'],
  admin:      ['Home', 'Kesfet', 'Scout', 'BanaOzel'],
};
const SEKME_ETIKETI = { sporcu: 'Ana Sayfa', kulup: 'Panel', federasyon: 'Panel', temsilci: 'Sporcularım', admin: 'Yönetim' };

const BosEkran = () => null;

export default function MainScreen({ route }) {
  const role = route?.params?.role || 'sporcu';
  const uid  = route?.params?.uid  || '';
  const insets = useSafeAreaInsets();
  const [artiGit, setArtiGit] = useState(null);   // artı menüsü açıksa gidiş fonksiyonu
  const [baglanti, baglantiTamam] = useBaglanti(uid);
  const [tur, setTur] = useState(0);   // "Yenile": internetsiz açılan sayfalar baştan yüklenir
  const sekmeler = ROL_SEKMELERI[role] || ROL_SEKMELERI.sporcu;

  return (
    <>
    <Tab.Navigator
      key={tur}
      tabBar={(p) => <><BaglantiSeridi durum={baglanti} yenile={() => { baglantiTamam(); setTur(tur + 1); }} /><BottomTabBar {...p} /></>}
      initialRouteName={sekmeler[0]}
      // Varsayılan 'firstRoute', geri tuşunda sporcuyu gizli Home sekmesine düşürüyordu.
      backBehavior="history"
      // Gizli sekmeler KAYITLI kalır (Ana Sayfa'daki kartlar onlara gider),
      // yalnızca alt menüde düğmeleri görünmez.
      screenOptions={({ route: r }) => ({
        headerShown: false,
        ...(sekmeler.includes(r.name) ? {} : { tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }),
        tabBarStyle: {
          backgroundColor: renk.zemin,
          borderTopColor: renk.cizgi,
          borderTopWidth: 1,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
          height: 56 + (insets.bottom > 0 ? insets.bottom : 8),
        },
        tabBarActiveTintColor: renk.metin,
        tabBarInactiveTintColor: renk.metinSolgun,
        tabBarLabelStyle: { fontSize: 11, fontWeight: '600' },
      })}
    >
        <Tab.Screen
          name="Home"
          options={{
            tabBarLabel: SEKME_ETIKETI[role] || 'Ana Sayfa',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="anasayfa" focused={focused} color={color} />,
          }}
        >
          {(props) => <HomeStack {...props} route={{ ...props.route, params: { role, uid } }} />}
        </Tab.Screen>
        <Tab.Screen
          name="Kesfet"
          component={KesfetScreen}
          initialParams={{ role }}
          options={{
            // Instagram gibi: sporcu ve izleyicide ilk sekme ev ikonu, içerik video akışı.
            tabBarLabel: (role === 'sporcu' || role === 'izleyici') ? 'Ana Sayfa' : 'Keşfet',
            tabBarIcon: ({ focused, color }) => <TabIcon ad={(role === 'sporcu' || role === 'izleyici') ? 'anasayfa' : 'kesfet'} focused={focused} color={color} />,
          }}
        />
        <Tab.Screen
          name="Scout"
          component={ScoutFeedScreen}
          options={{
            tabBarLabel: 'Yetenek Avı',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="yetenekAvi" focused={focused} color={color} />,
          }}
        />
        <Tab.Screen
          name="Sports"
          options={{
            tabBarLabel: 'Branşlar',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="sporDallari" focused={focused} color={color} />,
          }}
        >
          {() => (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="SportsList"  component={SportsScreen} />
              <Stack.Screen name="SportDetail" component={SportDetailScreen} initialParams={{ role }} />
              <Stack.Screen name="DalAjani" getComponent={() => require('./main/DalAjaniScreen').default} />
              <Stack.Screen name="Destek" getComponent={() => require('./main/DestekScreen').default} />
              {/* Bu stack HomeStack'in kardeşi; navigate kardeş stack'e geçemediği
                  için performans girişi burada da kayıtlı olmak zorunda */}
              <Stack.Screen
                name="PerformansGiris"
                component={PerformansGirisScreen}
                initialParams={{ uid }}
              />
            </Stack.Navigator>
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Ekle"
          component={BosEkran}
          options={{
            tabBarLabel: () => null,
            tabBarIcon: () => (
              <View style={{ width: 52, height: 36, borderRadius: 12, backgroundColor: renk.vurgu, alignItems: 'center', justifyContent: 'center', marginTop: 8 }}>
                <Ikon ad="ekle" boyut={26} renkli={renk.metin} />
              </View>
            ),
          }}
          listeners={({ navigation }) => ({
            // Ekran açmaz; üç iş sunar. Ekranlar Bana Özel stack'inde (altında profil kalır).
            tabPress: (e) => {
              e.preventDefault();
              const git = (ekran) => navigation.navigate('BanaOzel', { screen: ekran, initial: false, params: { role, uid } });
              setArtiGit(() => git);
            },
          })}
        />
        <Tab.Screen
          name="Market"
          options={{
            tabBarLabel: 'Piyasa',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="piyasa" focused={focused} color={color} />,
          }}
        >
          {/* Karttan sporcu detayına geçilebilsin diye Piyasa kendi stack'inde */}
          {() => (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="MarketList"  component={MarketScreen} initialParams={{ role }} />
              <Stack.Screen name="SporcuDetay" component={SporcuDetayScreen} />
              <Stack.Screen name="Paketler"    component={PaketlerScreen} />
              <Stack.Screen name="SponsorTercih" getComponent={() => require('./main/SponsorTercihScreen').default} />
            </Stack.Navigator>
          )}
        </Tab.Screen>
        <Tab.Screen
          name="Live"
          component={LiveScreen}
          options={{
            tabBarLabel: 'Canlı',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="canli" focused={focused} color={color} />,
          }}
        />
        <Tab.Screen
          name="BanaOzel"
          options={{
            tabBarLabel: 'Bana Özel',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="banaOzel" focused={focused} color={color} />,
          }}
        >
          {() => <BanaOzelStack role={role} uid={uid} />}
        </Tab.Screen>
    </Tab.Navigator>
    <EylemSayfasi acik={!!artiGit} baslik="Ne yapmak istersin?" onKapat={() => setArtiGit(null)} eylemler={[
      { ikon: 'video', baslik: 'Video yükle', alt: 'Branşından kısa performans videosu', onPress: () => artiGit('MediaCenter') },
      { ikon: 'ai', baslik: 'AI ile ölç', alt: 'Branşına özel hareket ölçümü', onPress: () => artiGit('AICamera') },
      { ikon: 'performans', baslik: 'Maç analizi', alt: 'Maçında şut, pas, atak say; oranını gör', onPress: () => artiGit('MacAnalizi') },
      { ikon: 'performans', baslik: 'Saha testi', alt: 'Sprint, sıçrama, çeviklik, tepki süresi', onPress: () => artiGit('SahaTesti') },
      { ikon: 'performans', baslik: 'Hızlı kayıt', alt: 'Sonucunu yaz, tabloya dönsün; Excel\'e aktar', onPress: () => artiGit('HizliKayit') },
    ]} />
    </>
  );
}
