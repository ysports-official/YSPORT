import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, StatusBar } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../../theme';
import { SOZLESMELER, BELGELER } from '../../data/legalTexts';
import MarkdownMetin from '../../components/MarkdownMetin';
import { DESTEK_EPOSTA } from '../../data/iletisim';

/**
 * SÖZLEŞME GÖRÜNTÜLEYİCİ
 *
 * DİKKAT: Bu ekranda eskiden GÖMÜLÜ, UYDURMA sözleşme metinleri vardı:
 *   - Gerçek hukuki metinler (legal/*.md → legalTexts.js) DEĞİLDİ
 *   - Sahte belge numaraları taşıyordu ("DOCID: YS-2026-9482X")
 *   - KVKK Aydınlatma Metni ile ÇELİŞİYORDU: Madde 2 ve 4 biyometrik verinin
 *     işlendiğini söylüyordu, aydınlatma ise "biyometrik kimlik verisi
 *     işlenmez" diyor
 *   - Sürüm takibi yoktu ve "AKTİF & ONAYLANDI" rozeti gösteriyordu
 *
 * Yani kullanıcı onay kapısında A metnini onaylayıp Ayarlar'da B metnini
 * "kendi sözleşmesi" diye okuyordu. Artık TEK KAYNAK legalTexts.js.
 */
export default function ContractScreen({ navigation, route }) {
  const tur = route?.params?.contractType || 'sporcu';
  // 'aydinlatma' / 'acik_riza': KVKK metinleri (Bana Özel → Sözleşmeler). Aynı tek kaynaktan.
  const sozlesme = BELGELER[tur] || SOZLESMELER[tur] || null;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#090b11" />

      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.topTitle}><I name="file-document-outline" size={18} color={renk.metin} /> Sözleşme</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        {!sozlesme ? (
          // Metni olmayan tür için UYDURMA metin gösterilmez.
          <View style={s.contractWrap}>
            <Text style={s.sealTitle}>Bu sözleşme henüz hazır değil</Text>
            <Text style={s.contractText}>
              Bu rol için imzalanmış bir sözleşme metni bulunmuyor.
              Hazır olduğunda burada, sürüm numarasıyla birlikte görünecek.
              {'\n\n'}Sorularınız için: {DESTEK_EPOSTA}
            </Text>
          </View>
        ) : (
          <>
            <View style={s.contractWrap}>
              <View style={s.sealHeader}>
                <I name="file-document-outline" size={28} color={renk.metinIkinci} style={s.sealEmoji} />
                <Text style={s.sealTitle}>{sozlesme.baslik}</Text>
                <Text style={s.sealDocId}>sürüm {sozlesme.surum}</Text>
              </View>

              <MarkdownMetin metin={sozlesme.metin} />
            </View>

            <View style={s.typeBox}>
              <Text style={s.typeNote}>
                Bu metin, onay kapısında onayladığınız metnin AYNISIDIR.
                Sürüm numarası metnin içerik özetidir; metin değişirse sürüm
                değişir ve yeniden onayınız istenir.
              </Text>
              <Text style={[s.typeNote, { marginTop: 8 }]}>
                <I name="alert" size={12} color={renk.uyari} /> Metinler avukat onayından geçmemiştir.
              </Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: '#090b11' },
  topbar:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1e2d4a' },
  backBtn:       { width: 36, height: 36, justifyContent: 'center' },
  backText:      { color: '#fff', fontSize: 28, lineHeight: 32 },
  topTitle:      { color: '#fff', fontSize: 16, fontWeight: '800' },
  scroll:        { padding: 16, paddingBottom: 40 },

  contractWrap:  { backgroundColor: 'rgba(30,41,59,0.98)', borderRadius: 20, padding: 18, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', marginBottom: 16 },

  sealHeader:    { alignItems: 'center', borderBottomWidth: 2, borderBottomColor: 'rgba(255,255,255,0.06)', paddingBottom: 14, marginBottom: 16 },
  sealEmoji:     { marginBottom: 6 },
  sealTitle:     { color: '#c9a227', fontSize: 14, fontWeight: '800', letterSpacing: 0.5, textAlign: 'center' },
  sealDocId:     { color: '#4a6fa5', fontSize: 9, textTransform: 'uppercase', marginTop: 4 },

  contractText:  { color: '#e2e8f0', fontSize: 11, fontFamily: 'monospace', lineHeight: 18, textAlign: 'justify' },

  footer:        { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, paddingTop: 12, borderTopWidth: 1, borderTopColor: 'rgba(255,255,255,0.06)' },
  footerLabel:   { color: '#4a6fa5', fontSize: 9 },
  activeBadge:   { backgroundColor: 'rgba(0,185,122,0.15)', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, borderWidth: 1, borderColor: '#00b97a44' },
  activeBadgeText:{ color: '#00b97a', fontSize: 9, fontWeight: '700' },

  typeBox:       { backgroundColor: '#161d2e', borderRadius: 12, padding: 14, borderWidth: 1, borderColor: '#1e2d4a' },
  typeText:      { color: '#8ba8d4', fontSize: 12, fontWeight: '700', marginBottom: 4 },
  typeNote:      { color: '#4a6fa5', fontSize: 10, lineHeight: 14 },
});
