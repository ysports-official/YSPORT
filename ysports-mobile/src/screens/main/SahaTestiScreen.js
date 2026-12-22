/**
 * SAHA TESTİ — sprint, çeviklik, sıçrama: videoda kare işaretle; atış, erişim, kuvvet: ölçtüğünü yaz; tepki: ekrana dokun.
 * Norm ve puan yok; sporcu yalnız kendi geçmişiyle kıyaslanır. SGD'ye girmez.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, BackHandler, KeyboardAvoidingView, Pressable, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { auth } from '../../services/FirebaseConfig';
import { testKaydet, testKayitlari } from '../../services/SahaTestService';
import { GRUPLAR, TESTLER, VIDEOLU } from '../../data/sahaTestleri';
import { elleHesap, enIyisi, farkAnlam, kayitYap, siradaki, tepkiHesap, testSerisi, testSirala, videoHesap } from '../../services/sahaTestKurallari';
import { kronoSayfaHtml } from '../../ai/kronoSayfa';
import { CizgiGrafik } from '../../components/Grafik';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const yaz = (n) => String(n).replace('.', ',');
const birimli = (d, b) => `${yaz(d)}${b ? ` ${b}` : ''}`;
const YONTEM = { elle: 'elle', tepki: 'ekran' };

/** Beş geçerli denemeye kadar: bekle (kırmızı) → yeşil → dokun. */
function TepkiTesti({ onBitti }) {
  const [hal, setHal] = useState('hazir');   // hazir | bekle | yesil | erken | sonuc
  const [sureler, setSureler] = useState([]);
  const zaman = useRef(null), t0 = useRef(0);
  useEffect(() => () => clearTimeout(zaman.current), []);
  // Süre, yeşilin çizildiği kareden başlar; React'in güncelleme gecikmesi ölçüme girmez.
  useEffect(() => { if (hal === 'yesil') { const k = requestAnimationFrame(() => { t0.current = performance.now(); }); return () => cancelAnimationFrame(k); } return undefined; }, [hal]);
  const dokun = () => {
    if (hal === 'bekle') { clearTimeout(zaman.current); setHal('erken'); return; }
    if (hal === 'yesil') {
      if (!t0.current) return;
      const l = [...sureler, performance.now() - t0.current].filter((x) => x >= 100 && x <= 2000);
      setSureler(l);
      if (l.length >= 5) onBitti(l); else setHal('sonuc');
      return;
    }
    t0.current = 0; setHal('bekle');
    zaman.current = setTimeout(() => setHal('yesil'), 1500 + Math.random() * 2500);
  };
  const son = sureler[sureler.length - 1];
  const metin = { hazir: 'Başlamak için dokun', bekle: 'Yeşili bekle…', yesil: 'DOKUN', erken: 'Erken dokundun.\nYeniden için dokun', sonuc: `${son ? `${Math.round(son)} ms\n` : ''}Sıradaki için dokun` }[hal];
  return (
    <Pressable style={[st.tepki, { backgroundColor: hal === 'yesil' ? renk.basari : hal === 'bekle' ? renk.hataSis : renk.yuzey }]} onPressIn={dokun} accessibilityLabel={metin}>
      <Text style={[st.tepkiYazi, hal === 'yesil' && { color: renk.zemin }]}>{metin}</Text>
      <Text style={[st.kucuk, hal === 'yesil' && { color: renk.zemin }]}>{sureler.length}/5</Text>
    </Pressable>
  );
}

