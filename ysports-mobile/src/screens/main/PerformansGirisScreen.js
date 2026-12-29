import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';
import { sporIkonu } from '../../theme/sporIkonu';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { sporBul, formAlanlari, AILE_ACIKLAMA } from '../../data/sportsCatalog';
import { collection as coll, getDocs, doc as fdoc, getDoc } from 'firebase/firestore';

/**
 * Spor dalına göre değişen performans giriş formu.
 * Alanlar sportsCatalog.js'ten gelir — o dosya data/build_catalog.py tarafından
 * üretilir, elle düzenlenmez. 64 dal için 64 ekran yok, tek ekran + konfigürasyon.
 *
 * Kayıt: sporcular/{uid}/performans/{docId}
 */

// SGD artık burada YAZILMIYOR: puanı il temsilcisi doğrular (SgdSync.sgdDogrula).

const GUVEN_ETIKET = {
  yuksek: { text: 'Doğrulanabilir veri',      color: renk.basari },
  orta:   { text: 'Kısmen doğrulanabilir',    color: renk.uyari },
  dusuk:  { text: 'Sıralamada kullanılmaz',   color: renk.hata },
};

export default function PerformansGirisScreen({ navigation, route }) {
  const uid    = route?.params?.uid || auth.currentUser?.uid || '';
  const sporId = route?.params?.sporId;
  const spor   = sporBul(sporId);
  const gruplar = formAlanlari(sporId);

  const [values, setValues] = useState({});
  const [saving, setSaving] = useState(false);

  if (!spor) {
    return (
      <SafeAreaView style={s.safe}>
        <Text style={s.empty}>Spor dalı bulunamadı.</Text>
      </SafeAreaView>
    );
  }

  const set = (key, v) => setValues(p => ({ ...p, [key]: v }));

  const save = async () => {
    // Sayısal alanları doğrula — metin alanlar serbest
    const kayit = {};
    for (const g of gruplar) {
      for (const a of g.alanlar) {
        const raw = (values[a.key] ?? '').toString().trim();
        if (!raw) continue;
        if (a.birim === 'metin') {
          kayit[a.key] = raw;
        } else {
          const n = Number(raw.replace(',', '.'));
          if (!Number.isFinite(n) || n < 0) {
            Alert.alert('Geçersiz değer', `"${a.label}" sayı olmalı (girilen: ${raw})`);
            return;
          }
          if (['adet', 'sıra'].includes(a.birim) && !Number.isInteger(n)) {
            Alert.alert('Geçersiz değer', `"${a.label}" tam sayı olmalı (girilen: ${raw})`);
            return;
          }
          kayit[a.key] = n;
        }
      }
    }
    if (Object.keys(kayit).length === 0) {
      Alert.alert('Boş form', 'En az bir ölçüm girin.');
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, 'sporcular', uid, 'performans'), {
        sporId: spor.id,
        sporAdi: spor.name,
        aile: spor.aile,
        guven: spor.guven,
        olcumler: kayit,
        // ponytail: doğrulama akışı henüz yok — antrenör/federasyon onayı sonra
        dogrulama: 'beyan',
        createdAt: serverTimestamp(),
      });
      // Ölçüm değişti → SGD yeniden hesaplanıp herkese açık kayda yazılır,
      // yoksa spor dalı listesi eski puanla sıralar.

      Alert.alert('Kaydedildi', `${spor.name} ölçümün kaydedildi.`, [
        { text: 'Tamam', onPress: () => navigation.goBack() },
      ]);
    } catch (e) {
      Alert.alert('Kaydedilemedi', e.message);
    } finally {
      setSaving(false);
    }
  };

  const guven = GUVEN_ETIKET[spor.guven] || GUVEN_ETIKET.orta;

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />

      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn} accessibilityLabel="Geri">
          <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
        </TouchableOpacity>
        <Text style={s.title}><I name={sporIkonu(spor.name)} size={18} color={renk.metin} /> {spor.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <KlavyeKaydir contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        <View style={[s.badge, { borderColor: guven.color + '55' }]}>
          <Text style={[s.badgeText, { color: guven.color }]}>{guven.text}</Text>
        </View>
        <Text style={s.aileText}>{spor.aileAciklama || AILE_ACIKLAMA[spor.aile]}</Text>

        {spor.uyari && (
          <View style={s.uyariBox}>
            <Text style={s.uyariText}><I name="alert-circle" size={13} color={renk.hata} /> {spor.uyari}</Text>
          </View>
        )}

        {spor.puanSistemi && (
          <View style={s.puanBox}>
            <Text style={s.puanBaslik}>Resmî puan sistemi</Text>
            <Text style={s.puanAd}>{spor.puanSistemi}</Text>
            {spor.puanNotu && <Text style={s.puanNot}>{spor.puanNotu}</Text>}
          </View>
        )}

        {gruplar.map(g => (
          <View key={g.baslik}>
            <Text style={s.sectionTitle}>{g.baslik}</Text>
            {g.alanlar.map(a => (
              <View key={a.key} style={s.field}>
                <View style={s.labelRow}>
                  <Text style={s.label}>{a.label}</Text>
                  <Text style={s.unit}>{a.birim === 'metin' ? '' : a.birim}</Text>
                </View>
                <TextInput
                  style={s.input}
                  placeholder={a.birim === 'metin' ? '—' : '0'}
                  placeholderTextColor={renk.metinSolgun}
                  keyboardType={a.birim === 'metin' ? 'default' : 'decimal-pad'}
                  value={values[a.key] ?? ''}
                  onChangeText={v => set(a.key, v)}
                />
                {a.not && <Text style={s.hint}>{a.not}</Text>}
                {a.yon === 'dusuk' && <Text style={s.hint}>Düşük değer daha iyidir</Text>}
                {a.kaynak === 'oneri' && <Text style={s.hint}>İsteğe bağlı kayıt — resmî ölçü değil, puana girmez</Text>}
                {a.uyari && <Text style={s.uyariText}>Uyarı: {a.uyari}</Text>}
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.6 }]} disabled={saving} onPress={save}>
          {saving ? <ActivityIndicator color={renk.metin} /> : <Text style={s.saveText}>Ölçümü Kaydet</Text>}
        </TouchableOpacity>

        <Text style={s.footer}>
          Girdiğin değerler beyan olarak kaydedilir. Federasyon veya antrenör onayı
          geldiğinde ölçümün doğrulanmış olarak işaretlenir.
        </Text>
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: renk.zemin },
  topbar:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  backBtn:     { width: 36, height: 36, justifyContent: 'center' },
  title:       { color: renk.metin, fontSize: 16, fontWeight: '800' },
  scroll:      { padding: 16, paddingBottom: 60 },
  empty:       { color: renk.metinIkinci, fontSize: 13, textAlign: 'center', marginTop: 40 },

  badge:       { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6 },
  badgeText:   { fontSize: 11, fontWeight: '800' },
  aileText:    { color: renk.metinIkinci, fontSize: 13, lineHeight: 19, marginBottom: 14 },

  uyariBox:    { backgroundColor: 'rgba(232,69,69,0.08)', borderWidth: 1, borderColor: 'rgba(232,69,69,0.3)', borderRadius: 10, padding: 10, marginBottom: 12 },
  uyariText:   { color: renk.hata, fontSize: 13, lineHeight: 18 },

  puanBox:     { backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: renk.cizgi },
  puanBaslik:  { color: renk.metinSolgun, fontSize: 12, fontWeight: '600', marginBottom: 4 },
  puanAd:      { color: renk.metin, fontSize: 15, fontWeight: '700' },
  puanNot:     { color: renk.metinIkinci, fontSize: 13, lineHeight: 18, marginTop: 4 },

  sectionTitle:{ color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 8, marginBottom: 10 },
  field:       { marginBottom: 12 },
  labelRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 4 },
  label:       { color: renk.metin, fontSize: 14, fontWeight: '600' },
  unit:        { color: renk.metinIkinci, fontSize: 13 },
  input:       { backgroundColor: renk.yuzey2, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: renk.metin, fontSize: 16, borderWidth: 1, borderColor: renk.cizgi },
  hint:        { color: renk.metinSolgun, fontSize: 12, marginTop: 4 },

  saveBtn:     { backgroundColor: renk.vurgu, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  saveText:    { color: renk.metin, fontSize: 14, fontWeight: '800' },
  footer:      { color: renk.metinSolgun, fontSize: 12, lineHeight: 17, textAlign: 'center', marginTop: 14 },
});
