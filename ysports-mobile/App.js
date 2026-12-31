import { renk } from './src/theme';
import 'react-native-url-polyfill/auto';
import React, { useState, useEffect, useSyncExternalStore } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import * as Updates from 'expo-updates';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, runTransaction, setDoc, serverTimestamp } from 'firebase/firestore';

import { auth, db } from './src/services/FirebaseConfig';
import { isAccountActive, yasBilgisiVar } from './src/services/AuthService';
import { kayitDinle, kayitSuruyor } from './src/services/girisRolu';

import SplashScreen         from './src/screens/SplashScreen';
import RoleSelectScreen     from './src/screens/RoleSelectScreen';
import LoginScreen          from './src/screens/LoginScreen';
import RegisterScreen       from './src/screens/RegisterScreen';
import MainScreen           from './src/screens/MainScreen';
import ConsentPendingScreen from './src/screens/ConsentPendingScreen';
import OnayKapisiScreen from './src/screens/OnayKapisiScreen';
import { onayIstenen } from './src/services/metinDurumu';
import { onayOzeti } from './src/services/consentRules';
import { onayOzetiYaz } from './src/services/ConsentService';
import { kartiIzle } from './src/services/SponsorKarti';
import ParentConsentScreen  from './src/screens/ParentConsentScreen';
import ProfilTamamlaScreen  from './src/screens/ProfilTamamlaScreen';
import { uyarilariDinle } from './src/services/sonUyarilar';

uyarilariDinle();
const Stack = createStackNavigator();

