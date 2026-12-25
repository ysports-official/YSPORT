/**
 * MAÇ ANALİZİ — kulüp analistlerinin yaptığı iş: videoyu izlerken (ya da canlı) olay say, oranı gör, geçmişinle kıyasla.
 * Kurum (kulüp, il temsilcisi) `onayTur` ile açar: sporcusu için sayar ya da onun sayımını onaylar.
 * Yapay zekâ kullanmaz; saymayı kullanıcı yapar, bu yüzden 76 dalın hepsinde çalışır.
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, BackHandler, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { auth } from '../../services/FirebaseConfig';
import { macKaydet, macKayitlari, macOnayla } from '../../services/MacService';
import { macDogrula, macOzeti, macSerileri, macSirala, onayYazi } from '../../services/macKurallari';
import { farkYaz } from '../../services/aiSeansKurallari';
import { sporcununDali } from '../../services/sporcuDali';
import { dalOlaylari } from '../../data/macAnalizi';
import { macSayfaHtml } from '../../ai/macSayfa';
import { CizgiGrafik } from '../../components/Grafik';
import DalListesi from '../../components/DalListesi';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const yaz = (n) => String(n).replace('.', ',');
const tarih = (t) => (t?.toDate?.() ?? new Date(t || 0)).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' });
const sureYaz = (s) => `${Math.floor(s / 60)} dk ${s % 60} sn`;
const hataYaz = (e) => (e?.code === 'permission-denied' ? 'Yetkin yok. Hesabın onaylı ve sporcu senin kulübünden ya da ilinden olmalı.' : e.message);
const degerYaz = (o) => (o.deger === null ? o.yazi : o.birim === '%' ? `%${o.deger}` : `${yaz(o.deger)} ${o.birim}`);

export default function MacAnaliziScreen({ route, navigation }) {
  const uid = route?.params?.uid || auth.currentUser?.uid || '';
  const [dal, setDal] = useState(route?.params?.sporAdi || null);
  const [dalSec, setDalSec] = useState(false);
  const [sayiyor, setSayiyor] = useState(false);
  const [sonuc, setSonuc] = useState(null);   // macDogrula çıktısı
  const [kayitlar, setKayitlar] = useState([]);
  const [kayit, setKayit] = useState(null);   // null | 'yaziliyor' | 'tamam' | hata metni
  const [olay, setOlay] = useState(null);     // grafikte seçili olay
  const [acik, setAcik] = useState(null);     // geçmişten açılan kayıt
  const adet = useRef(0);
  const { onayTur, sporcuAdi } = route?.params || {};   // yalnız kurum açarsa dolu

  useEffect(() => { macKayitlari(uid).then(setKayitlar).catch((e) => console.warn('Maç geçmişi:', e.message)); }, [uid]);
  useEffect(() => { if (!dal && uid) sporcununDali(uid).then((d) => (d ? setDal(d) : setDalSec(true))); }, [uid, dal]);

  const bitir = () => { adet.current = 0; setSayiyor(false); setSonuc(null); setKayit(null); };
  const geri = () => {
    // Sonuçtan geri: sayfa altta açık durur, saymaya kalınan yerden devam edilir.
    if (sonuc) { if (kayit === 'tamam') bitir(); else setSonuc(null); return true; }
    if (sayiyor) {
      if (adet.current) Alert.alert('Sayım silinsin mi?', `${adet.current} olay kaydedilmedi.`, [{ text: 'Devam et', style: 'cancel' }, { text: 'Sil ve çık', style: 'destructive', onPress: bitir }]);
      else bitir();
      return true;
    }
    if (acik) { setAcik(null); setKayit(null); return true; }
    if (dalSec && dal) { setDalSec(false); return true; }
    return false;
  };
  useEffect(() => {
    const d = BackHandler.addEventListener('hardwareBackPress', () => navigation.isFocused() && geri());
    return () => d.remove();
  });

  const html = useMemo(() => macSayfaHtml(dalOlaylari(dal), renk), [dal]);
  const seriler = useMemo(() => macSerileri(kayitlar, dal), [kayitlar, dal]);
  const gecmis = useMemo(() => macSirala(kayitlar, dal), [kayitlar, dal]);
  const seri = seriler.find((s) => s.id === olay) || seriler[0];

  const mesaj = (e) => {
    let m; try { m = JSON.parse(e.nativeEvent.data); } catch (_) { return; }
    if (m.tur === 'adet') adet.current = m.n;
    if (m.tur === 'sonuc') { const v = macDogrula(m.veri, dal); if (v) { setKayit(null); setSonuc(v); } }
  };
  const kaydet = async () => {
    setKayit('yaziliyor');
    try {
      const v = await macKaydet(uid, { ...sonuc, kaynak: sonuc.cekim }, dal, onayTur);
      setKayitlar((k) => [...k, { ...v, createdAt: Date.now() }]); setKayit('tamam');
    } catch (e) { setKayit(hataYaz(e)); }
  };
  const onayla = async () => {
    setKayit('yaziliyor');
    try {
      await macOnayla(uid, acik.id, onayTur);
      setKayitlar((l) => l.map((k) => (k.id === acik.id ? { ...k, onayTur } : k))); setAcik({ ...acik, onayTur }); setKayit(null);
    } catch (e) { setKayit(hataYaz(e)); }
  };

  const ust = (baslik) => (
    <View style={st.ust}>
      <TouchableOpacity onPress={() => geri() || navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
      <Text style={st.baslik} numberOfLines={1}>{baslik}</Text>
    </View>
  );

  const satirlar = (kaynak, eski) => macOzeti(kaynak).map((o) => {
    const f = farkYaz(o.deger, eski.find((x) => x.k === o.k)?.deger);
    return (
      <View key={o.k} style={st.satir}>
        <View style={{ flex: 1 }}>
          <Text style={st.ad}>{o.ad}</Text>
          <Text style={st.kucuk}>{[o.deger === null ? null : o.yazi, o.az && 'az deneme, oran oynak', f].filter(Boolean).join(' · ')}</Text>
        </View>
        <Text style={st.deger}>{degerYaz(o)}</Text>
      </View>
    );
  });

  if (dalSec) return <SafeAreaView style={st.kap} edges={['top']}>{ust('Branşını seç')}<DalListesi secili={dal} onSec={(d) => { setDal(d); setOlay(null); setDalSec(false); }} /></SafeAreaView>;
  if (!dal) return <SafeAreaView style={st.kap}><ActivityIndicator color={renk.vurgu} style={{ marginTop: 80 }} /></SafeAreaView>;

  if (sayiyor) {
    const eski = sonuc && macOzeti(gecmis[kayit === 'tamam' ? 1 : 0] || { sporAdi: dal, olaylar: [], sure: 1 });
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {ust(sonuc ? 'Sonuç' : dal)}
        <View style={{ flex: 1, display: sonuc ? 'none' : 'flex' }}>
          <WebView source={{ html, baseUrl: 'https://localhost/' }} originWhitelist={['*']} style={{ flex: 1, backgroundColor: renk.zemin }}
            javaScriptEnabled mediaPlaybackRequiresUserAction={false} allowsInlineMediaPlayback onMessage={mesaj} />
        </View>
        {sonuc && (
          <>
            <ScrollView contentContainerStyle={st.ic}>
              <Text style={st.kucuk}>{dal} · {sureYaz(sonuc.sure)} · {sonuc.olaylar.length} olay</Text>
              {satirlar(sonuc, eski)}
              <Text style={st.dipnot}>{onayTur ? 'Kaydedince sporcunun sayfasında onaylı görünür.' : 'Sayıları sen girdin; yalnız kendi geçmişinle karşılaştırılır.'} SGD puanına girmez.</Text>
            </ScrollView>
            {kayit && !['tamam', 'yaziliyor'].includes(kayit) && <Text style={st.hata}>Kaydedilemedi: {kayit}</Text>}
            <View style={st.alt}>
              {kayit === 'tamam'
                ? <TouchableOpacity style={[st.dugme, { flex: 1 }]} onPress={bitir}><Text style={st.dugmeYazi}>Tamam</Text></TouchableOpacity>
                : <>
                  <TouchableOpacity style={[st.dugme, st.ikincil]} onPress={() => setSonuc(null)}><Text style={st.dugmeYazi}>Saymaya dön</Text></TouchableOpacity>
                  <TouchableOpacity style={[st.dugme, { flex: 1 }]} disabled={kayit === 'yaziliyor'} onPress={kaydet}><Text style={st.dugmeYazi}>{kayit === 'yaziliyor' ? 'Kaydediliyor…' : 'Kaydet'}</Text></TouchableOpacity>
                </>}
            </View>
          </>
        )}
      </SafeAreaView>
    );
  }

  if (acik) {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        {ust(tarih(acik.createdAt))}
        <ScrollView contentContainerStyle={st.ic}>
          <Text style={st.kucuk}>{dal} · {sureYaz(acik.sure)} · {acik.olaylar.length} olay · {acik.cekim === 'video' ? 'videodan' : 'canlı'}</Text>
          <Text style={[st.onay, acik.onayTur && { color: renk.basari }]}>{onayYazi(acik)}</Text>
          {satirlar(acik, [])}
          {onayTur && !acik.onayTur && <Text style={st.dipnot}>Maçı izlediysen ve sayılar doğruysa onayla. Onay geri alınamaz; sporcu bu kaydı artık değiştiremez.</Text>}
        </ScrollView>
        {kayit && kayit !== 'yaziliyor' && <Text style={st.hata}>Onaylanamadı: {kayit}</Text>}
        {onayTur && !acik.onayTur && (
          <View style={st.alt}><TouchableOpacity style={[st.dugme, { flex: 1 }]} disabled={kayit === 'yaziliyor'} onPress={onayla}><Text style={st.dugmeYazi}>{kayit === 'yaziliyor' ? 'Onaylanıyor…' : 'Onayla'}</Text></TouchableOpacity></View>
        )}
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      {ust(sporcuAdi || 'Maç analizi')}
      <ScrollView contentContainerStyle={st.ic}>
        <TouchableOpacity style={st.dal} onPress={() => setDalSec(true)} accessibilityLabel="Branşı değiştir">
          <Text style={st.buyuk}>{dal}</Text><Text style={st.link}>Değiştir</Text>
        </TouchableOpacity>
        <Text style={st.acik}>{dalOlaylari(dal).map((o) => o.ad).join(', ')}</Text>
        <TouchableOpacity style={[st.dugme, { marginTop: 16 }]} onPress={() => setSayiyor(true)}><Text style={st.dugmeYazi}>Yeni analiz</Text></TouchableOpacity>
        {seri && (
          <>
            <Text style={st.bolum}>{onayTur ? 'Gelişimi' : 'Gelişimin'} · {gecmis.length} analiz</Text>
            <View style={st.haplar}>
              {seriler.map((s) => (
                <TouchableOpacity key={s.id} style={[st.hap, s === seri && st.hapSecili]} onPress={() => setOlay(s.id)}>
                  <Text style={[st.hapYazi, s === seri && { color: renk.zemin }]}>{s.label}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={st.grafik}><CizgiGrafik key={dal + seri.id} seri={seri} /></View>
          </>
        )}
        {gecmis.length > 0 && <Text style={st.bolum}>Kayıtlar</Text>}
        {gecmis.slice(0, 20).map((k, i) => (
          <TouchableOpacity key={k.id || i} style={st.satir} onPress={() => { setKayit(null); setAcik(k); }}>
            <View style={{ flex: 1 }}>
              <Text style={st.ad}>{tarih(k.createdAt)}</Text>
              <Text style={[st.kucuk, k.onayTur && { color: renk.basari }]}>{onayYazi(k)}</Text>
            </View>
            <Text style={st.kucuk}>{k.olaylar.length} olay</Text>
            <Ikon ad="ileri" boyut={22} renkli={renk.metinSolgun} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '800', flex: 1 },
  ic: { padding: 16, paddingBottom: 40 },
  dal: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: 6 },
  buyuk: { color: renk.metin, fontSize: 22, fontWeight: '800' },
  link: { color: renk.vurgu, fontWeight: '700', fontSize: 15 },
  acik: { color: renk.metinIkinci, fontSize: 15, lineHeight: 22 },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 22, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  alt: { flexDirection: 'row', gap: 10, padding: 16 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '600' },
  deger: { color: renk.metin, fontSize: 22, fontWeight: '800' },
  kucuk: { color: renk.metinSolgun, fontSize: 13, lineHeight: 18 },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 24, marginBottom: 10 },
  dipnot: { color: renk.metinSolgun, fontSize: 13, lineHeight: 19, marginTop: 12 },
  hata: { color: renk.hata, fontSize: 14, textAlign: 'center' },
  onay: { color: renk.metinIkinci, fontSize: 15, fontWeight: '700', marginTop: 4, marginBottom: 6 },
  haplar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  hap: { backgroundColor: renk.yuzey2, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 9 },
  hapSecili: { backgroundColor: renk.metin },
  hapYazi: { color: renk.metin, fontSize: 13, fontWeight: '700' },
  grafik: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 16 },
});
