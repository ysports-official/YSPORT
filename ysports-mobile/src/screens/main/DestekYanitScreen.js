/**
 * DESTEK SORULARI (yönetici) — soruları okur, cevap yazar; cevap kişinin Destek sayfasında görünür.
 * Sunucu gerekmez. Taslak cevapAjani'ndan gelir ve kendiliğinden GÖNDERİLMEZ.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, limit, onSnapshot, orderBy, query, serverTimestamp, updateDoc } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { ROLLER } from '../../services/cevapAjani';
import { dalSorusuMu } from '../../services/anindaOgrenme';
import { taslak as taslakBul } from '../../services/ajanDenetimi';
import { talepMi } from '../../services/sponsorPaketleri';
import OgretForm from '../../components/OgretForm';
import { renk } from '../../theme';
import PanelBaslik from '../../components/PanelBaslik';

const tarih = (t) => t?.toDate?.().toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) || '';

function Soru({ q, kisi, bilgiler, ogret, setOgret }) {
  const ogrendi = bilgiler.some((b) => b.id === q.id && b.durum === 'acik');
  const [metin, setMetin] = useState(null);   // null: kapalı
  const [mesgul, setMesgul] = useState(false);
  const talep = talepMi(q.soru);   // kişiye özel: taslak yazılmaz, ajana öğretilmez
  const taslak = q.cevap || talep ? '' : taslakBul(q.rol || 'sporcu', q.soru, bilgiler);

  const gonder = async () => {
    const cevap = metin.trim();
    if (!cevap) return;
    setMesgul(true);
    if (!ogrendi && !talep) setOgret(true);   // cevap yazılmışken ajan da öğrensin: form dolu açılır. Gönderince kart yer değiştirdiği için sayfada tutulur
    try {
      await updateDoc(doc(db, 'destekSorulari', q.id), { cevap, cevaplandi: true, cevapTarihi: serverTimestamp() });
      setMetin(null);
    } catch (e) {
      Alert.alert('Cevap gönderilemedi', e.code === 'permission-denied' ? 'Bu işlem için yönetici izni gerekiyor.' : 'Bağlantını kontrol edip yeniden dene.');
    }
    setMesgul(false);
  };

  return (
    <View style={st.kart}>
      <Text style={st.solgun}>{[ROLLER[q.rol], kisi, tarih(q.createdAt)].filter(Boolean).join(' · ')}</Text>
      <Text style={st.metin}>{q.soru}</Text>
      {!!q.cevap && metin === null && <Text style={st.cevap}>{q.cevap}</Text>}
      {!!q.cevap && metin === null && !talep && (ogret
        ? <OgretForm ilk={{ id: q.id, soru: q.soru.slice(0, 200), cevap: q.cevap.slice(0, 1000), roller: dalSorusuMu(q.soru) ? Object.keys(ROLLER) : ROLLER[q.rol] ? [q.rol] : [] }} bilgiler={bilgiler} kapat={() => setOgret(false)} />
        : ogrendi ? <Text style={st.solgun}>Ajan bu cevabı biliyor, aynı soruya kendisi cevap verir.</Text>
          : <TouchableOpacity style={st.dugme} onPress={() => setOgret(true)}><Text style={st.dugmeYazi}>Ajana öğret</Text></TouchableOpacity>)}
      {metin === null ? (
        <TouchableOpacity style={[st.dugme, !!q.cevap && st.ikincil]} onPress={() => setMetin(q.cevap || taslak)}>
          <Text style={st.dugmeYazi}>{q.cevap ? 'Cevabı düzelt' : 'Cevapla'}</Text>
        </TouchableOpacity>
      ) : (
        <>
          {!!taslak && <Text style={st.solgun}>Hazır taslak yazıldı. Göndermeden önce oku, gerekirse değiştir.</Text>}
          <TextInput style={st.girdi} multiline autoFocus maxLength={2000} value={metin} onChangeText={setMetin}
            placeholder="Cevabını yaz" placeholderTextColor={renk.metinSolgun} />
          <View style={st.sira}>
            <TouchableOpacity style={[st.dugme, st.ikincil, { flex: 1 }]} disabled={mesgul} onPress={() => setMetin(null)}><Text style={st.dugmeYazi}>Vazgeç</Text></TouchableOpacity>
            <TouchableOpacity style={[st.dugme, { flex: 1 }, (!metin.trim() || mesgul) && { opacity: 0.5 }]} disabled={!metin.trim() || mesgul} onPress={gonder}>
              <Text style={st.dugmeYazi}>{mesgul ? 'Gönderiliyor…' : 'Gönder'}</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}

export default function DestekYanitScreen({ navigation }) {
  const [liste, setListe] = useState(null);
  const [hata, setHata] = useState(false);
  const [kisiler, setKisiler] = useState({});
  const [bilgiler, setBilgiler] = useState([]);
  const [ogretilen, setOgretilen] = useState(null);   // öğretme formu açık olan soru
  useEffect(() => onSnapshot(collection(db, 'ajanBilgi'), (s) => setBilgiler(s.docs.map((d) => ({ ...d.data(), id: d.id }))), () => {}), []);

  // ponytail: son 200 soru; daha fazlası gerekirse sayfalama eklenir.
  useEffect(() => onSnapshot(query(collection(db, 'destekSorulari'), orderBy('createdAt', 'desc'), limit(200)),
    (s) => { setListe(s.docs.map((d) => ({ id: d.id, ...d.data() }))); setHata(false); },
    () => { setHata(true); setListe([]); }), []);

  useEffect(() => {
    const yeni = [...new Set((liste || []).map((q) => q.uid))].filter((u) => u && !(u in kisiler));
    if (!yeni.length) return;
    Promise.all(yeni.map((u) => getDoc(doc(db, 'users', u)).then((d) => {
      const k = d.data() || {};
      return [u, [k.ad, k.soyad].filter(Boolean).join(' ') || k.fullName || k.displayName || ''];
    }).catch(() => [u, '']))).then((l) => setKisiler((o) => ({ ...o, ...Object.fromEntries(l) })));
  }, [liste]);

  const bekleyen = (liste || []).filter((q) => !q.cevap), biten = (liste || []).filter((q) => q.cevap);
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Destek soruları" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {liste === null && <ActivityIndicator color={renk.vurgu} />}
        {hata && <Text style={st.uyari}>Sorular açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {liste && !hata && <Text style={st.bolum}>{bekleyen.length ? `Cevap bekleyen (${bekleyen.length})` : 'Cevap bekleyen soru yok'}</Text>}
        {bekleyen.map((q) => <Soru key={q.id} q={q} kisi={kisiler[q.uid]} bilgiler={bilgiler} ogret={ogretilen === q.id} setOgret={(v) => setOgretilen(v ? q.id : null)} />)}
        {biten.length > 0 && <Text style={st.bolum}>Cevaplananlar</Text>}
        {biten.map((q) => <Soru key={q.id} q={q} kisi={kisiler[q.uid]} bilgiler={bilgiler} ogret={ogretilen === q.id} setOgret={(v) => setOgretilen(v ? q.id : null)} />)}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ic: { padding: 16, gap: 12, paddingBottom: 60 },
  bolum: { color: renk.metin, fontSize: 17, fontWeight: '700' },
  kart: { backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, gap: 8, borderWidth: 1, borderColor: renk.cizgi },
  metin: { color: renk.metin, fontSize: 15, lineHeight: 21 },
  solgun: { color: renk.metinIkinci, fontSize: 13 },
  cevap: { color: renk.basari, fontSize: 14, lineHeight: 20 },
  uyari: { color: renk.uyari, fontSize: 14 },
  girdi: { backgroundColor: renk.zemin, color: renk.metin, borderRadius: 10, borderWidth: 1, borderColor: renk.cizgi, padding: 10, minHeight: 90, textAlignVertical: 'top' },
  sira: { flexDirection: 'row', gap: 10 },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 10, padding: 12, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontWeight: '700' },
});
