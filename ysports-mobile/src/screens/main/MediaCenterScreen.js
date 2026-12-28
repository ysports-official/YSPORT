import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Alert, ActivityIndicator, Linking,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk as tema } from '../../theme';
import { pickVideo, uploadVideo, videoSil, watchVideos } from '../../services/VideoService';
import { gonderiBildir, gonderileriIzle } from '../../services/SocialService';
import { PLATFORM_ADI } from '../../services/sosyalRules';
import { MIN_DURATION } from '../../services/videoRules';
import PanelBaslik from '../../components/PanelBaslik';

const AYLIK_VIDEO = 2;   // sporcu sözleşmesindeki aylık sayı (SporcuDashboardScreen ile aynı)

const fmtDuration = sec =>
  `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

const fmtDate = ts => {
  const d = ts?.toDate?.();
  return d ? d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Yükleniyor…';
};

export default function MediaCenterScreen({ navigation, route }) {
  const uid  = route?.params?.uid  || '';
  const role = route?.params?.role || 'sporcu';

  const [videos,   setVideos]   = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [progress, setProgress] = useState(null); // null = yükleme yok

  useEffect(() => {
    if (!uid) { setLoading(false); return; }
    const unsub = watchVideos(uid, list => { setVideos(list); setLoading(false); },
      err => { setLoading(false); Alert.alert('Videolar yüklenemedi', err.message); });
    return unsub;
  }, [uid]);

  const handleUpload = async () => {
    try {
      const asset = await pickVideo();
      if (!asset) return;
      setProgress(0);
      const saved = await uploadVideo(uid, asset, null, setProgress, route?.params?.adSoyad);
      setProgress(null);
      if (saved.visibility === 'restricted') {
        Alert.alert('Yüklendi',
          `Videon yüklendi. ${saved.kucuk ? '18 yaş altı olduğun için' : 'Profilin kapalı ya da genel keşif izni vermediğin için'} herkese açık listelerde görünmez; yalnız sen ve yetkili kurumlar görür.`);
      }
    } catch (e) {
      setProgress(null);
      Alert.alert('Video yüklenemedi', e.message);
    }
  };

  const videoyuSil = (v) => Alert.alert('Videoyu sil', `"${v.title}" kalıcı olarak silinsin mi? Geri alınamaz.`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'Sil', style: 'destructive', onPress: () => videoSil(uid, v).catch((e) => Alert.alert('Silinemedi', e.message)) },
  ]);

  // ── Sosyal medya gönderisi bildirme ──────────────────────────────────
  // Burada eskiden "AI taraması" vardı ama sonucu Math.random() ile
  // atılan yazı-turaydı. Instagram/TikTok gönderi içeriğini programatik
  // olarak vermediği için gerçek bir tarama MÜMKÜN DEĞİL; sahte sonuç
  // göstermek yerine gönderi yöneticinin incelemesine düşüyor.
  const [socialLink, setSocialLink] = useState('');
  const [gonderiyor, setGonderiyor] = useState(false);
  const [gonderiler, setGonderiler] = useState([]);

  useEffect(() => {
    if (!uid) return;
    return gonderileriIzle(uid, setGonderiler, err =>
      Alert.alert('Gönderiler yüklenemedi', err.message));
  }, [uid]);

  const gonderiyiBildir = async () => {
    setGonderiyor(true);
    try {
      await gonderiBildir(uid, socialLink);
      setSocialLink('');
      Alert.alert('Alındı',
        'Gönderin inceleme kuyruğuna eklendi. Sonucu aşağıdaki listeden takip edebilirsin.');
    } catch (e) {
      Alert.alert('Gönderilemedi', e.message);
    } finally {
      setGonderiyor(false);
    }
  };

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={tema.zemin} />

      <PanelBaslik baslik="Medya Merkezi" navigation={navigation} />

      <KlavyeKaydir contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        <View style={s.kart}>
          <Text style={s.kartBaslik}>Yeni video</Text>
          <Text style={s.metin}>Her ay en az {AYLIK_VIDEO} video yükle. Videon incelendikten sonra yayına girer.</Text>
          <View style={s.kurallar}>
            {[['clock-outline', `En az ${MIN_DURATION} saniye`], ['file-outline', 'En fazla 200 MB']].map(([ikon, t]) => (
              <View key={t} style={s.kural}>
                <I name={ikon} size={16} color={tema.metinIkinci} />
                <Text style={s.kuralYazi}>{t}</Text>
              </View>
            ))}
          </View>
          {progress !== null && (
            <View style={s.cubuk}><View style={[s.cubukDolu, { width: `${progress}%` }]} /></View>
          )}
          <TouchableOpacity
            style={[s.uploadBtn, progress !== null && { opacity: 0.6 }]}
            disabled={progress !== null}
            onPress={handleUpload}
          >
            <Text style={s.uploadBtnText}>{progress !== null ? `Yükleniyor, %${progress}` : 'Video seç ve yükle'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={s.sectionTitle}>Videoların</Text>
        {loading && <ActivityIndicator color={tema.vurgu} style={{ marginVertical: 20 }} />}
        {!loading && videos.length === 0 && (
          <Text style={s.emptyText}>Henüz video yok. Yüklediğin videolar burada durur.</Text>
        )}
        {videos.map(v => (
          // 4 Eyl 2026: bu kart TIKLANABİLİR GÖRÜNÜP hiçbir şey yapmıyordu
          // (activeOpacity vardı, onPress yoktu). Sporcu kendi videosuna
          // basıyor, ekran hiç tepki vermiyordu — "uygulama dondu" sanılan
          // türden bir kusur. Oynatıcı ekranı henüz yok; video sistemin kendi
          // oynatıcısında açılıyor. Adres yoksa SESSİZ KALMIYOR, sebebini
          // söylüyor.
          <TouchableOpacity
            key={v.id}
            style={s.videoCard}
            activeOpacity={0.8}
            onPress={async () => {
              if (!v.url) {
                Alert.alert('Video açılamıyor', 'Bu kaydın video adresi yok. Yükleme yarım kalmış olabilir.');
                return;
              }
              try {
                await Linking.openURL(v.url);
              } catch (e) {
                Alert.alert('Video açılamadı', e.message);
              }
            }}
          >
            <View style={s.videoThumb}>
              <I name="play-circle" size={52} color={tema.metinIkinci} />
              {v.durationSec != null && <Text style={s.videoDuration}>{fmtDuration(v.durationSec)}</Text>}
              <View style={[s.approvedBadge, v.reviewStatus !== 'approved' && s.pendingBadge]}>
                <Text style={s.approvedText}>
                  {v.reviewStatus === 'approved' ? 'Onaylandı' : v.reviewStatus === 'rejected' ? 'Yayınlanmadı' : 'İnceleniyor'}
                </Text>
              </View>
              {v.visibility === 'restricted' && (
                <View style={s.restrictedBadge}>
                  <Text style={s.approvedText}><I name="lock" size={10} color={tema.metin} /> Gizli</Text>
                </View>
              )}
            </View>
            <View style={s.videoInfo}>
              <Text style={s.videoTitle}>{v.title}</Text>
              <View style={s.videoMeta}>
                <Text style={s.videoDate}>{fmtDate(v.createdAt)}</Text>
                <TouchableOpacity onPress={() => videoyuSil(v)} hitSlop={12} accessibilityLabel={`${v.title} videosunu sil`}>
                  <Text style={s.silYazi}>Sil</Text>
                </TouchableOpacity>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Sosyal medya gönderisi bildirme — otomatik tarama YOK, insan inceler */}
        <Text style={s.sectionTitle}>Sosyal medya gönderin</Text>
        <View style={s.kart}>
          <Text style={s.metin}>
            Instagram veya TikTok gönderinde <Text style={{ color: tema.metin, fontWeight: '700' }}>@ysports</Text> etiketini
            kullan, bağlantısını buraya yapıştır. Bir yetkili inceler. Hesabını bağlaman gerekmez.
          </Text>

          <View style={s.socialInputRow}>
            <TextInput
              style={s.socialInput}
              placeholder="https://www.instagram.com/p/..."
              placeholderTextColor={tema.metinSolgun}
              value={socialLink}
              onChangeText={setSocialLink}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
            />
            <TouchableOpacity
              style={[s.socialBtn, (gonderiyor || !socialLink.trim()) && { opacity: 0.5 }]}
              disabled={gonderiyor || !socialLink.trim()}
              onPress={gonderiyiBildir}
            >
              <Text style={s.socialBtnText}>{gonderiyor ? '…' : 'Gönder'}</Text>
            </TouchableOpacity>
          </View>

          {gonderiler.map(g => {
            const bekliyor  = g.reviewStatus === 'pending';
            const onaylandi = g.reviewStatus === 'approved';
            const renk = bekliyor ? tema.metinIkinci : onaylandi ? tema.basari : tema.hata;
            return (
              <View key={g.id} style={[s.socialResult, { borderColor: renk + '44' }]}>
                <Text style={[s.socialResultText, { color: renk }]}>
                  {bekliyor  ? 'İnceleniyor'
                   : onaylandi ? 'Onaylandı'
                   : 'Onaylanmadı, @ysports etiketi bulunamadı'}
                  {` (${PLATFORM_ADI[g.platform] || g.platform})`}
                </Text>
              </View>
            );
          })}
        </View>

      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: tema.zemin },
  scroll:        { padding: 16, paddingBottom: 40 },

  kart:          { backgroundColor: tema.yuzey, borderRadius: 20, padding: 18, marginBottom: 28 },
  kartBaslik:    { color: tema.metin, fontSize: 20, fontWeight: '800', marginBottom: 6 },
  metin:         { color: tema.metinIkinci, fontSize: 14, lineHeight: 21 },
  kurallar:      { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 14 },
  kural:         { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: tema.yuzey2, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 7 },
  kuralYazi:     { color: tema.metinIkinci, fontSize: 13, fontWeight: '600' },
  cubuk:         { height: 6, borderRadius: 3, backgroundColor: tema.yuzey2, marginTop: 16, overflow: 'hidden' },
  cubukDolu:     { height: 6, borderRadius: 3, backgroundColor: tema.vurgu },
  uploadBtn:     { backgroundColor: tema.vurgu, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 16 },
  uploadBtnText: { color: tema.metin, fontSize: 16, fontWeight: '800' },

  sectionTitle:  { color: tema.metin, fontSize: 18, fontWeight: '800', marginBottom: 12 },
  emptyText:     { color: tema.metinSolgun, fontSize: 14, lineHeight: 21, marginBottom: 28 },
  videoCard:     { backgroundColor: tema.yuzey, borderRadius: 16, marginBottom: 12, overflow: 'hidden' },
  videoThumb:    { height: 140, backgroundColor: tema.yuzey2, justifyContent: 'center', alignItems: 'center' },
  videoDuration: { position: 'absolute', bottom: 10, right: 10, backgroundColor: tema.perde, color: tema.metin, fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, fontWeight: '700', overflow: 'hidden' },
  approvedBadge: { position: 'absolute', top: 10, left: 10, backgroundColor: tema.basari, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  pendingBadge:  { backgroundColor: tema.perde },
  restrictedBadge: { position: 'absolute', top: 10, right: 10, backgroundColor: tema.perde, borderRadius: 8, paddingHorizontal: 9, paddingVertical: 4 },
  approvedText:  { color: tema.metin, fontSize: 12, fontWeight: '700' },
  videoInfo:     { padding: 14 },
  videoTitle:    { color: tema.metin, fontSize: 15, fontWeight: '700' },
  videoMeta:     { marginTop: 4, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  silYazi:       { color: tema.hata, fontSize: 14, fontWeight: '700' },
  videoDate:     { color: tema.metinSolgun, fontSize: 13 },

  socialInputRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  socialInput:   { flex: 1, backgroundColor: tema.yuzey2, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, color: tema.metin, fontSize: 14 },
  socialBtn:     { backgroundColor: tema.vurgu, borderRadius: 12, paddingHorizontal: 18, justifyContent: 'center' },
  socialBtnText: { color: tema.metin, fontSize: 14, fontWeight: '700' },
  socialResult:  { borderRadius: 12, padding: 12, borderWidth: 1, marginTop: 10 },
  socialResultText: { fontSize: 13, fontWeight: '700' },
});
