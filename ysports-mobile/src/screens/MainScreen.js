import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
// `Text` ve `Platform` kaldırıldı: sekme ikonları emoji metni olmaktan
// çıkıp gerçek ikon bileşenine dönüşünce ikisi de kullanılmaz oldu.
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Ikon from '../theme/Ikon';

import HomeScreen            from './main/HomeScreen';
import MarketScreen          from './main/MarketScreen';
import AthletesScreen        from './main/AthletesScreen';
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
      <Stack.Screen name="SporcuDashboard" component={SporcuDashboardScreen} />
      <Stack.Screen name="ProfileSettings" component={ProfileSettingsScreen} />
      <Stack.Screen name="ContractView"    component={ContractScreen}        />
      <Stack.Screen name="MediaCenter"     component={MediaCenterScreen}     />
      <Stack.Screen name="Onboarding"        component={OnboardingScreen}      />
      <Stack.Screen name="FederasyonPanel"    component={FederasyonPanelScreen}    />
      <Stack.Screen name="IlTemsilcisiPanel" component={IlTemsilcisiPanelScreen} />
      <Stack.Screen name="KulupPanel"        component={KulupPanelScreen}        />
      <Stack.Screen name="ScoutList"         component={ScoutListScreen}         />
      <Stack.Screen name="PerformansGiris"   component={PerformansGirisScreen}   />
      <Stack.Screen name="AdminPanel"        component={AdminPanelScreen}        />
      <Stack.Screen name="PanelGezgini"      component={PanelGezginiScreen}      />
      <Stack.Screen name="SporcuKart"        component={SporcuKartScreen}        />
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

// ─── Sekme ikonu ───
// Eskiden EMOJİ basılıyordu (🏠 💰 🔥 🔍 🏆 🔴). Emoji her Android sürümünde
// ve her üreticide farklı çiziliyor; boyutu, ağırlığı ve rengi kontrol
// edilemiyor, tema rengine uymuyor. Artık gerçek ikon seti kullanılıyor —
// renk doğrudan sekmenin aktif/pasif rengini alıyor, opaklık hilesi gerekmiyor.
function TabIcon({ ad, focused, color }) {
  return (
    <View style={{ alignItems: 'center', justifyContent: 'center' }}>
      <Ikon ad={ad} boyut={focused ? 24 : 22} renkli={color} />
    </View>
  );
}

// ─── Role göre sade menü (7 Kas 2026) ───
// Eskiden herkes aynı 6 sekmeyi görüyordu (boş "Canlı" dahil). Kullanıcı
// araştırması: sekme azaldıkça kaybolma azalır (Oura 5 → 3). Her rol yalnızca
// KENDİ işine yarayan 3 sekmeyi görür; diğer ekranlara Ana Sayfa'dan gidilir.
// "Canlı" veri gelene kadar menüde yok (boş sekme güven kaybettirir).
export const ROL_SEKMELERI = {
  sporcu:     ['Home', 'Kesfet', 'Market'],
  izleyici:   ['Kesfet', 'Sports', 'Home'],
  kulup:      ['Home', 'Scout', 'Market'],
  federasyon: ['Home', 'Scout', 'Sports'],
  temsilci:   ['Home', 'Scout', 'Market'],
  admin:      ['Home', 'Kesfet', 'Scout'],
};
const SEKME_ETIKETI = { sporcu: 'Ben', izleyici: 'Hesabım', kulup: 'Panel', federasyon: 'Panel', temsilci: 'Sporcularım', admin: 'Yönetim' };

export default function MainScreen({ route }) {
  const role = route?.params?.role || 'sporcu';
  const uid  = route?.params?.uid  || '';
  const insets = useSafeAreaInsets();
  const sekmeler = ROL_SEKMELERI[role] || ROL_SEKMELERI.sporcu;

  return (
    <Tab.Navigator
      initialRouteName={sekmeler[0]}
      // Gizli sekmeler KAYITLI kalır (Ana Sayfa'daki kartlar onlara gider),
      // yalnızca alt menüde düğmeleri görünmez.
      screenOptions={({ route: r }) => ({
        headerShown: false,
        ...(sekmeler.includes(r.name) ? {} : { tabBarButton: () => null, tabBarItemStyle: { display: 'none' } }),
        tabBarStyle: {
          backgroundColor: '#0d1117',
          borderTopColor: '#1e2d4a',
          borderTopWidth: 1,
          paddingBottom: insets.bottom > 0 ? insets.bottom : 8,
          paddingTop: 8,
          height: 56 + (insets.bottom > 0 ? insets.bottom : 8),
        },
        tabBarActiveTintColor: '#7c6fff',
        tabBarInactiveTintColor: '#4a6fa5',
        tabBarLabelStyle: { fontSize: 12, fontWeight: '700' },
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
          options={{
            tabBarLabel: 'Keşfet',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="kesfet" focused={focused} color={color} />,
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
          name="Market"
          component={MarketScreen}
          initialParams={{ role }}
          options={{
            tabBarLabel: 'Piyasa',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="piyasa" focused={focused} color={color} />,
          }}
        />
        <Tab.Screen
          name="Sports"
          options={{
            tabBarLabel: 'Spor Dalları',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="sporDallari" focused={focused} color={color} />,
          }}
        >
          {() => (
            <Stack.Navigator screenOptions={{ headerShown: false }}>
              <Stack.Screen name="SportsList"  component={SportsScreen} />
              <Stack.Screen name="SportDetail" component={SportDetailScreen} />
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
          name="Live"
          component={LiveScreen}
          options={{
            tabBarLabel: 'Canlı',
            tabBarIcon: ({ focused, color }) => <TabIcon ad="canli" focused={focused} color={color} />,
          }}
        />
    </Tab.Navigator>
  );
}