class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(e) { return { error: e }; }
  componentDidCatch(e, info) { console.warn('[ErrorBoundary]', e.message, info?.componentStack); }
  render() {
    if (this.state.error) {
      return (
        <View style={{ flex: 1, backgroundColor: renk.zemin, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
          <Text style={{ color: renk.hata, fontSize: 16, fontWeight: '700', textAlign: 'center', marginBottom: 12 }}>Uygulama Hatası</Text>
          <Text style={{ color: renk.metinSolgun, fontSize: 12, textAlign: 'center' }}>{this.state.error.message}</Text>
          <TouchableOpacity accessibilityRole="button" onPress={() => Updates.reloadAsync().catch(() => this.setState({ error: null }))}
            style={{ marginTop: 24, minHeight: 48, justifyContent: 'center', paddingHorizontal: 24, borderRadius: 12, backgroundColor: renk.vurgu }}>
            <Text style={{ color: renk.metin, fontWeight: '700' }}>Yeniden başlat</Text>
          </TouchableOpacity>
        </View>
      );
    }
    return this.props.children;
  }
}

function Loading() {
  return (
    <View style={{ flex: 1, backgroundColor: renk.zemin, justifyContent: 'center', alignItems: 'center' }}>
      <ActivityIndicator color={renk.vurgu} size="large" />
    </View>
  );
}

// Doğrudan sunucudan okur. getDocFromServer burada yetmez: açık dinleyicinin elindeki eski cevabı verebiliyor.
async function sunucudanOku(ref) {
  let s;
  try { await runTransaction(db, async (t) => { s = await t.get(ref); throw new Error('okundu'); }); }   // yazma yok, işlem bilerek yarıda kesilir
  catch (e) { if (!s) throw e; }
  return s;
}

function Okunamadi({ yenile }) {
  return (
    <View style={{ flex: 1, backgroundColor: renk.zemin, justifyContent: 'center', alignItems: 'center', padding: 24 }}>
      <Text style={{ color: renk.metin, fontSize: 16, fontWeight: '700', textAlign: 'center' }}>Hesabına ulaşılamadı</Text>
      <Text style={{ color: renk.metinIkinci, fontSize: 14, textAlign: 'center', marginTop: 8 }}>İnternetini kontrol et. Bağlantı gelince sayfan açılır.</Text>
      <TouchableOpacity accessibilityRole="button" onPress={yenile}
        style={{ marginTop: 24, minHeight: 48, justifyContent: 'center', paddingHorizontal: 24, borderRadius: 12, backgroundColor: renk.vurgu }}>
        <Text style={{ color: renk.metin, fontWeight: '700' }}>Yeniden dene</Text>
      </TouchableOpacity>
    </View>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser]             = useState(undefined);   // undefined = henüz bilinmiyor
  const [profile, setProfile]       = useState(undefined);   // undefined = yükleniyor

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, u => {
      setUser(u || null);
      setProfile(u ? undefined : null);   // kayıt okunmadan hiçbir sayfa açılmasın
    });
    return unsub;
  }, []);

  // Kayıt okunamadı (internet yok ya da hata): "hesap yok" sanılıp doğum tarihi sorulmasın.
  const [okunamadi, setOkunamadi] = useState(false);
  const [deneme, setDeneme] = useState(0);
  const kayitta = useSyncExternalStore(kayitDinle, kayitSuruyor);

  // Profili canlı dinle. Veli onayı verildiği anda kapı kendiliğinden açılsın —
  // kullanıcı uygulamayı kapatıp açmak zorunda kalmasın.
  useEffect(() => {
    if (!user) return;
    setProfile(undefined); setOkunamadi(false);
    let sira = 0;   // yeni bir cevap geldiyse eski sorgunun sonucu yok sayılır
    const unsub = onSnapshot(
      doc(db, 'users', user.uid),
      { includeMetadataChanges: true },   // internet gelince "kayıt yok" cevabı sunucudan yeniden gelir
      (snap) => {
        const no = ++sira;
        if (snap.exists()) { setOkunamadi(false); setProfile(snap.data()); return; }
        if (snap.metadata.fromCache) { setOkunamadi(true); return; }
        // Kayıt yeni yazıldığında geç gelen eski "kayıt yok" cevabı düşebiliyor; kişi doğum tarihi ekranında takılıyordu.
        // Bu yüzden sunucuya bir kez daha sorulur.
        sunucudanOku(snap.ref).then(
          (s) => { if (no === sira) { setOkunamadi(false); setProfile(s.exists() ? s.data() : null); } },
          (e) => { console.warn('profile check:', e.message); if (no === sira) setOkunamadi(true); },
        );
      },
      (e) => { console.warn('profile watch:', e.message); setOkunamadi(true); },
    );
    return () => { sira = -1; unsub(); };
  }, [user, deneme]);

  // Veli onayını geri alırsa çocuk uygulamanın içindeyken de kapı kapansın.
  const onayliIstek = profile?.isMinor && profile.consentStatus === 'approved' ? profile.consentToken : null;
  useEffect(() => {
    if (!user || !onayliIstek) return;
    return onSnapshot(doc(db, 'parentalConsents', onayliIstek), (snap) => {
      if (snap.data()?.status !== 'revoked') return;
      setDoc(doc(db, 'users', user.uid), { consentStatus: 'revoked', visibility: 'restricted', updatedAt: serverTimestamp() }, { merge: true })
        .catch((e) => console.warn('consent revoke:', e.message));
    }, (e) => console.warn('consent watch:', e.message));
  }, [user, onayliIstek]);

  // Yönetici sözleşme ve veli onayı eksiklerini bu küçük özetten görür (ad ve e-posta içermez).
  const ozet = user && profile?.role ? JSON.stringify(onayOzeti(profile)) : null;
  useEffect(() => { if (ozet) onayOzetiYaz(user.uid, profile); }, [user, ozet]);

  // Sponsorun gördüğü kart, sporcunun kaydı değiştikçe yenilenir.
  const sporcuMu = profile?.role === 'sporcu';
  useEffect(() => (user && sporcuMu ? kartiIzle(user.uid) : undefined), [user, sporcuMu]);

  if (showSplash) return <SplashScreen onFinish={() => setShowSplash(false)} />;
  if (user === undefined) return <Loading />;
  if (user && !profile && kayitta) return <Loading />;   // hesap şu an yazılıyor; "kayıt yok" sanılmasın
  if (user && profile === undefined) return okunamadi ? <Okunamadi yenile={() => setDeneme(deneme + 1)} /> : <Loading />;

  // 18 yaş altı ve veli onayı yoksa: uygulamaya girilemez.
  // Bu kapı App seviyesindedir — ekran içi navigasyonla atlanamaz.
  // (Önceki sürümde giriş yapan kullanıcı için navigatörde yalnızca "Main" vardı;
  //  kayıt olan bir çocuk doğrudan uygulamaya düşüyordu.)
  // YAŞ KAPISI — veli onayı kapısından ÖNCE gelir.
  // Google ile giren yeni kullanıcının doğum tarihi yoktur (Google yaş vermez).
  // Yaş bilinmeden küçük olup olmadığı da bilinemez, yani veli onayı kapısı hiç
  // çalışmaz. Bu yüzden yaş bilgisi gelene kadar başka hiçbir ekran gösterilmez.
  // profile === null (users kaydı hiç yok) da buraya düşer: bu durumda da hesap
  // hakkında hiçbir şey bilmiyoruz, doğrudan Main'e bırakmak yanlış olur.
  const yasBilgisiEksik = !!user && !yasBilgisiVar(profile);

  const consentBlocked = !!user && !!profile && !yasBilgisiEksik && !isAccountActive(profile);

  // Yasal onay kapısı (KVKK aydınlatma + açık rıza + kullanıcı sözleşmesi).
  // Profildeki `consents` metnin İÇERİK ÖZETİNİ tutar; metin değişince
  // sürüm değişir ve kapı kendiliğinden yeniden açılır.
  // Dört rolde de çalışır; gösterilen sözleşme role göre değişir.
  const rol = profile?.role || 'sporcu';
  const yasalOnayEksik = !!user && !!profile && !yasBilgisiEksik && !consentBlocked &&
    onayIstenen(rol).some(b => profile?.consents?.[b.anahtar]?.surum !== b.surum);

  return (
    <ErrorBoundary>
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <Stack.Navigator screenOptions={{ headerShown: false, animationEnabled: true }}>
            {user ? (
              yasBilgisiEksik ? (
                <Stack.Screen name="ProfilTamamla">
                  {() => (
                    <ProfilTamamlaScreen
                      uid={user.uid}
                      profile={profile}
                      // profile null olabilir; e-posta ve ad için oturumdaki
                      // kullanıcı her zaman elimizde.
                      email={user.email}
                      displayName={user.displayName}
                    />
                  )}
                </Stack.Screen>
              ) : consentBlocked ? (
                <Stack.Screen
                  name="ConsentPending"
                  component={ConsentPendingScreen}
                  initialParams={{ uid: user.uid, profile }}
                />
              ) : yasalOnayEksik ? (
                <Stack.Screen name="OnayKapisi">
                  {() => (
                    <OnayKapisiScreen
                      uid={user.uid}
                      rol={rol}
                      // Onay Firestore'a yazılınca profil dinleyicisi tetiklenir
                      // ve kapı zaten kapanır; bu geri çağrı yalnızca yedek.
                      onTamamlandi={() => {}}
                    />
                  )}
                </Stack.Screen>
              ) : (
                <Stack.Screen name="Main" component={MainScreen} initialParams={{ uid: user.uid, role: profile?.role }} />
              )
            ) : (
              // Anahtar şart: "Main" iki listede de var; anahtarsız, çıkıştan sonra gezinti eski sayfada kalıyordu.
              <Stack.Group navigationKey="oturumsuz">
                <Stack.Screen name="RoleSelect"    component={RoleSelectScreen} />
                <Stack.Screen name="Login"         component={LoginScreen} />
                <Stack.Screen name="Register"      component={RegisterScreen} />
                <Stack.Screen name="ParentConsent" component={ParentConsentScreen} />
                <Stack.Screen name="ConsentPending" component={ConsentPendingScreen} />
                <Stack.Screen name="Main"          component={MainScreen} />
              </Stack.Group>
            )}
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
