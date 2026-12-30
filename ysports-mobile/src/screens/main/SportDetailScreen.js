import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';
import React, { useState, useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, StatusBar, FlatList, Alert, ActivityIndicator,
} from 'react-native';
import { baglantiAc } from '../../services/destegeYaz';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { sporIkonu } from '../../theme/sporIkonu';
import { collection, query, where, limit, getDocs } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { sporBul } from '../../data/sportsCatalog';
import { KANAL, proListe } from '../../data/macAnalizi';
import { sponsoraGorunurMu, sponsorProfili } from '../../services/sponsorGorunum';

const CAT_COLORS = {
  Takım: renk.vurgu, Bireysel: renk.basari, Dövüş: renk.hata,
  Kış: renk.camgobegi, Su: renk.vurgu, Geleneksel: renk.uyari,
  Dijital: renk.mor, Zihinsel: renk.pembe, Diğer: renk.metinSolgun,
};


export default function SportDetailScreen({ route, navigation }) {
  const { sport } = route.params;
  // Yetenek Avı kurum ekranıdır; sporcu ve izleyiciye gösterilmez.
  const kurum = ['kulup', 'federasyon', 'temsilci', 'admin'].includes(route.params.role);
  // Sponsora ölçüm, puan ve sıra gitmez (Sponsor Aracılık Sözleşmesi m.8.2).
  const sponsor = route.params.role === 'sponsor';
  // Federasyon bilgisi ÜRETİLMİŞ katalogdan gelir; adres yalnızca siteye
  // bağlanıp başlığı doğrulandıysa doludur. Eskiden 49 dal uydurma bir
  // "Türkiye Spor Federasyonu / gsb.gov.tr / 5000 lisanslı" kaydına düşüyordu.
  const fed = sporBul(sport.id)?.federasyon || { ad: null, web: null, not: null };
  const color = CAT_COLORS[sport.cat] || renk.metinSolgun;

  const [sporcular, setSporcular] = useState([]);
  const [loading,   setLoading]   = useState(true);

  useEffect(() => {
    getDocs(query(
      collection(db, sponsor ? 'sponsorKartlari' : 'sporcular'),
      where('sporDali', '==', sport.name),
      // GÖRÜNÜRLÜK FİLTRESİ (3 Ağu 2026): iki eşitlik filtresi birlikte
      // bileşik dizin gerektirmez, Firestore tek alan dizinleriyle karşılar.
      where('visibility', '==', 'public'),
      limit(10)
    ))
      .then(snap => setSporcular(sponsor
        ? snap.docs.filter(d => sponsoraGorunurMu(d.data())).map(d => sponsorProfili(d.id, d.data())).filter(a => a.ad)
        : snap.docs.map(d => ({ id: d.id, ...d.data() }))
          .filter(a => a.isMinor !== true)
          // SGD SIRASI: yüksekten düşüğe. Puanı olmayanlar EN SONA —
          // "puan yok" ile "puan düşük" karıştırılmasın diye null'ı 0 saymıyoruz.
          .sort((a, b) => {
            const x = typeof a.sgdScore === 'number' ? a.sgdScore : -1;
            const y = typeof b.sgdScore === 'number' ? b.sgdScore : -1;
            return y - x;
          })
      ))
      .catch(() => {}) // hata sessiz — UI boş gösterir
      .finally(() => setLoading(false));
  }, [sport.name, sponsor]);

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />

      {/* Header */}
      <View style={s.header}>
        <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => navigation.goBack()} style={s.backBtn} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={s.content}>
        {/* Hero */}
        <View style={s.hero}>
          <View style={[s.heroIcon, { backgroundColor: color + '22' }]}><MaterialCommunityIcons name={sporIkonu(sport.name, sport.cat)} size={52} color={color} /></View>
          <Text style={s.heroName}>{sport.name}</Text>
          <View style={[s.catBadge, { backgroundColor: color + '22' }]}>
            <Text style={[s.catBadgeText, { color }]}>{sport.cat}</Text>
          </View>
        </View>

        {/* Federasyon Kartı */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Federasyon Bilgisi</Text>
          <View style={s.card}>
            <InfoRow icon="bank" label="Federasyon" value={fed.ad || 'Doğrulanmadı'} />
            <InfoRow
              icon="web"
              label="Web Sitesi"
              value={fed.web || '—'}
              onPress={fed.web ? () => baglantiAc(`https://${fed.web}`) : undefined}
              pressable={!!fed.web}
            />
            {/* Kuruluş yılı ve lisanslı sporcu sayısı KALDIRILDI: kaynaksızdı,
                uydurma rakamlardı. Doğrulanabilir kaynak bulununca geri gelir. */}
            <InfoRow
              icon="card-account-details"
              label="Lisans Sorgulama"
              value="Spor Bilgi Sistemi"
              onPress={() => baglantiAc('https://spor.gsb.gov.tr')}
              pressable
              last={!fed.not}
            />
            {fed.not ? <InfoRow icon="information-outline" label="Not" value={fed.not} last /> : null}
          </View>
        </View>

        {/* Bu Branştaki Sporcular */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Bu Branştaki Sporcular{sponsor ? '' : ' · SGD sırasıyla'}</Text>
          {loading ? (
            <ActivityIndicator color={renk.vurgu} style={{ marginTop: 20 }} />
          ) : sporcular.length === 0 ? (
            <View style={s.empty}>
              <Text style={s.emptyText}>Henüz bu branşta sporcu kaydı yok</Text>
            </View>
          ) : (
            sporcular.map((sp, i) => (
              <View key={sp.id} style={s.sporcuRow}>
                {!sponsor && <Text style={s.sira}>{i + 1}</Text>}
                <View style={s.sporcuAvatar}>
                  <MaterialCommunityIcons name={sporIkonu(sport.name, sport.cat)} size={18} color={color} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.sporcuName}>{sp.ad || sp.displayName || 'İsimsiz'}</Text>
                  <Text style={s.sporcuSub}>
                    {sp.sehir || sp.city || '—'}
                    {typeof sp.sgdScore === 'number' && sp.sgdTestSayisi
                      ? ` · ${sp.sgdTestSayisi} ölçüm` : ''}
                  </Text>
                </View>
                {sponsor ? null : typeof sp.sgdScore === 'number' ? (
                  <View style={s.sgdBadge}>
                    <Text style={s.sgdText}>{sp.sgdScore} SGD</Text>
                  </View>
                ) : (
                  // Puanı olmayanı "0" göstermek yanlış olur — ölçüm yok demek
                  <View style={[s.sgdBadge, { backgroundColor: renk.yuzey2 }]}>
                    <Text style={[s.sgdText, { color: renk.metinSolgun }]}>ölçüm yok</Text>
                  </View>
                )}
              </View>
            ))
          )}
        </View>

        {/* Profesyonellerin ölçtükleri ve bizdeki karşılığı (data/macAnalizi.js) */}
        <View style={s.section}>
          <Text style={s.sectionTitle}>Profesyoneller neyi ölçer?</Text>
          <View style={[s.card, { padding: 16, gap: 12 }]}>
            {Object.keys(KANAL).map((k) => [k, proListe(sport.name).filter((p) => p.kanal === k)]).filter(([, l]) => l.length > 0).map(([k, l]) => (
              <View key={k}>
                <Text style={[s.proBaslik, 'saf'.includes(k) && { color: renk.basari }]}>{'saf'.includes(k) ? `Burada ölç: ${KANAL[k]}` : KANAL[k]}</Text>
                <Text style={s.proYazi}>{l.map((p) => p.ad).join(', ')}</Text>
              </View>
            ))}
          </View>
        </View>

        <TouchableOpacity style={[s.scoutBtn, { borderColor: renk.vurgu }]} onPress={() => navigation.navigate('DalAjani', { sporId: sport.id, role: route.params.role })} activeOpacity={0.8}>
          <Text style={[s.scoutBtnText, { color: renk.metin }]}>{`${sport.name} ajanına sor`}</Text>
        </TouchableOpacity>

        {/* Performans girişi — alanlar bu dala göre değişir (sportsCatalog.js) */}
        {!sponsor && <TouchableOpacity
          style={[s.scoutBtn, s.olcumBtn]}
          onPress={() => navigation.navigate('PerformansGiris', { sporId: sport.id })}
          activeOpacity={0.8}
        >
          <Text style={[s.scoutBtnText, { color: renk.metin }]}>Ölçüm gir</Text>
        </TouchableOpacity>}

        {/* Yetenek Avı — yalnız kurumlar */}
        {kurum && <TouchableOpacity
          style={[s.scoutBtn, { borderColor: color }]}
          onPress={() => navigation.navigate('Scout')}
          activeOpacity={0.8}
        >
          <Text style={[s.scoutBtnText, { color }]}>Yetenek Avı'nda ara</Text>
        </TouchableOpacity>}
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({ icon, label, value, onPress, pressable, last }) {
  const content = (
    <View style={[s.infoRow, last && { borderBottomWidth: 0 }]}>
      <MaterialCommunityIcons name={icon} size={20} color={renk.metinSolgun} style={s.infoIcon} />
      <View style={{ flex: 1 }}>
        <Text style={s.infoLabel}>{label}</Text>
        <Text style={[s.infoValue, pressable && { color: renk.metinSolgun, textDecorationLine: 'underline' }]}>
          {value}
        </Text>
      </View>
    </View>
  );
  return pressable
    ? <TouchableOpacity onPress={onPress} activeOpacity={0.7}>{content}</TouchableOpacity>
    : content;
}

const s = StyleSheet.create({
  safe:          { flex: 1, backgroundColor: renk.zemin },
  header:        { paddingHorizontal: 16, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  backBtn:       { alignSelf: 'flex-start' },
  content:       { paddingBottom: 40 },
  hero:          { alignItems: 'center', paddingVertical: 28, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  heroIcon:      { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  heroName:      { color: renk.metin, fontSize: 24, fontWeight: '800', marginBottom: 10 },
  catBadge:      { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 20 },
  catBadgeText:  { fontSize: 13, fontWeight: '700' },
  section:       { marginTop: 20, paddingHorizontal: 16 },
  sectionTitle:  { color: renk.metin, fontSize: 16, fontWeight: '800', marginBottom: 10 },
  card:          { backgroundColor: renk.yuzey, borderRadius: 14, borderWidth: 1, borderColor: renk.cizgi, overflow: 'hidden' },
  infoRow:       { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  infoIcon:      { fontSize: 18, marginRight: 12 },
  infoLabel:     { color: renk.metinSolgun, fontSize: 12, fontWeight: '700', marginBottom: 2 },
  infoValue:     { color: renk.metin, fontSize: 13, fontWeight: '600' },
  empty:         { backgroundColor: renk.yuzey, borderRadius: 14, padding: 24, alignItems: 'center', borderWidth: 1, borderColor: renk.cizgi },
  emptyText:     { color: renk.metinSolgun, fontSize: 13 },
  sira:          { color: renk.metinSolgun, fontSize: 12, fontWeight: '800', width: 22 },
  sporcuRow:     { flexDirection: 'row', alignItems: 'center', backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, marginBottom: 8, borderWidth: 1, borderColor: renk.cizgi },
  sporcuAvatar:  { width: 38, height: 38, borderRadius: 19, backgroundColor: renk.yuzey2, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  sporcuName:    { color: renk.metin, fontSize: 13, fontWeight: '700' },
  sporcuSub:     { color: renk.metinSolgun, fontSize: 12, marginTop: 2 },
  sgdBadge:      { backgroundColor: renk.uyariSis, paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  sgdText:       { color: renk.uyari, fontSize: 12, fontWeight: '700' },
  proBaslik:     { color: renk.metinSolgun, fontSize: 13, fontWeight: '700', marginBottom: 2 },
  proYazi:       { color: renk.metin, fontSize: 15, lineHeight: 21 },
  scoutBtn:      { margin: 16, marginBottom: 0, borderRadius: 12, borderWidth: 1, padding: 16, alignItems: 'center' },
  olcumBtn:      { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  scoutBtnText:  { fontSize: 15, fontWeight: '800' },
});