export default function SahaTestiScreen({ navigation }) {
  const uid = auth.currentUser?.uid || '';
  const [test, setTest] = useState(null);
  const [taraf, setTaraf] = useState('sag');
  const [olcuyor, setOlcuyor] = useState(false);
  const [yazi, setYazi] = useState('');
  const [sonuc, setSonuc] = useState(null);
  const [kayit, setKayit] = useState(null);   // null | 'yaziliyor' | 'tamam' | hata metni
  const [kayitlar, setKayitlar] = useState([]);
  const [ara, setAra] = useState('');
  const adet = useRef(0);
  const t = test && TESTLER[test];

  useEffect(() => { testKayitlari(uid).then(setKayitlar).catch((e) => console.warn('Saha testleri:', e.message)); }, [uid]);

  const sifirla = () => { adet.current = 0; setOlcuyor(false); setSonuc(null); setKayit(null); setYazi(''); };
  const geri = () => {
    if (sonuc) { if (kayit === 'tamam' || !VIDEOLU.includes(t.tur)) sifirla(); else { setSonuc(null); setKayit(null); } return true; }
    if (olcuyor) {
      if (adet.current) Alert.alert('İşaretler silinsin mi?', 'Bu ölçüm kaydedilmedi.', [{ text: 'Devam et', style: 'cancel' }, { text: 'Sil ve çık', style: 'destructive', onPress: sifirla }]);
      else sifirla();
      return true;
    }
    if (test) { setTest(null); sifirla(); return true; }
    return false;
  };
  useEffect(() => {
    const d = BackHandler.addEventListener('hardwareBackPress', () => navigation.isFocused() && geri());
    return () => d.remove();
  });

  const html = useMemo(() => {
    if (!test || !VIDEOLU.includes(TESTLER[test].tur)) return '';
    const l = []; for (let i = 0, a; (a = siradaki(test, i)); i++) l.push(a);
    return kronoSayfaHtml(l, renk);
  }, [test]);
  const gecmis = useMemo(() => (test ? testSirala(kayitlar, test, TESTLER[test].taraf && taraf) : []), [kayitlar, test, taraf]);
  const diger = t?.taraf ? testSirala(kayitlar, test, taraf === 'sag' ? 'sol' : 'sag')[0] : null;

  const goster = (r) => { if (r.hata) Alert.alert('Hesaplanamadı', r.hata); else { setKayit(null); setSonuc(r); } };
  const mesaj = (e) => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch (_) { return; }
    if (m.tur === 'adet') adet.current = m.n;
    if (m.tur === 'sonuc') goster(videoHesap(test, m.veri || {}));
  };
  const kaydet = async () => {
    const k = kayitYap(test, sonuc, taraf);
    if (!k) return;
    setKayit('yaziliyor');
    try { const y = await testKaydet(uid, k); setKayitlar((l) => [...l, y]); setKayit('tamam'); } catch (e) { setKayit(e.message); }
  };

  const ust = (baslik) => (
    <View style={st.ust}>
      <TouchableOpacity onPress={() => geri() || navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
      <Text style={st.baslik} numberOfLines={1}>{baslik}</Text>
    </View>
  );
  const dugme = (metin, onPress, ek = {}) => <TouchableOpacity style={[st.dugme, ek.stil]} disabled={ek.kapali} onPress={onPress}><Text style={st.dugmeYazi}>{metin}</Text></TouchableOpacity>;
  const tarafYazi = t?.taraf ? (taraf === 'sag' ? ' · sağ' : ' · sol') : '';

  const sonucGorunumu = () => {
    const onceki = gecmis[kayit === 'tamam' ? 1 : 0], f = farkAnlam(test, sonuc, onceki);
    return (
      <>
        <ScrollView contentContainerStyle={st.ic}>
          <Text style={st.dev}>{birimli(sonuc.deger, sonuc.birim)}</Text>
          {sonuc.belirsizlik > 0 && <Text style={st.acik}>Ölçüm payı ±{birimli(sonuc.belirsizlik, sonuc.birim)} · saniyede {sonuc.fps} kare</Text>}
          {f && <Text style={[st.fark, f.iyi !== null && { color: f.iyi ? renk.basari : renk.uyari }]}>{f.yazi}</Text>}
          {sonuc.ek.map((x) => <View key={x.ad} style={st.satir}><Text style={[st.ad, { flex: 1 }]}>{x.ad}</Text><Text style={st.deger}>{birimli(x.deger, x.birim)}</Text></View>)}
          {diger && <View style={st.satir}><Text style={[st.ad, { flex: 1 }]}>Son {taraf === 'sag' ? 'sol' : 'sağ'} taraf</Text><Text style={st.deger}>{birimli(diger.deger, t.birim)}</Text></View>}
          <Text style={st.dipnot}>Yalnız kendi geçmişinle karşılaştırılır. SGD puanına girmez.</Text>
        </ScrollView>
        {kayit && !['tamam', 'yaziliyor'].includes(kayit) && <Text style={st.hata}>Kaydedilemedi: {kayit}</Text>}
        <View style={st.alt}>
          {kayit === 'tamam' ? dugme('Tamam', sifirla, { stil: { flex: 1 } }) : <>
            {dugme('Geri dön', geri, { stil: st.ikincil })}
            {dugme(kayit === 'yaziliyor' ? 'Kaydediliyor…' : 'Kaydet', kaydet, { stil: { flex: 1 }, kapali: kayit === 'yaziliyor' })}
          </>}
        </View>
      </>
    );
  };

  if (olcuyor || sonuc) {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {ust(t.ad + tarafYazi)}
        {olcuyor && VIDEOLU.includes(t.tur) && (
          <View style={{ flex: 1, display: sonuc ? 'none' : 'flex' }}>
            <WebView source={{ html, baseUrl: 'https://localhost/' }} originWhitelist={['*']} style={{ flex: 1, backgroundColor: renk.zemin }}
              javaScriptEnabled mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback onMessage={mesaj} />
          </View>
        )}
        {olcuyor && t.tur === 'tepki' && !sonuc && <TepkiTesti onBitti={(l) => goster(tepkiHesap(l))} />}
        {sonuc && sonucGorunumu()}
      </SafeAreaView>
    );
  }

  if (test) {
    const enIyi = enIyisi(test, gecmis);
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {ust(t.ad)}
        <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
          <ScrollView contentContainerStyle={st.ic} keyboardShouldPersistTaps="handled">
            <Text style={st.acik}>{t.nasil}</Text>
            {t.taraf && (
              <View style={st.haplar}>
                {[['sag', 'Sağ'], ['sol', 'Sol']].map(([k, ad]) => (
                  <TouchableOpacity key={k} style={[st.hap, taraf === k && st.hapSecili]} onPress={() => setTaraf(k)} accessibilityRole="radio" accessibilityState={{ selected: taraf === k }}>
                    <Text style={[st.hapYazi, taraf === k && { color: renk.zemin }]}>{ad}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {t.tur === 'elle'
              ? (
                <View style={st.giris}>
                  <TextInput style={st.kutu} value={yazi} onChangeText={setYazi} keyboardType="decimal-pad" placeholder={t.birim} placeholderTextColor={renk.metinSolgun} maxLength={7} accessibilityLabel={`Sonuç, ${t.birim}`} />
                  {dugme('Devam', () => goster(elleHesap(test, yazi)))}
                </View>
              )
              : dugme(t.tur === 'tepki' ? 'Başla' : 'Videodan ölç', () => setOlcuyor(true), { stil: { marginTop: 16 } })}
            {gecmis.length > 0 && (
              <>
                <Text style={st.bolum}>En iyin {birimli(enIyi, t.birim)} · {gecmis.length} ölçüm{tarafYazi}</Text>
                <View style={st.grafik}><CizgiGrafik key={test + taraf} seri={testSerisi(test, gecmis)} /></View>
              </>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const q = ara.trim().toLocaleLowerCase('tr');
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      {ust('Saha testi')}
      <ScrollView contentContainerStyle={st.ic} keyboardShouldPersistTaps="handled">
        <TextInput style={st.arama} value={ara} onChangeText={setAra} placeholder="Test ara" placeholderTextColor={renk.metinSolgun} />
        {GRUPLAR.map(([grup, testler]) => {
          const l = Object.entries(testler).filter(([, x]) => !q || x.ad.toLocaleLowerCase('tr').includes(q));
          return l.length > 0 && (
            <View key={grup}>
              <Text style={st.bolum}>{grup}</Text>
              {l.map(([k, x]) => {
                const son = testSirala(kayitlar, k)[0];
                return (
                  <TouchableOpacity key={k} style={st.satir} onPress={() => { setTaraf('sag'); setTest(k); }}>
                    <View style={{ flex: 1 }}><Text style={st.ad}>{x.ad}</Text><Text style={st.kucuk}>{YONTEM[x.tur] || 'video'}</Text></View>
                    {son && <Text style={st.sonDeger}>{birimli(son.deger, x.birim)}</Text>}
                    <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
                  </TouchableOpacity>
                );
              })}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '800', flex: 1 },
  ic: { padding: 16, paddingBottom: 40 },
  acik: { color: renk.metinIkinci, fontSize: 15, lineHeight: 22 },
  arama: { backgroundColor: renk.yuzey2, color: renk.metin, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 11, fontSize: 15 },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 24, marginBottom: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '600' },
  deger: { color: renk.metin, fontSize: 18, fontWeight: '800' },
  sonDeger: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  dev: { color: renk.metin, fontSize: 48, fontWeight: '800' },
  fark: { color: renk.metinIkinci, fontSize: 15, lineHeight: 21, fontWeight: '600', marginTop: 8, marginBottom: 8 },
  kucuk: { color: renk.metinSolgun, fontSize: 13, lineHeight: 18 },
  dipnot: { color: renk.metinSolgun, fontSize: 13, lineHeight: 19, marginTop: 14 },
  hata: { color: renk.hata, fontSize: 14, textAlign: 'center' },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 22, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  alt: { flexDirection: 'row', gap: 10, padding: 16 },
  giris: { flexDirection: 'row', gap: 10, marginTop: 16 },
  kutu: { flex: 1, backgroundColor: renk.yuzey2, color: renk.metin, borderRadius: 12, paddingHorizontal: 16, fontSize: 20, fontWeight: '700' },
  haplar: { flexDirection: 'row', gap: 8, marginTop: 14 },
  hap: { backgroundColor: renk.yuzey2, borderRadius: 999, paddingHorizontal: 22, paddingVertical: 11 },
  hapSecili: { backgroundColor: renk.metin },
  hapYazi: { color: renk.metin, fontSize: 14, fontWeight: '700' },
  grafik: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 16, marginTop: 6 },
  tepki: { flex: 1, margin: 16, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 14 },
  tepkiYazi: { color: renk.metin, fontSize: 30, lineHeight: 40, fontWeight: '800', textAlign: 'center' },
});
