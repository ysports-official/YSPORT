import { renk } from '../../theme';
import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, RefreshControl, Linking, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collectionGroup, collection, query, where, orderBy, getDocs, limit, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { WebView } from 'react-native-webview';
import { akisHtml } from './akisHtml';
import { Share } from 'react-native';
import { aktiviteBildirimleri } from '../../services/bildirimKurallari';
import { kaydedilenler, kaydetDegistir } from '../../services/sponsorKaydet';
import { kartMesaji } from '../../services/odemeKurallari';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { auth, db } from '../../services/FirebaseConfig';
import Ikon from '../../theme/Ikon';
import SikayetSheet from '../../components/SikayetSheet';
import { engellenenleriOku, engellileriEle } from '../../services/ModerasyonService';

/**
 * KEŞFET — sporcuların kendi videolarını gösterdiği ortak akış.
 *
 * GÖRÜNÜRLÜK: yalnızca visibility=='public' videolar. 18 yaş altı sporcuların
 * videoları 'restricted' yüklendiği için buraya HİÇ DÜŞMEZ (VideoService.js).
 * Bu, Firestore kuralıyla da ayrıca zorlanır — istemciye güvenilmiyor.
 *
 * ponytail: oynatıcı paketi eklemedik (yeni native modül = yeni APK).
 * Dokununca sistem oynatıcısında açılıyor; gerçek dikey akış gerektiğinde
 * expo-video eklenir.
 */

const C = {
  bg: renk.zemin, card: renk.yuzey, bdr: renk.cizgi,
  text: renk.metin, text2: renk.metinIkinci, dim: renk.metinSolgun, accent: renk.vurgu,
};

const fmtDate = ts => {
  const d = ts?.toDate?.();
  return d ? d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'short' }) : '';
};

const fmtDur = sec =>
  sec == null ? '' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

