/**
 * AI ANALİZ — dal seç → hareketi seç → kamerayla ya da videodan ölç → sonucu gör, kaydet.
 *
 * Poz tahmini WebView'da çalışır (src/ai/sayfa.js); dal listesi, sonuç ve kayıt native.
 * Ölçüm açık rızaya bağlıdır (RIZALAR.ai_olcum): rıza yoksa kamera hiç açılmaz.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, ActivityIndicator, BackHandler } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { auth } from '../../services/FirebaseConfig';
import { kisiDurumu } from '../../services/HukukServisi';
import { hukukKontrol } from '../../services/hukukKapisi';
import { aiSeansiKaydet, aiKayitlari } from '../../services/AiSeansService';
import { farkYaz, kiyasla, aiSerileri, oncekiler } from '../../services/aiSeansKurallari';
import { gelisimYonu, GELISIM_NOTU } from '../../services/gelisimYonu';
import { sporcununDali } from '../../services/sporcuDali';
import DalListesi from '../../components/DalListesi';
import { dalHareketleri } from '../../data/aiHareketler';
import { CizgiGrafik } from '../../components/Grafik';
import { sayfaHtml } from '../../ai/sayfa';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const yaz = (n) => String(n).replace('.', ',');

export default function AIScreen({ route, navigation }) {
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const [riza, setRiza] = useState(null);       // null: okunuyor
  const [dal, setDal] = useState(route?.params?.sporAdi || null);
  const [dalSec, setDalSec] = useState(false);
  const [hareket, setHareket] = useState(null);
  const [sonuc, setSonuc] = useState(null);
  const [kayitlar, setKayitlar] = useState([]); // önceki AI ölçümleri
  const [gelisim, setGelisim] = useState(null); // açık olan gelişim sayfası: hareket anahtarı
  const [metrik, setMetrik] = useState(null);
  const [kayit, setKayit] = useState(null);     // null | 'yaziliyor' | 'tamam' | hata metni

  // Ayarlar'dan rıza verip dönünce ekran kendini yenilesin.
  useEffect(() => {
    // Rızanın yanında velinin yapay zekâ izni de aranır. Okunamazsa ölçüm açılmaz.
    const oku = () => kisiDurumu(uid).then((k) => setRiza(hukukKontrol('olcum', k)), () => setRiza({ sonuc: 'eksik', kodlar: [], mesaj: 'İzinlerin okunamadı. İnternetini kontrol edip yeniden dene.' }));
    oku();
    return navigation.addListener('focus', oku);
  }, [uid, navigation]);

  useEffect(() => {
    if (dal || !uid) return;
    sporcununDali(uid).then((d) => (d ? setDal(d) : setDalSec(true)));
  }, [uid, dal]);

  useEffect(() => { aiKayitlari(uid).then(setKayitlar).catch((x) => console.warn('AI geçmişi:', x.message)); }, [uid]);
  const ilerleme = useMemo(() => aiSerileri(kayitlar), [kayitlar]);

  // Telefonun geri tuşu bir adım geri gider; ekrandan ancak listedeyken çıkılır.
  const geri = () => {
    if (sonuc) { setSonuc(null); setKayit(null); return true; }
    if (hareket) { setHareket(null); return true; }
    if (gelisim) { setGelisim(null); return true; }
    if (dalSec && dal) { setDalSec(false); return true; }
    return false;
  };
  useEffect(() => {
    const d = BackHandler.addEventListener('hardwareBackPress', () => navigation.isFocused() && geri());
    return () => d.remove();
  });

  const html = useMemo(() => (hareket ? sayfaHtml(hareket, renk) : ''), [hareket]);
  const yon = useMemo(() => gelisimYonu(ilerleme), [ilerleme]);
  const { ozel, kondisyon, not, hiz, hizNot } = useMemo(() => dalHareketleri(dal), [dal]);

  const mesaj = async (e) => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch (_) { return; }
    if (m.tur === 'uyari' || m.tur === 'hata') console.warn('AI sayfası:', m.mesaj);
    if (m.tur !== 'sonuc') return;
    setKayit(null);
    setSonuc({ ...m.veri, hareket: hareket.key, sporAdi: dal });
  };
  const kaydet = async () => {
    setKayit('yaziliyor');
    try {
      const veri = await aiSeansiKaydet(uid, sonuc);
      setKayitlar((k) => [...k, { ...veri, createdAt: Date.now() }]); setKayit('tamam');
    } catch (e) { setKayit(e.message); }
  };

  const Ust = ({ baslik }) => (
    <View style={st.ust}>
      <TouchableOpacity onPress={() => geri() || navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
      <Text style={st.baslik} numberOfLines={1}>{baslik}</Text>
    </View>
  );

  if (riza === null) return <SafeAreaView style={st.kap}><ActivityIndicator color={renk.vurgu} style={{ marginTop: 80 }} /></SafeAreaView>;

  if (riza.sonuc !== 'uygun') {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: 'AI ile ölç' })}
        <View style={st.orta}>
          <Ikon ad="ai" boyut={44} renkli={renk.metin} />
          <Text style={st.buyuk}>{riza.kodlar.includes('RIZA_OLCUM') && riza.kodlar.length === 1 ? 'Önce iznin gerekiyor' : 'Ölçüm şimdilik kapalı'}</Text>
          {!(riza.kodlar.length === 1 && riza.kodlar[0] === 'RIZA_OLCUM') && <Text style={st.acik}>{riza.mesaj}</Text>}
          {(riza.kodlar.includes('RIZA_OLCUM') || !riza.kodlar.length) && <><Text style={st.acik}>Kamera hareketini ölçmek için "Yapay zekâ ile performans ölçümü" iznini aç. Görüntün telefonundan çıkmaz; yalnız sayılar kaydedilir. İzni istediğin an kapatabilirsin.</Text>
          <TouchableOpacity style={st.dugme} onPress={() => navigation.navigate('ProfileSettings', { uid, role: 'sporcu', bolum: 'izinler' })}><Text style={st.dugmeYazi}>İzinlere git</Text></TouchableOpacity></>}
        </View>
      </SafeAreaView>
    );
  }

  if (sonuc) {
    // Kaydettikten sonra liste bu ölçümü de içerir; kıyas yine bir öncekiyle yapılır.
    const eski = oncekiler(kayitlar.filter((k) => k.hareket === hareket.key))[kayit === 'tamam' ? 1 : 0];
    const son = kiyasla(eski, sonuc.kalite.kareHizi);
    const [ilk, ...diger] = sonuc.metrikler;
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: hareket.ad })}
        <ScrollView contentContainerStyle={st.ic}>
          <Text style={st.kucuk}>{yaz(sonuc.kalite.sure)} sn · {sonuc.kalite.kareHizi} kare/sn · görünürlük %{sonuc.kalite.gorunurluk}</Text>
          {!sonuc.gecerli ? (
            <View style={st.orta}><Ikon ad="uyari" boyut={40} renkli={renk.uyari} /><Text style={st.buyuk}>Ölçülemedi</Text><Text style={st.acik}>{sonuc.neden}</Text></View>
          ) : (
            <>
              <Text style={st.dev}>{yaz(ilk.deger)}<Text style={st.birim}>  {ilk.birim === 'adet' ? ilk.ad.toLocaleLowerCase('tr') : ilk.birim}</Text></Text>
              {farkYaz(ilk.deger, son[ilk.k]) && <Text style={st.acikSol}>{farkYaz(ilk.deger, son[ilk.k])}</Text>}
              {(sonuc.uyari || []).map((u) => <Text key={u} style={st.uyari}>{u}</Text>)}
              <View style={{ marginTop: 14 }}>
                {diger.map((m) => (
                  <View key={m.k} style={st.metrik}>
                    <View style={{ flex: 1 }}>
                      <Text style={st.metrikAd}>{m.ad}</Text>
                      {farkYaz(m.deger, son[m.k]) && <Text style={st.kucuk}>{farkYaz(m.deger, son[m.k])}</Text>}
                    </View>
                    <Text style={st.metrikDeger}>{yaz(m.deger)}<Text style={st.kucuk}> {m.birim}</Text></Text>
                  </View>
                ))}
              </View>
              {sonuc.oneriler.length > 0 && <Text style={st.bolum}>Sonraki çalışman için</Text>}
              {sonuc.oneriler.map((o) => <Text key={o} style={st.oneri}>{o}</Text>)}
              <Text style={st.dipnot}>
                Ölçüm yaklaşıktır ve yalnız kendi geçmişinle karşılaştırılır; aynı yerden, aynı açıdan çek. {hareket.futbol === 'sprint' ? 'Hız, hunilerin arasındaki mesafeden hesaplanır; huniler yanlış yerdeyse hız da yanlış çıkar.' : 'Hız endeksi km/sa değildir.'} {not || ''}
              </Text>
            </>
          )}
        </ScrollView>
        <View style={st.altCubuk}>
          <TouchableOpacity style={[st.dugme, st.ikincil]} onPress={() => { setSonuc(null); setKayit(null); }}><Text style={st.dugmeYazi}>Yeniden ölç</Text></TouchableOpacity>
          {sonuc.gecerli && (
            <TouchableOpacity style={[st.dugme, { flex: 1 }, kayit === 'tamam' && st.ikincil]} disabled={kayit === 'yaziliyor' || kayit === 'tamam'} onPress={kaydet}>
              <Text style={st.dugmeYazi}>{kayit === 'tamam' ? 'Kaydedildi' : kayit === 'yaziliyor' ? 'Kaydediliyor…' : 'Kaydet'}</Text>
            </TouchableOpacity>
          )}
        </View>
        {kayit && !['tamam', 'yaziliyor'].includes(kayit) && <Text style={st.hata}>Kaydedilemedi: {kayit}</Text>}
      </SafeAreaView>
    );
  }

  if (hareket) {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: hareket.ad })}
        {/* baseUrl https: tarayıcı kamerayı yalnız güvenli kaynakta açar. */}
        <WebView source={{ html, baseUrl: 'https://localhost/' }} originWhitelist={['*']} style={{ flex: 1, backgroundColor: renk.zemin }}
          javaScriptEnabled domStorageEnabled mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback
          mediaCapturePermissionGrantType="grant" onMessage={mesaj} />
      </SafeAreaView>
    );
  }

  if (gelisim === 'yon') {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: 'Gelişim yönün' })}
        <ScrollView contentContainerStyle={st.ic}>
          <Text style={st.buyuk}>{yon.baslik}</Text>
          <Text style={[st.acikSol, { marginTop: 6, lineHeight: 20 }]}>{yon.metin}</Text>
          <View style={{ marginTop: 14 }}>
            {yon.satirlar.map((x) => (
              <View key={x.hareket + x.boyut} style={st.metrik}>
                <View style={{ flex: 1 }}>
                  <Text style={st.metrikAd}>{x.boyut} · {x.ad}</Text>
                  <Text style={st.kucuk}>{x.olcu} · {x.adet} ölçüm, {x.gun} gün</Text>
                </View>
                <Text style={[st.kartAd, x.durum === 'yukseliyor' && { color: renk.basari }, x.durum === 'yetersiz' && { color: renk.metinSolgun }]}>{{ yukseliyor: `Yükseliyor %${Math.abs(x.degisim)}`, geriledi: `Geriledi %${Math.abs(x.degisim)}`, ayni: 'Aynı', yetersiz: 'Az veri' }[x.durum]}</Text>
              </View>
            ))}
          </View>
          <Text style={st.dipnot}>{GELISIM_NOTU}</Text>
          <Text style={st.dipnot}>Sponsor bu sayfayı ve ölçümlerini görmez. Ölçümlerini yalnız sen ve bağlı olduğun yetkililer (kulüp, federasyon, il temsilcisi) okuyabilir.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  const acik = gelisim && ilerleme.find((x) => x.hareket === gelisim);
  if (acik) {
    const seri = acik.seriler.find((s) => s.id === metrik) || acik.seriler[0];
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: acik.ad })}
        <ScrollView contentContainerStyle={st.ic}>
          <View style={st.haplar}>
            {acik.seriler.map((s) => (
              <TouchableOpacity key={s.id} style={[st.hap, s === seri && st.hapSecili]} onPress={() => setMetrik(s.id)}>
                <Text style={[st.hapYazi, s === seri && { color: renk.zemin }]}>{s.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={st.grafik}><CizgiGrafik key={seri.id} seri={seri} /></View>
          <Text style={st.dipnot}>{acik.adet} ölçüm. Yalnız kendi geçmişin; aynı yerden, aynı açıdan çektiklerin karşılaştırılabilir.</Text>
        </ScrollView>
      </SafeAreaView>
    );
  }

  if (dalSec) {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {Ust({ baslik: 'Branşını seç' })}
        <DalListesi secili={dal} onSec={(d) => { setDal(d); setDalSec(false); }} />
      </SafeAreaView>
    );
  }

  const kart = (h) => (
    <TouchableOpacity key={h.key} style={st.kart} onPress={() => setHareket(h)}>
      <View style={{ flex: 1 }}><Text style={st.kartAd}>{h.ad}</Text><Text style={st.kucuk}>{h.sinir ? `${h.cekim} ${h.sinir}` : h.cekim}</Text></View>
      <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
    </TouchableOpacity>
  );
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      {Ust({ baslik: 'AI ile ölç' })}
      <ScrollView contentContainerStyle={st.ic}>
        <TouchableOpacity style={st.dalDugme} onPress={() => setDalSec(true)} accessibilityLabel="Branşı değiştir">
          <Text style={st.buyuk}>{dal || 'Branşını seç'}</Text><Text style={st.link}>Değiştir</Text>
        </TouchableOpacity>
        {ilerleme.length > 0 && <Text style={st.bolum}>Gelişimin</Text>}
        {ilerleme.length > 0 && (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
            {ilerleme.map((x) => {
              const s = x.seriler[0], n = s.noktalar[s.noktalar.length - 1];
              return (
                <TouchableOpacity key={x.hareket} style={st.mini} onPress={() => { setMetrik(null); setGelisim(x.hareket); }}>
                  <Text style={st.miniAd} numberOfLines={1}>{x.ad}</Text>
                  <Text style={st.miniDeger}>{yaz(n.deger)}<Text style={st.kucuk}> {s.birim}</Text></Text>
                  <Text style={st.kucuk}>{x.adet} ölçüm</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        )}
        {ilerleme.length > 0 && (
          <TouchableOpacity style={[st.kart, { marginTop: 16, marginBottom: 0 }]} onPress={() => setGelisim('yon')}>
            <View style={{ flex: 1 }}><Text style={st.kucuk}>Gelecek vaat ediyor muyum?</Text><Text style={st.kartAd}>{yon.baslik}</Text><Text style={st.kucuk}>{yon.metin}</Text></View>
            <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
          </TouchableOpacity>
        )}
        <TouchableOpacity style={[st.kart, { marginTop: 16, marginBottom: 0 }]} onPress={() => navigation.navigate('MacAnalizi', { uid, sporAdi: dal })}>
          <View style={{ flex: 1 }}><Text style={st.kartAd}>Maç analizi</Text><Text style={st.kucuk}>Maçını izlerken şut, pas, atak gibi olayları say.</Text></View>
          <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
        </TouchableOpacity>
        {ozel.length > 0 && <Text style={st.bolum}>Branşına özel</Text>}
        {ozel.map(kart)}
        {not && <Text style={st.dipnot}>{not}</Text>}
        {(hiz.length > 0 || hizNot) && <Text style={st.bolum}>Hız</Text>}
        {hiz.map(kart)}
        {hizNot && <Text style={st.dipnot}>{hizNot}</Text>}
        <Text style={st.bolum}>Kondisyon testleri</Text>
        {kondisyon.map(kart)}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '800', flex: 1 },
  ic: { padding: 16, paddingBottom: 40 },
  orta: { alignItems: 'center', padding: 28, gap: 12 },
  buyuk: { color: renk.metin, fontSize: 22, fontWeight: '800' },
  acik: { color: renk.metinIkinci, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  acikSol: { color: renk.metinIkinci, fontSize: 14 },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 22, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  altCubuk: { flexDirection: 'row', gap: 10, padding: 16 },
  dev: { color: renk.metin, fontSize: 60, fontWeight: '900' },
  birim: { fontSize: 18, fontWeight: '600', color: renk.metinIkinci },
  uyari: { color: renk.uyari, fontSize: 14, marginTop: 6 },
  metrik: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  metrikAd: { color: renk.metin, fontSize: 15 },
  metrikDeger: { color: renk.metin, fontSize: 18, fontWeight: '800' },
  kucuk: { color: renk.metinSolgun, fontSize: 13, lineHeight: 18, fontWeight: '400' },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 20, marginBottom: 10 },
  oneri: { color: renk.metin, fontSize: 15, lineHeight: 21, backgroundColor: renk.yuzey, borderRadius: 12, padding: 14, marginBottom: 8 },
  dipnot: { color: renk.metinSolgun, fontSize: 13, lineHeight: 19, marginTop: 12 },
  hata: { color: renk.hata, fontSize: 14, textAlign: 'center', paddingBottom: 14 },
  dalDugme: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' },
  link: { color: renk.vurgu, fontWeight: '700', fontSize: 15 },
  kart: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: renk.yuzey, borderRadius: 14, padding: 16, marginBottom: 10 },
  mini: { width: 150, backgroundColor: renk.yuzey, borderRadius: 14, padding: 14 },
  miniAd: { color: renk.metinIkinci, fontSize: 13, fontWeight: '600' },
  miniDeger: { color: renk.metin, fontSize: 24, fontWeight: '800', marginVertical: 2 },
  haplar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  hap: { backgroundColor: renk.yuzey2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  hapSecili: { backgroundColor: renk.metin },
  hapYazi: { color: renk.metin, fontSize: 13, fontWeight: '700' },
  grafik: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 16 },
  kartAd: { color: renk.metin, fontSize: 16, fontWeight: '700', marginBottom: 3 },
});
