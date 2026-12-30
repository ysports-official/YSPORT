/**
 * SÖZLEŞME İMZA VE YAZDIRMA (21 Ara 2026) — basit elektronik imza.
 *
 * Akış: metni oku → adını yaz → parmağınla imzala → onay kutusu → İmzala.
 * Kayıt: imzalar/{uid_belge_surum} — değişmez, özeti sunucu kuralında doğrulanır (services/dijitalImza.js).
 *        users/{uid}.imzalar.<anahtar> — ekranların okuduğu kısa kopya; kanıt DEĞİLDİR.
 * Yazdır: site/sozlesme/<anahtar>.html tarayıcıda açılır; ad/tarih/imza adresin
 * # kısmında gider (sunucuya gönderilmez), sayfa "Yazdır / PDF" düğmesi sunar.
 *
 * Güvenli elektronik imza DEĞİLDİR; ekranda da böyle yazar. İmza çizimi için
 * WebView kullanılır (APK'da zaten var — yeni native modül OTA ile gelmez).
 */
import React, { useEffect, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, Linking, Platform, ActivityIndicator } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { doc, getDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { imzaYoluTemizle, imzaliMi, yazdirmaAdresi, tarihMetni } from '../../services/imzaKurallari';
import { imzaBelgesi } from '../../services/imzaBelgeleri';
import { imzaDogrula, imzaKaydi, imzaKimligi } from '../../services/dijitalImza';
import { hukukBak, kisiDurumu } from '../../services/HukukServisi';
import { BELGELER, SOZLESMELER } from '../../data/legalTexts';
import { guncelleniyor } from '../../services/metinDurumu';
import MetinNotu from '../../components/MetinNotu';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

// Parmakla çizim alanı. Koordinatlar 300x120 kutusuna ölçeklenir; her
// parmak kaldırışta tüm yol RN'ye gönderilir.
const PAD = `<!DOCTYPE html><html><head><meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>html,body{margin:0;background:#fff;overflow:hidden;touch-action:none}canvas{width:100vw;height:100vh;display:block}</style></head>
<body><canvas id="c"></canvas><script>
var c=document.getElementById('c'),x=c.getContext('2d'),yol=[],cizer=false;
function boy(){c.width=innerWidth*devicePixelRatio;c.height=innerHeight*devicePixelRatio;x.scale(devicePixelRatio,devicePixelRatio);x.lineWidth=2.5;x.lineCap='round';x.lineJoin='round';}
boy();
function nokta(e){var t=e.touches?e.touches[0]:e;var r=c.getBoundingClientRect();return [t.clientX-r.left,t.clientY-r.top];}
function o(p){return (p[0]*300/innerWidth).toFixed(1)+' '+(p[1]*120/innerHeight).toFixed(1);}
c.addEventListener('touchstart',function(e){e.preventDefault();cizer=true;var p=nokta(e);x.beginPath();x.moveTo(p[0],p[1]);yol.push('M '+o(p));},{passive:false});
c.addEventListener('touchmove',function(e){e.preventDefault();if(!cizer)return;var p=nokta(e);x.lineTo(p[0],p[1]);x.stroke();yol.push('L '+o(p));},{passive:false});
c.addEventListener('touchend',function(){cizer=false;window.ReactNativeWebView.postMessage(yol.join(' '));});
window.temizle=function(){yol=[];x.clearRect(0,0,c.width,c.height);window.ReactNativeWebView.postMessage('');};
</script></body></html>`;

export default function SozlesmeImzaScreen({ route, navigation }) {
  const anahtar = route?.params?.anahtar;
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const belge = imzaBelgesi(anahtar);
  const pad = useRef(null);
  const [kayit, setKayit] = useState(undefined);   // undefined: yükleniyor, null: imzasız
  const [ad, setAd] = useState('');
  const [imza, setImza] = useState('');
  const [onay, setOnay] = useState(false);
  const [mesgul, setMesgul] = useState(false);
  const [denetim, setDenetim] = useState('');
  const metin = (BELGELER[anahtar] || SOZLESMELER[anahtar])?.metin;
  const [cizim, setCizim] = useState(false);   // çizerken sayfa kaymasın

  useEffect(() => {
    if (!uid) { setKayit(null); return; }
    getDoc(doc(db, 'users', uid)).then((s) => {
      const v = s.data() || {};
      setAd(v.fullName || '');
      setKayit(v.imzalar?.[anahtar] || null);
    }).catch(() => setKayit(null));
  }, [uid, anahtar]);

  if (!belge) return <SafeAreaView style={st.kap}><Text style={st.solgun}>Belge bulunamadı.</Text></SafeAreaView>;

  const imzalaninca = imzaliMi(kayit, belge);
  const ms = kayit?.onayZamani?.toMillis?.() || null;

  const imzala = async () => {
    const temiz = imzaYoluTemizle(imza);
    if (ad.trim().length < 3) return Alert.alert('Ad soyad', 'Adını ve soyadını yaz.');
    if (!temiz) return Alert.alert('İmza', 'Lütfen kutuya imzanı çiz.');
    if (!onay) return Alert.alert('Onay', 'Metni okuduğunu ve onayladığını işaretle.');
    setMesgul(true);
    try {
      const [kisi, u] = await Promise.all([kisiDurumu(uid), getDoc(doc(db, 'users', uid))]);
      hukukBak('imza', kisi);
      const k = imzaKaydi({ uid, rol: u.data()?.role || '', belge, metin, ad, imza: temiz, cihaz: `${Platform.OS} ${Platform.Version}`, kucuk: kisi.kucuk });
      // İkisi birlikte yazılır: kanıt kaydı reddedilirse ekranda "imzalandı" görünmez.
      const b = writeBatch(db);
      b.set(doc(db, 'imzalar', imzaKimligi(uid, anahtar, belge.surum)), { ...k, at: serverTimestamp() });
      b.set(doc(db, 'users', uid), { imzalar: { [anahtar]: { ad: k.ad, surum: k.surum, imza: k.imza, baslik: belge.baslik, kod: k.kod, cihaz: k.cihaz, onayZamani: serverTimestamp() } } }, { merge: true });
      await b.commit();
      const s = await getDoc(doc(db, 'users', uid));
      setKayit(s.data()?.imzalar?.[anahtar] || null);
    } catch (e) { Alert.alert(e.name === 'HukukEngeli' ? 'Şimdilik imzalanamaz' : 'Kaydedilemedi', e.code ? 'İmzan kaydedilemedi. İnternetini kontrol edip tekrar dene.' : e.message); }
    setMesgul(false);
  };

  const dogrula = async () => {
    setDenetim('Kontrol ediliyor…');
    try {
      const s = await getDoc(doc(db, 'imzalar', imzaKimligi(uid, anahtar, kayit.surum)));
      const r = s.data()?.kod === kayit.kod ? imzaDogrula(s.data(), metin) : 'bozuk';
      setDenetim({ gecerli: 'İmza geçerli. Metin ve imza, imzaladığın andaki hâliyle aynı.', metinDegisti: 'İmza sağlam, ama belgenin metni sonradan değişmiş.', bozuk: 'İmza doğrulanamadı. Destekten bize yaz.' }[r]);
    } catch { setDenetim('Kontrol edilemedi. İnternetini kontrol edip tekrar dene.'); }
  };
  const yazdir = () => Linking.openURL(imzalaninca
    ? yazdirmaAdresi({ anahtar, ad: kayit.ad, ms, surum: kayit.surum, imza: kayit.imza, kod: kayit.kod })
    : yazdirmaAdresi({ anahtar })).catch(() => Alert.alert('Açılamadı', 'Sayfayı açacak bir tarayıcı bulunamadı.'));

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={{ width: 36 }} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        <Text style={st.baslik} numberOfLines={1}>{belge.baslik}</Text>
      </View>
      <KlavyeKaydir contentContainerStyle={{ padding: 16, paddingBottom: 40 }} scrollEnabled={!cizim}>
        <Text style={st.solgun}>Sürüm {belge.surum}</Text>
        <TouchableOpacity style={st.ikincil} onPress={() => navigation.navigate('ContractView', { contractType: anahtar })}>
          <Text style={st.ikincilYazi}>Metni oku</Text>
        </TouchableOpacity>

        <MetinNotu belge={belge} />
        {kayit === undefined ? <ActivityIndicator color={renk.vurgu} style={{ marginTop: 30 }} /> : imzalaninca ? (
          <View style={st.kutu}>
            <Text style={st.tamam}>İmzalandı</Text>
            <Text style={st.alt}>{kayit.ad}{ms ? ` · ${tarihMetni(ms)}` : ''}</Text>
            <Text style={st.alt} selectable>Doğrulama kodu: {kayit.kod}</Text>
            <TouchableOpacity style={st.ikincil} onPress={dogrula}><Text style={st.ikincilYazi}>İmzayı kontrol et</Text></TouchableOpacity>
            {!!denetim && <Text style={st.alt}>{denetim}</Text>}
          </View>
        ) : guncelleniyor(belge) ? null : (
          <>
            {kayit && <Text style={st.uyari}>{kayit.surum === belge.surum ? 'İmza sistemi yenilendi. Doğrulama kodlu yeni imza için bir kez daha imzala.' : `Metin, imzaladığın sürümden (${kayit.surum}) sonra değişti. Yeni sürümü imzalaman gerekiyor.`}</Text>}
            <Text style={st.etiket}>Ad Soyad</Text>
            <TextInput style={st.inp} value={ad} onChangeText={setAd} placeholder="Adın ve soyadın" placeholderTextColor={renk.metinSolgun} />
            <View style={st.satir}>
              <Text style={st.etiket}>İmza</Text>
              <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => pad.current?.injectJavaScript('temizle();true;')}><Text style={st.link}>Temizle</Text></TouchableOpacity>
            </View>
            <View style={st.pad} onTouchStart={() => setCizim(true)} onTouchEnd={() => setCizim(false)} onTouchCancel={() => setCizim(false)}>
              <WebView ref={pad} source={{ html: PAD }} originWhitelist={['*']} scrollEnabled={false}
                onMessage={(e) => setImza(e.nativeEvent.data)} style={{ backgroundColor: renk.metin }} />
            </View>
            <TouchableOpacity style={st.onaySatir} accessibilityRole="checkbox" accessibilityState={{ checked: onay }} onPress={() => setOnay(!onay)}>
              <View style={[st.kare, onay && st.kareDolu]} />
              <Text style={[st.alt, { flex: 1 }]}>Metni okudum, anladım ve onaylıyorum.</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[st.btn, mesgul && { opacity: 0.5 }]} disabled={mesgul} onPress={imzala}>
              <Text style={st.btnYazi}>{mesgul ? 'Kaydediliyor…' : 'İmzala'}</Text>
            </TouchableOpacity>
          </>
        )}

        <TouchableOpacity style={[st.btn, st.btnIkincil]} onPress={yazdir}>
          <Text style={st.btnYazi}>{imzalaninca ? 'İmzalı çıktı al (Yazdır / PDF)' : 'Boş çıktı al (Yazdır / PDF)'}</Text>
        </TouchableOpacity>
        <Text style={[st.solgun, { marginTop: 12 }]}>
          Sayfa tarayıcıda açılır; "Yazdır / PDF" ile yazıcıya gönderebilir veya PDF kaydedebilirsin.
          Bu basit elektronik imzadır, güvenli elektronik imza (e-imza) değildir. Onay zamanı sunucu saatiyle kaydedilir; imza sonradan değiştirilemez.
        </Text>
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  baslik: { flex: 1, color: renk.metin, fontSize: 18, fontWeight: '800' },
  solgun: { color: renk.metinSolgun, fontSize: 13 },
  alt: { color: renk.metinIkinci, fontSize: 14 },
  uyari: { color: renk.uyari, fontSize: 13, marginTop: 12 },
  etiket: { color: renk.metin, fontWeight: '700', marginTop: 16, marginBottom: 6 },
  inp: { backgroundColor: renk.yuzey, color: renk.metin, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10 },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end' },
  link: { color: renk.metinIkinci, fontWeight: '700' },
  pad: { height: 150, borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: renk.cizgi },
  onaySatir: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  kare: { width: 22, height: 22, borderRadius: 4, borderWidth: 2, borderColor: renk.metinIkinci },
  kareDolu: { backgroundColor: renk.basari, borderColor: renk.basari },
  kutu: { backgroundColor: renk.basariSis, borderRadius: 12, padding: 14, marginTop: 16 },
  tamam: { color: renk.basari, fontWeight: '800', fontSize: 16 },
  btn: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 16 },
  btnIkincil: { backgroundColor: renk.yuzey2 },
  btnYazi: { color: renk.metin, fontWeight: '800', fontSize: 15 },
  ikincil: { alignSelf: 'flex-start', marginTop: 8, paddingVertical: 6 },
  ikincilYazi: { color: renk.metinIkinci, fontWeight: '700', textDecorationLine: 'underline' },
});
