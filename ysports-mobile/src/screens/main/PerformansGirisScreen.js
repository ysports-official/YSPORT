import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, StatusBar, Alert, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { sporBul, formAlanlari, AILE_ACIKLAMA } from '../../data/sportsCatalog';
import { collection as coll, getDocs, doc as fdoc, getDoc } from 'firebase/firestore';
import { sgdHesapla } from '../../services/SgdService';
import { sgdKaydet } from '../../services/SgdSync';

/**
 * Spor dalına göre değişen performans giriş formu.
 * Alanlar sportsCatalog.js'ten gelir — o dosya data/build_catalog.py tarafından
 * üretilir, elle düzenlenmez. 64 dal için 64 ekran yok, tek ekran + konfigürasyon.
 *
 * Kayıt: sporcular/{uid}/performans/{docId}
 */

/** Tüm performans kayıtlarını okuyup SGD'yi yeniden yazar. */
async function guncelleSgd(uid) {
  try {
    const [perfSnap, userSnap] = await Promise.all([
      getDocs(coll(db, 'sporcular', uid, 'performans')),
      getDoc(fdoc(db, 'users', uid)),
    ]);
    const sirali = perfSnap.docs
      .map(d => d.data())
      .sort((a, b) => (a.createdAt?.toDate?.() ?? 0) - (b.createdAt?.toDate?.() ?? 0));
    const olcumler = {};
    for (const d of sirali) {
      for (const [k, v] of Object.entries(d.olcumler || {})) {
        if (typeof v === 'number') olcumler[k] = v;
      }
    }
    const u = userSnap.exists() ? userSnap.data() : {};
    await sgdKaydet(uid, sgdHesapla(olcumler, {
      yas: Number(u.yas) || 0,
      cinsiyet: u.cinsiyet,
      boyCm: Number(u.boyCm) || 0,
      tahminiEriskinBoyCm: Number(u.tahminiEriskinBoyCm) || 0,
    }));
  } catch (e) {
    console.warn('[SGD guncelleme]', e.message);
  }
}

const GUVEN_ETIKET = {
  yuksek: { text: 'Doğrulanabilir veri',      color: '#00b97a' },
  orta:   { text: 'Kısmen doğrulanabilir',    color: '#c9a227' },
  dusuk:  { text: 'Sıralamada kullanılmaz',   color: '#e84545' },
};

export default function PerformansGirisScreen({ navigation, route }) {
  const uid    = route?.params?.uid || '';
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
      await guncelleSgd(uid);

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
      <StatusBar barStyle="light-content" backgroundColor="#090b11" />

      <View style={s.topbar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
          <Text style={s.backText}>‹</Text>
        </TouchableOpacity>
        <Text style={s.title}>{spor.icon} {spor.name}</Text>
        <View style={{ width: 36 }} />
      </View>

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>

        <View style={[s.badge, { borderColor: guven.color + '55' }]}>
          <Text style={[s.badgeText, { color: guven.color }]}>{guven.text}</Text>
        </View>
        <Text style={s.aileText}>{AILE_ACIKLAMA[spor.aile]}</Text>

        {spor.uyari && (
          <View style={s.uyariBox}>
            <Text style={s.uyariText}>⚠️ {spor.uyari}</Text>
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
            <Text style={s.sectionTitle}>{g.baslik.toUpperCase()}</Text>
            {g.alanlar.map(a => (
              <View key={a.key} style={s.field}>
                <View style={s.labelRow}>
                  <Text style={s.label}>{a.label}</Text>
                  <Text style={s.unit}>{a.birim}</Text>
                </View>
                <TextInput
                  style={s.input}
                  placeholder={a.birim === 'metin' ? '—' : '0'}
                  placeholderTextColor="#2a3a5a"
                  keyboardType={a.birim === 'metin' ? 'default' : 'decimal-pad'}
                  value={values[a.key] ?? ''}
                  onChangeText={v => set(a.key, v)}
                />
                {a.not && <Text style={s.hint}>{a.not}</Text>}
                {a.yon === 'dusuk' && <Text style={s.hint}>Düşük değer daha iyidir</Text>}
              </View>
            ))}
          </View>
        ))}

        <TouchableOpacity style={[s.saveBtn, saving && { opacity: 0.6 }]} disabled={saving} onPress={save}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={s.saveText}>Ölçümü Kaydet</Text>}
        </TouchableOpacity>

        <Text style={s.footer}>
          Girdiğin değerler beyan olarak kaydedilir. Federasyon veya antrenör onayı
          geldiğinde ölçümün doğrulanmış olarak işaretlenir.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:        { flex: 1, backgroundColor: '#090b11' },
  topbar:      { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: '#1e2d4a' },
  backBtn:     { width: 36, height: 36, justifyContent: 'center' },
  backText:    { color: '#fff', fontSize: 28, lineHeight: 32 },
  title:       { color: '#fff', fontSize: 16, fontWeight: '800' },
  scroll:      { padding: 16, paddingBottom: 60 },
  empty:       { color: '#8ba8d4', fontSize: 13, textAlign: 'center', marginTop: 40 },

  badge:       { alignSelf: 'flex-start', borderWidth: 1, borderRadius: 8, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6 },
  badgeText:   { fontSize: 10, fontWeight: '800' },
  aileText:    { color: '#4a6fa5', fontSize: 11, lineHeight: 16, marginBottom: 14 },

  uyariBox:    { backgroundColor: 'rgba(232,69,69,0.08)', borderWidth: 1, borderColor: 'rgba(232,69,69,0.3)', borderRadius: 10, padding: 10, marginBottom: 12 },
  uyariText:   { color: '#ff8b8b', fontSize: 11, lineHeight: 16 },

  puanBox:     { backgroundColor: '#161d2e', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: '#1e2d4a' },
  puanBaslik:  { color: '#4a6fa5', fontSize: 9, fontWeight: '700', letterSpacing: 1.5, marginBottom: 4 },
  puanAd:      { color: '#a78bfa', fontSize: 12, fontWeight: '700' },
  puanNot:     { color: '#8ba8d4', fontSize: 10, lineHeight: 15, marginTop: 4 },

  sectionTitle:{ color: '#4a6fa5', fontSize: 10, fontWeight: '700', letterSpacing: 2, marginTop: 8, marginBottom: 10 },
  field:       { marginBottom: 12 },
  labelRow:    { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 4 },
  label:       { color: '#fff', fontSize: 12, fontWeight: '600' },
  unit:        { color: '#4a6fa5', fontSize: 10 },
  input:       { backgroundColor: '#0d1117', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, color: '#fff', fontSize: 13, borderWidth: 1, borderColor: '#1e2d4a' },
  hint:        { color: '#4a6fa5', fontSize: 9, marginTop: 3 },

  saveBtn:     { backgroundColor: '#1a4fff', borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 12 },
  saveText:    { color: '#fff', fontSize: 14, fontWeight: '800' },
  footer:      { color: '#4a6fa5', fontSize: 10, lineHeight: 15, textAlign: 'center', marginTop: 14 },
});