export default function KesfetScreen({ navigation, route }) {
  const role = route?.params?.role;
  // Piyasa sekmesi olan rollerde sporcu sayfasına geçilebilir (SporcuDetay Piyasa stack'inde)
  const profilEtiketi = role === 'sponsor' ? 'Sponsor ol' : ['sporcu', 'kulup', 'temsilci'].includes(role) ? 'Profili gör' : null;
  const [kayitli, setKayitli] = useState([]);
  // Instagram 'Senin için / Takip ettiklerin' gibi. Takip = Kaydet'e dokunulan sporcular (yalnız bu cihazda).
  const [mod, setMod] = useState('sizin');
  const modSec = (m) => { setMod(m); kaydedilenler().then(setKayitli); };
  useEffect(() => { kaydedilenler().then(setKayitli); }, []);
  const [videos,  setVideos]  = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const [yeniler, setYeniler] = useState([]);   // son görülmeden sonra gelen bildirimler
  // Engellenen kullanıcıların videosu akışta GÖRÜNMEMELİ (Play UGC politikası).
  // Süzme cihazda: Firestore "şu uid'ler HARİÇ" diyemez.
  const [engelliler, setEngelliler] = useState([]);
  const [sikayetHedef, setSikayetHedef] = useState(null);

  // "Yeni video paylaşıldı" akışı. Telefon bildirimi için expo-notifications
  // (yeni APK) ve Cloud Functions (Blaze planı) gerekiyor; ikisi de yok.
  // O gelene kadar uygulama içinde şerit olarak gösteriliyor.
  useEffect(() => {
    // YARIŞ DURUMU KORUMASI
    // `unsub` async IIFE içinde atanıyor, temizlik fonksiyonu ise SENKRON
    // çalışıyor. Kullanıcı AsyncStorage okuması bitmeden sekme değiştirirse
    // temizlik `unsub` henüz undefined iken çalışır; dinleyici sonradan kurulur
    // ve BİR DAHA KAPATILMAZ — sekmeye her girişte bir dinleyici daha birikir,
    // hepsi unmount olmuş bileşene setState çağırır.
    let unsub;
    let iptal = false;
    (async () => {
      const sonGorulen = Number(await AsyncStorage.getItem('kesfet_son_gorulen')) || 0;
      if (iptal) return;                  // ekran çoktan kapandı, dinleyici kurma
      unsub = onSnapshot(
        query(collection(db, 'bildirimler'), orderBy('createdAt', 'desc'), limit(50)),
        snap => {
          const list = snap.docs
            .map(d => ({ id: d.id, ...d.data() }));
          setYeniler(aktiviteBildirimleri(list, { uid: auth.currentUser?.uid }).filter(b => b.ms > sonGorulen));
        },
        () => {},
      );
    })();
    return () => { iptal = true; if (unsub) unsub(); };
  }, []);

  const bildirimleriAc = () => {
    setYeniler([]);   // ekran açılınca görülmüş sayılır
    navigation.navigate('BanaOzel', { screen: 'Bildirimler', initial: false, params: { role } });
  };
  const okunduIsaretle = async () => {
    await AsyncStorage.setItem('kesfet_son_gorulen', String(Date.now()));
    setYeniler([]);
    load();
  };

  const load = useCallback(async () => {
    setError(null);
    try {
      // Engel listesi her yüklemede TAZE okunuyor: kullanıcı birini engelledikten
      // sonra yenilediğinde eski listeyle süzülüp engelli yeniden görünmesin.
      const engel = await engellenenleriOku();
      setEngelliler(engel);

      // orderBy YOK — bileşik dizin gerektiriyor. Sıralama cihazda yapılıyor.
      const snap = await getDocs(query(
        collectionGroup(db, 'videolar'),
        where('visibility', '==', 'public'),
        limit(60),
      ));
      const list = engellileriEle(
        snap.docs.map(d => ({ id: d.id, uid: d.ref.parent.parent?.id, ...d.data() })).filter(v => v.reviewStatus !== 'rejected'),
        engel,
        'uid',
      ).sort((a, b) => (b.createdAt?.toDate?.() ?? 0) - (a.createdAt?.toDate?.() ?? 0));
      // Akışta sporcunun adı ve branşı görünsün: kart (sporcular/{uid}) herkese açık alanlar.
      const kimler = {};
      await Promise.all([...new Set(list.map(v => v.uid).filter(Boolean))].map(async (u) => {
        try { const d = (await getDoc(doc(db, 'sporcular', u))).data() || {}; kimler[u] = { ad: d.ad || d.fullName || '', dal: d.sporDali || '' }; } catch (_) {}
      }));
      setVideos(list.map(v => ({ ...v, sporcuAd: kimler[v.uid]?.ad || '', dal: kimler[v.uid]?.dal || '' })));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const open = async (v) => {
    if (!v.url) return;
    const ok = await Linking.canOpenURL(v.url);
    if (ok) Linking.openURL(v.url);
    else Alert.alert('Açılamadı', 'Video oynatıcı bulunamadı.');
  };

  /** Engellenen kişi anında akıştan çıkmalı — yenilemeyi beklememeli. */
  const engellendi = (uid) => {
    setEngelliler(p => (p.includes(uid) ? p : [...p, uid]));
    setVideos(p => p.filter(v => v.uid !== uid));
    setSikayetHedef(null);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={s.card} activeOpacity={0.85} onPress={() => open(item)}>
      <View style={s.thumb}>
        <Text style={s.thumbIcon}>▶</Text>
        {/* Şikâyet/engelle düğmesi: Google Play kullanıcı türetimli içerik
            politikası bu iki eylemi içeriğin GÖRÜNDÜĞÜ yerde istiyor.
            Basılı tutma değil GÖRÜNÜR düğme — keşfedilemeyen eylem yok
            sayılır. hitSlop ile dokunma alanı kartın kendisine karışmasın
            diye büyütüldü. */}
        <TouchableOpacity
          style={s.bildirBtn}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityLabel="Bu videoyu bildir veya kullanıcıyı engelle"
          onPress={() => setSikayetHedef({
            tur: 'video',
            id: item.id,
            sahipUid: item.uid,
            baslik: item.title || 'Performans videosu',
          })}
        >
          <Ikon ad="dahaFazla" boyut={18} renkli={C.text2} />
        </TouchableOpacity>
        {item.durationSec != null && (
          <Text style={s.duration}>{fmtDur(item.durationSec)}</Text>
        )}
        {item.reviewStatus === 'approved' && (
          <View style={s.badge}><Text style={s.badgeText}>ONAYLANDI</Text></View>
        )}
      </View>
      <Text style={s.title} numberOfLines={2}>{item.title || 'Performans videosu'}</Text>
      <Text style={s.meta}>{fmtDate(item.createdAt)}</Text>
    </TouchableOpacity>
  );

  const gosterilen = mod === 'takip' ? videos.filter(v => kayitli.includes(v.uid)) : videos;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <View style={s.topbar}>
        <View style={s.modlar}>
          {[['sizin', 'Senin için'], ['takip', 'Takip']].map(([k, ad]) => (
            <TouchableOpacity key={k} onPress={() => modSec(k)} hitSlop={8} accessibilityRole="tab" accessibilityState={{ selected: mod === k }}>
              <Text style={[s.mod, mod === k && s.modSecili]}>{ad}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <TouchableOpacity hitSlop={12} accessibilityLabel="Bildirimler"
          onPress={bildirimleriAc}>
          <Ikon ad="bildirim" boyut={26} renkli={C.text} />
          {yeniler.length > 0 && <View style={s.zilRozet}><Text style={s.zilRozetYazi}>{Math.min(yeniler.length, 9)}</Text></View>}
        </TouchableOpacity>
      </View>

      {yeniler.length > 0 && (
        <TouchableOpacity style={s.yeniSerit} onPress={yeniler[0].tur === 'sponsorluk' ? bildirimleriAc : okunduIsaretle} activeOpacity={0.85}>
          <Text style={s.yeniSeritText}>
            {yeniler.length > 1 ? `${yeniler.length} yeni bildirim · ` : ''}{yeniler[0].baslik}
          </Text>
          <Text style={s.yeniSeritAlt}>Görmek için dokun</Text>
        </TouchableOpacity>
      )}

      {loading ? (
        <View style={s.center}><ActivityIndicator color={C.accent} size="large" /></View>
      ) : error ? (
        <View style={s.center}>
          <Text style={s.errText}>Videolar yüklenemedi</Text>
          <Text style={s.errDetail}>İnternetini kontrol edip tekrar dene.</Text>
          <TouchableOpacity style={s.retry} onPress={load}>
            <Text style={s.retryText}>Tekrar dene</Text>
          </TouchableOpacity>
        </View>
      ) : mod === 'takip' && gosterilen.length === 0 ? (
        <View style={s.center}>
          <View style={s.emptyIcon}><Ikon ad="kaydet" boyut={44} renkli={C.text} /></View>
          <Text style={s.emptyTitle}>Takip ettiğin sporcu yok</Text>
          <Text style={s.emptyText}>Bir videoda Kaydet'e dokun; o sporcunun videoları burada toplanır.</Text>
        </View>
      ) : videos.length === 0 ? (
        <View style={s.center}>
          <View style={s.emptyIcon}><Ikon ad="video" boyut={44} renkli={C.text} /></View>
          <Text style={s.emptyTitle}>{role === 'sporcu' ? 'İlk videoyu sen paylaş' : 'Henüz video yok'}</Text>
          <Text style={s.emptyText}>
            {role === 'sporcu'
              ? 'Akış henüz boş. Branşından kısa bir video yükle, incelendikten sonra burada görünsün.'
              : 'Sporcular video yükledikçe burada akacak. Bu arada spor dallarına göz atabilirsin.'}
          </Text>
          <TouchableOpacity style={s.anaDugme} accessibilityRole="button" onPress={() => (role === 'sporcu'
            ? navigation.navigate('BanaOzel', { screen: 'MediaCenter', initial: false })
            : navigation.navigate('Sports'))}>
            <Text style={s.anaDugmeYazi}>{role === 'sporcu' ? 'Video yükle' : 'Spor dallarına bak'}</Text>
          </TouchableOpacity>
          <Text style={s.emptyNot}>18 yaş altı sporcuların videoları gizlilik gereği burada yer almaz.</Text>
        </View>
      ) : (
        // TikTok tarzı dikey akış. Oynatıcı paketi APK'da yok; WebView <video> ile oynatıyor
        // (OTA ile geldi). Şikâyet düğmesi her videonun üstünde (Play UGC politikası).
        <WebView
          style={{ flex: 1, backgroundColor: C.bg }}
          originWhitelist={['*']}
          source={{ html: akisHtml(gosterilen.map(v => ({
            id: v.id, uid: v.uid, url: v.url, baslik: v.title || 'Performans videosu',
            ad: v.sporcuAd, dal: v.dal, onayli: v.reviewStatus === 'approved',
          })), { kayitli, profilEtiketi }) }}
          allowsInlineMediaPlayback
          mediaPlaybackRequiresUserAction={false}
          onMessage={(e) => {
            let m; try { m = JSON.parse(e.nativeEvent.data); } catch (_) { return; }
            const v = videos.find(x => x.id === m.id);
            if (m.tur === 'sikayet' && v) setSikayetHedef({ tur: 'video', id: v.id, sahipUid: v.uid, baslik: v.title || 'Performans videosu' });
            if (m.tur === 'yenile') load();
            if (!v) return;
            // Kaydet: durum WebView içinde anında değişir; burada yalnız kalıcı listeye yazılır
            // (state değişmez, yoksa sayfa yeniden yüklenip baştaki videoya döner).
            if (m.tur === 'kaydet') kaydetDegistir(v.uid);
            if (m.tur === 'paylas') Share.share({ message: kartMesaji(v.sporcuAd) });
            if (m.tur === 'profil' && profilEtiketi) navigation.navigate('Market', { screen: 'SporcuDetay', params: { id: v.uid }, initial: false });
          }}
        />
      )}

      <SikayetSheet
        hedef={sikayetHedef}
        onKapat={() => setSikayetHedef(null)}
        onEngellendi={engellendi}
      />
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: C.bg },
  topbar:    { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: C.bdr },
  header:    { color: C.text, fontSize: 18, fontWeight: '800' },
  sub:       { color: C.dim, fontSize: 12 },
  modlar:    { flexDirection: 'row', gap: 20, alignItems: 'center' },
  mod:       { color: C.dim, fontSize: 18, fontWeight: '800' },
  modSecili: { color: C.text, textDecorationLine: 'underline' },
  zilRozet:  { position: 'absolute', top: -4, right: -6, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: C.accent, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  zilRozetYazi: { color: C.text, fontSize: 10, fontWeight: '800' },
  yeniSerit:    { backgroundColor: renk.vurgu, paddingHorizontal: 16, paddingVertical: 10 },
  yeniSeritText:{ color: renk.metin, fontSize: 12, fontWeight: '800' },
  yeniSeritAlt: { color: renk.metin, fontSize: 12, marginTop: 2 },
  center:    { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  list:      { padding: 16, gap: 10 },

  card:      { flex: 1, backgroundColor: C.card, borderRadius: 12, borderWidth: 1, borderColor: C.bdr, overflow: 'hidden' },
  thumb:     { height: 150, backgroundColor: renk.zemin, justifyContent: 'center', alignItems: 'center' },
  thumbIcon: { fontSize: 32, color: C.text2 },
  duration:  { position: 'absolute', bottom: 6, right: 6, backgroundColor: 'rgba(0,0,0,0.75)', color: renk.metin, fontSize: 11, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 5, fontWeight: '700' },
  bildirBtn: { position: 'absolute', top: 4, right: 4, width: 28, height: 28, borderRadius: 14, backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center' },
  badge:     { position: 'absolute', top: 6, left: 6, backgroundColor: 'rgba(0,185,122,0.9)', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  badgeText: { color: renk.metin, fontSize: 11, fontWeight: '700' },
  title:     { color: C.text, fontSize: 12, fontWeight: '600', paddingHorizontal: 8, paddingTop: 8 },
  meta:      { color: C.dim, fontSize: 12, paddingHorizontal: 8, paddingBottom: 8, paddingTop: 3 },

  emptyIcon: { width: 96, height: 96, borderRadius: 48, backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  emptyTitle:{ color: C.text, fontSize: 22, fontWeight: '800', marginBottom: 8, textAlign: 'center' },
  emptyText: { color: C.text2, fontSize: 15, lineHeight: 22, textAlign: 'center' },
  emptyNot:  { color: C.dim, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 20 },
  anaDugme:  { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 15, paddingHorizontal: 32, marginTop: 22 },
  anaDugmeYazi: { color: C.text, fontSize: 16, fontWeight: '800' },
  errText:   { color: renk.hata, fontSize: 13, fontWeight: '700', marginBottom: 6 },
  errDetail: { color: C.dim, fontSize: 12, textAlign: 'center', marginBottom: 14 },
  retry:     { borderWidth: 1, borderColor: C.accent, borderRadius: 10, paddingHorizontal: 18, paddingVertical: 8 },
  retryText: { color: C.accent, fontSize: 12, fontWeight: '700' },
});
