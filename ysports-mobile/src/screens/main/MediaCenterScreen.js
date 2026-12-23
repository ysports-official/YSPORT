import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Alert, ActivityIndicator, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk as tema } from '../../theme';
import { pickVideo, uploadVideo, watchVideos } from '../../services/VideoService';
import { gonderiBildir, gonderileriIzle } from '../../services/SocialService';
import { PLATFORM_ADI } from '../../services/sosyalRules';

const fmtDuration = sec =>
  sec == null ? '—' : `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;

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
          'Videon yüklendi. 18 yaş altı olduğun için herkese açık listelerde görünmez; yalnızca sen ve yetkili kurumlar görebilir.');
      }
    } catch (e) {
      setProgress(null);
      Alert.alert('Video yüklenemedi', e.message);
    }
  };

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

      {/* Header */}
      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.title}>Medya Merkezi</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        {/* Yükleme kuralları — AI analizi henüz yok, sahte sonuç gösterilmiyor */}
        <View style={s.scanWidget}>
          <Text style={s.scanLabel}><I name="clipboard-text-outline" size={14} color={tema.mor} /> Taahhüt Videosu Kuralları</Text>
          <Text style={s.scanIdle}>
            En az 15 saniye · en fazla 200 MB · yüklenen videolar incelemeden sonra onaylanır.
          </Text>
        </View>

        {/* Upload Button */}
        <TouchableOpacity
          style={[s.uploadBtn, progress !== null && { opacity: 0.6 }]}
          disabled={progress !== null}
          onPress={handleUpload}
        >
          <Text style={s.uploadBtnText}>
            {progress !== null ? `Yükleniyor… %${progress}` : '+ Yeni Taahhüt Videosu Yükle'}
          </Text>
        </TouchableOpacity>

        <Text style={s.uploadHint}>
          Aylık en az <Text style={{ color: tema.mor, fontWeight: '700' }}>2 video</Text> yükümlülüğünüz var
        </Text>

        {/* Video Archive */}
        <Text style={s.sectionTitle}>Videoların</Text>
        {loading && <ActivityIndicator color={tema.vurgu} style={{ marginVertical: 20 }} />}
        {!loading && videos.length === 0 && (
          <Text style={s.emptyText}>Henüz video yüklemedin. İlk taahhüt videonu yükle.</Text>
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
              <I name="movie-open" size={40} color={tema.metinIkinci} />
              <Text style={s.videoDuration}>{fmtDuration(v.durationSec)}</Text>
              <View style={[s.approvedBadge, v.reviewStatus !== 'approved' && s.pendingBadge]}>
                <Text style={s.approvedText}>
                  {v.reviewStatus === 'approved' ? 'ONAYLANDI' : 'İNCELEMEDE'}
                </Text>
              </View>
              {v.visibility === 'restricted' && (
                <View style={s.restrictedBadge}>
                  <Text style={s.approvedText}><I name="lock" size={10} color={tema.metin} /> GİZLİ</Text>
                </View>
              )}
            </View>
            <View style={s.videoInfo}>
              <Text style={s.videoTitle}>{v.title}</Text>
              <View style={s.videoMeta}>
                <Text style={s.videoDate}>{fmtDate(v.createdAt)}</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))}

        {/* Sosyal medya gönderisi bildirme — otomatik tarama YOK, insan inceler */}
        <View style={s.socialCard}>
          <View style={s.socialHeader}>
            <View style={s.socialTitleRow}>
              <I name="cellphone" size={16} color={tema.metin} style={s.socialIcon} />
              <Text style={s.socialTitle}>Sosyal Medya Gönderisi Bildir</Text>
            </View>
            <View style={s.privacyBadge}>
              <Text style={s.privacyText}>Gizlilik Dostu</Text>
            </View>
          </View>

          <Text style={s.socialDesc}>
            Hesabınızı bağlamanıza gerek yok! Instagram veya TikTok gönderinizde{' '}
            <Text style={{ color: tema.vurgu, fontWeight: '700' }}>@ysports</Text>{' '}
            etiketini kullanın, gönderinin açık linkini aşağıya yapıştırın.
            Gönderiniz bir yetkili tarafından incelenir.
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
                   : 'Onaylanmadı — @ysports etiketi bulunamadı'}
                  {'  ·  '}{PLATFORM_ADI[g.platform] || g.platform}
                </Text>
              </View>
            );
          })}
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:            { flex: 1, backgroundColor: tema.zemin },
  topbar:          { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: tema.cizgi },
  backBtn:         { width: 36, height: 36, justifyContent: 'center' },
  backText:        { color: tema.metin, fontSize: 28, lineHeight: 32 },
  title:           { color: tema.metin, fontSize: 16, fontWeight: '800' },
  scroll:          { padding: 16, paddingBottom: 40 },

  scanWidget:      { backgroundColor: tema.yuzey, borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: tema.cizgi },
  scanLabel:       { color: tema.mor, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  scanIdle:        { color: tema.metinSolgun, fontSize: 11 },
  scanChecks:      { gap: 4 },
  scanCheckItem:   { color: tema.metinIkinci, fontSize: 11 },
  scanResult:      { borderRadius: 8, padding: 10, borderWidth: 1, marginTop: 4 },
  scanResultText:  { fontSize: 13, fontWeight: '800', textAlign: 'center' },

  uploadBtn:       { backgroundColor: tema.vurgu, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginBottom: 8 },
  uploadBtnText:   { color: tema.metin, fontSize: 14, fontWeight: '800' },
  uploadHint:      { color: tema.metinSolgun, fontSize: 11, textAlign: 'center', marginBottom: 20 },

  sectionTitle:    { color: tema.metin, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  videoCard:       { backgroundColor: tema.yuzey, borderRadius: 14, marginBottom: 10, borderWidth: 1, borderColor: tema.cizgi, overflow: 'hidden' },
  videoThumb:      { height: 110, backgroundColor: tema.zemin, justifyContent: 'center', alignItems: 'center', position: 'relative' },
  videoDuration:   { position: 'absolute', bottom: 8, right: 8, backgroundColor: 'rgba(0,0,0,0.75)', color: tema.metin, fontSize: 10, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, fontWeight: '700' },
  approvedBadge:   { position: 'absolute', top: 8, left: 8, backgroundColor: 'rgba(0,200,140,0.9)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  pendingBadge:    { backgroundColor: 'rgba(120,130,160,0.9)' },
  restrictedBadge: { position: 'absolute', top: 8, right: 8, backgroundColor: 'rgba(232,69,69,0.9)', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 },
  approvedText:    { color: tema.metin, fontSize: 9, fontWeight: '700' },
  emptyText:       { color: tema.metinSolgun, fontSize: 12, textAlign: 'center', marginVertical: 20 },
  videoInfo:       { padding: 12 },
  videoTitle:      { color: tema.metin, fontSize: 12, fontWeight: '700' },
  videoMeta:       { flexDirection: 'row', gap: 12, marginTop: 4 },
  videoDate:       { color: tema.metinSolgun, fontSize: 10 },
  videoViews:      { color: tema.metinSolgun, fontSize: 10 },

  socialCard:      { backgroundColor: tema.yuzey, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: tema.cizgi, marginTop: 6 },
  socialHeader:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  socialTitleRow:  { flexDirection: 'row', alignItems: 'center', gap: 6 },
  socialIcon:      { marginRight: 6 },
  socialTitle:     { color: tema.metin, fontSize: 12, fontWeight: '700' },
  privacyBadge:    { backgroundColor: tema.vurguSis, paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6 },
  privacyText:     { color: tema.vurgu, fontSize: 9, fontWeight: '700' },
  socialDesc:      { color: tema.metinIkinci, fontSize: 10, lineHeight: 14, marginBottom: 10 },
  socialInputRow:  { flexDirection: 'row', gap: 8, marginBottom: 8 },
  socialInput:     { flex: 1, backgroundColor: tema.zemin, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: tema.metin, fontSize: 11, borderWidth: 1, borderColor: tema.cizgi },
  socialBtn:       { backgroundColor: tema.vurgu, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, justifyContent: 'center' },
  socialBtnText:   { color: tema.metin, fontSize: 11, fontWeight: '700' },
  socialStatus:    { backgroundColor: 'rgba(0,0,0,0.2)', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: 'rgba(255,255,255,0.03)' },
  socialStatusText:{ color: tema.vurgu, fontSize: 10, fontWeight: '700', marginBottom: 4 },
  socialCheck:     { color: tema.metinSolgun, fontSize: 9, lineHeight: 14 },
  socialResult:    { borderRadius: 8, padding: 10, borderWidth: 1, marginTop: 4 },
  socialResultText:{ fontSize: 12, fontWeight: '800', textAlign: 'center' },
});
