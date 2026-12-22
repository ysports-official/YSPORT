import { renk } from '../../theme';
import React, { useState } from 'react';
import { View, StyleSheet, ActivityIndicator, Text, TouchableOpacity, Alert } from 'react-native';
import { WebView } from 'react-native-webview';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as FileSystem from 'expo-file-system/legacy';
import { useAssets } from 'expo-asset';
import { aiSeansiKaydet } from '../../services/AiSeansService';
import { aiCss, AI_METIN_JS } from '../../services/aiGorunum';

// AI Kamera ekranı WebView olarak kalır — MediaPipe browser ortamı gerektirir
export default function AIScreen({ route, navigation }) {
  const uid  = route?.params?.uid  || '';
  const role = route?.params?.role || 'sporcu';
  const [assets] = useAssets([require('../../../assets/app_bundle.html')]);
  const [fileUri, setFileUri] = useState(null);
  const [error,   setError]   = useState(null);

  React.useEffect(() => {
    if (!assets?.[0]) return;
    // Duzeltme betigi HTML'in telefondaki KOPYASINA <head> icine yazilir. Android, WebView'i
    // ikinci kez acinca injectedJavaScript* betiklerini atlayabiliyordu; o zaman eski web
    // sitesinin giris sayfasi (sahte sayilar, sahte sponsor seridi) aciliyordu.
    // Asset dosyasi degismez (OTA hash dogrulamasi icin).
    const dest   = FileSystem.documentDirectory + 'ai_sayfa.html';
    const srcUri = assets[0].localUri || assets[0].uri;
    (async () => {
      const html = await FileSystem.readAsStringAsync(srcUri);
      const i = html.indexOf('<head>');
      if (i < 0) throw new Error('head yok');
      const yeni = html.slice(0, i + 6) + '<script>' + injectedJS + '</script>' + html.slice(i + 6);
      await FileSystem.writeAsStringAsync(dest, yeni);
      setFileUri(dest);
    })().catch((e) => setError('AI ekranı hazırlanamadı: ' + e.message));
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
      // Android bazen "yukleme oncesi" betigi atliyor; ayni betik yuklemeden sonra da verilir, bir kez calisir.
      if (window.__ysAiHazir) return; window.__ysAiHazir = true;
      window.ysportsNativeUser = { uid: "${uid}", role: "${role}" };

      // Paketteki sahte "X markasi sponsor oldu" seridi gizlenir (gercek marka adlari yaniltici).
      // HTML dosyasi degistirilmiyor: degisince OTA asset hash dogrulamasi telefonda basarisiz oluyor.
      var gizle = document.createElement('style');
      gizle.textContent = '.ticker-band{display:none !important} #splash-screen,.screen:not(#pg50){display:none !important} #pg50 .bnav,.notch,.statusbar{display:none !important} #pg50 .topbar{padding-top:36px !important}${aiCss(renk)}';
      // Stil hemen eklenir: DOMContentLoaded'i beklemek eski acilis resminin bir an gorunmesine yol aciyordu.
      (document.head || document.documentElement).appendChild(gizle);
      var domHazir = function () {
        if (gizle.parentNode !== document.head) document.head.appendChild(gizle);
        // Paketin geri tusu eski web sayfasina (pg4) gidiyordu; uygulamanin geri islemine baglanir.
        var geri = document.querySelector('#pg50 .back-btn');
        if (geri) { geri.removeAttribute('onclick'); geri.onclick = function (e) { e.preventDefault(); bildir('geri', 'pg50'); }; }
        // HTML'de fazla bir kapanis etiketi yuzunden #pg50 .screen-wrap DISINDA kaliyor ve
        // gorunur alanin altina ciziliyordu (AI ekrani siyah aciliyordu). Yerine tasiniyor.
        var sayfa = document.getElementById('pg50');
        var kap = document.querySelector('.screen-wrap');
        if (sayfa && kap && sayfa.parentElement !== kap) kap.appendChild(sayfa);
        // Emoji ve teknik metinler temizlenir; paket durum yazisini sonradan da degistiriyor.
        ${AI_METIN_JS}
        if (sayfa) {
          var temizle = function () {
            var g = document.createTreeWalker(sayfa, NodeFilter.SHOW_TEXT), d;
            while ((d = g.nextNode())) { var y = metinTemizle(d.nodeValue); if (y !== d.nodeValue) d.nodeValue = y; }
          };
          temizle();
          new MutationObserver(temizle).observe(sayfa, { childList: true, characterData: true, subtree: true });
        }
      };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', domHazir);
      else domHazir();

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
          try {
            pg('pg50'); bildir('hazir', 'pg50');
            // Paketin geri tusu (pg4) ve diger yollar eski web sayfalarina gidiyordu
            // (farkli resimli ekranlar). pg50 disi her gecis native geri olur.
            var asilPg = pg;
            window.pg = pg = function (id) { if (id === 'pg50') return asilPg(id); bildir('geri', id); };
          }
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
          <ActivityIndicator color={renk.vurgu} size="large" />
          <Text style={s.loading}>AI Kamera yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <View style={s.container}>
      <WebView
        source={{ uri: fileUri }}
        // Betik HTML kopyasina yazili (yukarida). injectedJavaScript* KULLANILMAZ: Android onu
        // sayfa bosken calistirip hata verdiriyor, "calisti" isareti yuzunden asil betik atlaniyordu.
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

          if (veri.tur === 'geri') navigation.goBack();
          else if (veri.tur === 'hata') setError('AI ekranı yüklenemedi: ' + veri.mesaj);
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
  safe:      { flex: 1, backgroundColor: renk.zemin },
  container: { flex: 1, backgroundColor: renk.zemin },
  webview:   { flex: 1 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loading:   { color: renk.metinSolgun, fontSize: 14, marginTop: 16 },
  err:       { color: renk.hata, fontSize: 14, textAlign: 'center', padding: 20 },
  backBtn:   { backgroundColor: renk.yuzey, borderRadius: 12, paddingHorizontal: 20, paddingVertical: 12 },
  backText:  { color: renk.metin, fontWeight: '700' },
});
