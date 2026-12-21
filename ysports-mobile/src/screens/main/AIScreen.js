import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import { useAssets } from 'expo-asset';
import { aiSeansiKaydet } from '../../services/AiSeansService';

// AI Kamera ekranı WebView olarak kalır — MediaPipe browser ortamı gerektirir
export default function AIScreen({ route, navigation }) {
  const uid  = route?.params?.uid  || '';
  const role = route?.params?.role || 'sporcu';
  const [assets] = useAssets([require('../../../assets/app_bundle.html')]);
  const [fileUri, setFileUri] = useState(null);
  const [error,   setError]   = useState(null);

  React.useEffect(() => {
    if (!assets?.[0]) return;
    const dest   = FileSystem.documentDirectory + 'app_bundle.html';
    const srcUri = assets[0].localUri || assets[0].uri;
    FileSystem.copyAsync({ from: srcUri, to: dest })
      .then(() => setFileUri(dest))
      .catch(() => srcUri ? setFileUri(srcUri) : setError('Dosya yüklenemedi'));
  }, [assets]);

  /**
   * ⚠️ BURADA SESSİZ BİR KİLİTLENME VARDI.
   * Eski kod şöyleydi:
   *     if (typeof pg === 'function') pg('pg50');
   *     else window.addEventListener('ysportsReady', () => pg('pg50'));
   *
   * İki sorun birden:
   *  1. Bu kod `injectedJavaScriptBeforeContentLoaded` ile İÇERİK YÜKLENMEDEN
   *     ÖNCE çalışıyor; `pg` o anda HİÇBİR ZAMAN tanımlı değil. Yani her
   *     seferinde `else` dalına giriliyordu.
   *  2. `ysportsReady` olayı app_bundle.html içinde HİÇ YAYINLANMIYOR
   *     (dosyada 0 kez geçiyor). Dinleyici asla tetiklenmiyordu.
   * Sonuç: AI kamera sayfasına HİÇ geçilmiyor, kullanıcı paketin kendi
   *        açılış ekranında takılı kalıyordu.
   *
   * Çözüm: olay beklemek yerine `pg` hazır olana kadar YOKLA. Ayrıca hata ve
   * zaman aşımı durumunu native tarafa bildir — sessizce takılmak yerine
   * kullanıcıya ne olduğunu söyleyebilelim.
   */
  const injectedJS = `
    (function() {
      window.ysportsNativeUser = { uid: "${uid}", role: "${role}" };

      // Paketteki sahte "X markasi sponsor oldu" seridi gizlenir (gercek marka adlari yaniltici).
      // HTML dosyasi degistirilmiyor: degisince OTA asset hash dogrulamasi telefonda basarisiz oluyor.
      var gizle = document.createElement('style');
      gizle.textContent = '.ticker-band{display:none !important} #pg50 .bnav,.notch,.statusbar{display:none !important} #pg50 .topbar{padding-top:36px !important} #pg50 .topbar + div{padding-right:110px !important}';
      document.addEventListener('DOMContentLoaded', function () {
        document.head.appendChild(gizle);
        // HTML'de fazla bir kapanis etiketi yuzunden #pg50 .screen-wrap DISINDA kaliyor ve
        // gorunur alanin altina ciziliyordu (AI ekrani siyah aciliyordu). Yerine tasiniyor.
        var sayfa = document.getElementById('pg50');
        var kap = document.querySelector('.screen-wrap');
        if (sayfa && kap && sayfa.parentElement !== kap) kap.appendChild(sayfa);
      });

      var bildir = function (tur, mesaj) {
        try { window.ReactNativeWebView.postMessage(JSON.stringify({ tur: tur, mesaj: mesaj })); } catch (e) {}
      };

      // Paket içindeki bir hata sessizce yutulmasın.
      window.addEventListener('error', function (e) {
        bildir('hata', (e && e.message) || 'bilinmeyen betik hatası');
      });

      var gecen = 0;
      var zamanlayici = setInterval(function () {
        gecen += 200;
        if (typeof pg === 'function') {
          clearInterval(zamanlayici);
          try { pg('pg50'); bildir('hazir', 'pg50'); }
          catch (e) { bildir('hata', 'pg50 açılamadı: ' + e.message); }
        } else if (gecen >= 20000) {
          clearInterval(zamanlayici);
          bildir('zamanasimi', 'Sayfa 20 saniyede hazır olmadı');
        }
      }, 200);
    })(); true;
  `;

  if (error) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <Text style={s.err}>{error}</Text>
          <TouchableOpacity style={s.backBtn} onPress={() => navigation.goBack()}>
            <Text style={s.backText}>← Geri Dön</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!fileUri) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}>
          <ActivityIndicator color="#1a4fff" size="large" />
          <Text style={s.loading}>AI Kamera yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={s.container}>
      <TouchableOpacity style={s.close} onPress={() => navigation.goBack()}>
        <Text style={s.closeText}>✕ Kapat</Text>
      </TouchableOpacity>
      <WebView
        source={{ uri: fileUri }}
        injectedJavaScriptBeforeContentLoaded={injectedJS}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        originWhitelist={['*']}
        allowFileAccess={true}
        allowUniversalAccessFromFileURLs={true}
        allowFileAccessFromFileURLs={true}
        mixedContentMode="always"
        mediaPlaybackRequiresUserAction={false}
        style={s.webview}
        onError={(e) => setError('WebView hatası: ' + (e.nativeEvent?.description || 'bilinmiyor'))}
        // Enjekte edilen betik durumu buradan bildiriyor. Sessiz kilitlenme
        // yerine kullanıcı ne olduğunu görsün.
        onMessage={async (e) => {
          let veri;
          try { veri = JSON.parse(e.nativeEvent.data); } catch (_) { return; }

          if (veri.tur === 'hata') setError('AI ekranı yüklenemedi: ' + veri.mesaj);
          else if (veri.tur === 'zamanasimi') {
            setError('AI ekranı açılamadı. İnternet bağlantını kontrol et — '
                   + 'poz tanıma modeli çevrimiçi yükleniyor.');
          } else if (veri.tur === 'olcum') {
            // Kaydı NATIVE taraf yazar: oturum gerçek kullanıcının ve
            // firestore.rules devrede. WebView yalnızca ölçüyor.
            try {
              await aiSeansiKaydet(uid, veri.veri);
              Alert.alert('Kaydedildi',
                'Seansın kaydedildi. Vuruş sayısı ve bağıl hız kendi geçmişinle '
                + 'karşılaştırılır — mutlak hız ya da kuvvet ölçülmez.');
            } catch (err) {
              Alert.alert('Kaydedilemedi', err.message);
            }
          } else if (veri.tur === 'girisIstendi' || veri.tur === 'kayitIstendi') {
            // WebView içindeki eski giriş/kayıt yolları kaldırıldı; kullanıcı
            // oraya dokunursa sessiz kalmasın.
            Alert.alert('Uygulama girişi',
              'Giriş ve kayıt işlemleri uygulama üzerinden yapılır.');
          }
        }}
      />
    </View>
  );
}

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: '#090b11' },
  container: { flex: 1, backgroundColor: '#090b11' },
  webview:   { flex: 1 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loading:   { color: '#4a6fa5', fontSize: 14, marginTop: 16 },
  err:       { color: '#e84545', fontSize: 14, textAlign: 'center', padding: 20 },
  close:     { position: 'absolute', top: 50, right: 16, zIndex: 100, backgroundColor: 'rgba(0,0,0,0.7)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  closeText: { color: '#fff', fontSize: 13, fontWeight: '700' },
  backBtn:   { backgroundColor: '#161d2e', borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  backText:  { color: '#fff', fontWeight: '700' },
});
