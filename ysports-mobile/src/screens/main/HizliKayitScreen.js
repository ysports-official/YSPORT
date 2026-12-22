/** HIZLI KAYIT — "30 metre 4,52, dikey 41" yaz ya da klavyenin mikrofonuyla söyle; tabloyu gör, kaydet, Excel'e aktar. */
import React, { useEffect, useRef, useState } from 'react';
import { Alert, KeyboardAvoidingView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View, Keyboard } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { auth } from '../../services/FirebaseConfig';
import { testKaydet, testKayitlari } from '../../services/SahaTestService';
import { disaridaKalan, notuAyikla } from '../../services/hizliKayit';
import { kayitYap } from '../../services/sahaTestKurallari';
import { testSayfalari } from '../../services/testTablosu';
import { excelKaydet } from '../../services/ExcelService';
import { TESTLER } from '../../data/sahaTestleri';
import { renk } from '../../theme';
import Ikon from '../../theme/Ikon';

const yaz = (n) => String(n).replace('.', ',');

export default function HizliKayitScreen({ navigation }) {
  const uid = auth.currentUser?.uid || '';
  const [not, setNot] = useState('');
  const [satirlar, setSatirlar] = useState(null);   // null: henüz çevrilmedi
  const [atlanan, setAtlanan] = useState([]);
  const [durum, setDurum] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const [kayitlar, setKayitlar] = useState(null);   // null: okunuyor
  const [okunamadi, setOkunamadi] = useState(false);
  const kilit = useRef(false);

  const oku = () => { setOkunamadi(false); testKayitlari(uid).then(setKayitlar).catch((e) => { console.warn('Hızlı kayıt:', e.message); setOkunamadi(true); }); };
  useEffect(oku, [uid]);

  const cevir = () => { Keyboard.dismiss(); setDurum(''); const l = notuAyikla(not); setAtlanan(disaridaKalan(not, l)); setSatirlar(l.map((k, i) => ({ ...k, id: i }))); };
  const tarafSec = (id, taraf) => setSatirlar((l) => l.map((k) => (k.id === id ? { ...k, taraf } : k)));
  const sil = (id) => setSatirlar((l) => l.filter((k) => k.id !== id));
  const eksik = satirlar?.some((k) => k.taraf === null);

  const birKez = async (is) => { if (kilit.current) return; kilit.current = true; setMesgul(true); try { await is(); } finally { kilit.current = false; setMesgul(false); } };
  const kaydet = () => birKez(async () => {
    let n = 0;
    try {
      for (const k of satirlar) {
        // Elle tutulan süre "video" sayılmaz.
        const y = await testKaydet(uid, { ...kayitYap(k.test, { deger: k.deger }, k.taraf), yontem: 'elle' });
        n++; sil(k.id); setKayitlar((l) => l && [...l, y]);
      }
      setSatirlar(null); setNot(''); setDurum(`${n} ölçüm kaydedildi.`);
    } catch (e) { setDurum(`${n} ölçüm kaydedildi, kalanlar kaydedilemedi: ${e.message}`); }
  });
  const aktar = () => birKez(async () => {
    const t = new Date(), iki = (x) => String(x).padStart(2, '0');
    try {
      const ad = await excelKaydet(`YSPORTS_olcumler_${t.getFullYear()}-${iki(t.getMonth() + 1)}-${iki(t.getDate())}.xlsx`, testSayfalari(kayitlar));
      if (ad) Alert.alert('Excel hazır', `${ad} seçtiğin klasöre kaydedildi.`);
    } catch (e) { Alert.alert('Excel kaydedilemedi', e.message); }
  });

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        <Text style={st.baslik}>Hızlı kayıt</Text>
      </View>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={st.ic} keyboardShouldPersistTaps="handled">
          <Text style={st.acik}>Kendi sonuçlarını yaz ya da klavyenin mikrofonuyla söyle.</Text>
          <TextInput style={st.kutu} value={not} onChangeText={(x) => { setNot(x); setSatirlar(null); setDurum(''); }} multiline maxLength={1000} editable={!mesgul}
            placeholder="30 metre 4,52, dikey 41, servis 142" placeholderTextColor={renk.metinSolgun} accessibilityLabel="Ölçüm notu" />
          {!satirlar && <TouchableOpacity style={[st.dugme, !not.trim() && st.kapali]} disabled={!not.trim()} onPress={cevir}><Text style={st.dugmeYazi}>Tabloya çevir</Text></TouchableOpacity>}

          {satirlar?.length === 0 && <Text style={st.bilgi}>Ölçüm bulunamadı. Test adını ve sonucu birlikte yaz: “10 metre 1,98”.</Text>}
          {satirlar?.length > 0 && (
            <>
              <Text style={st.bolum}>Doğru mu?</Text>
              {satirlar.map((k) => (
                <View key={k.id} style={st.satir}>
                  <View style={{ flex: 1 }}>
                    <Text style={st.ad}>{TESTLER[k.test].ad}</Text>
                    {TESTLER[k.test].taraf && (
                      <View style={st.haplar}>
                        {[['sag', 'Sağ'], ['sol', 'Sol']].map(([t, ad]) => (
                          <TouchableOpacity key={t} style={[st.hap, k.taraf === t && st.hapSecili]} onPress={() => tarafSec(k.id, t)} accessibilityRole="radio" accessibilityState={{ selected: k.taraf === t }}>
                            <Text style={[st.hapYazi, k.taraf === t && { color: renk.zemin }]}>{ad}</Text>
                          </TouchableOpacity>
                        ))}
                      </View>
                    )}
                  </View>
                  <Text style={st.deger}>{yaz(k.deger)} {k.birim}</Text>
                  <TouchableOpacity onPress={() => sil(k.id)} disabled={mesgul} hitSlop={12} accessibilityLabel={`${TESTLER[k.test].ad} satırını çıkar`}><Ikon ad="kapat" boyut={22} renkli={renk.metinSolgun} /></TouchableOpacity>
                </View>
              ))}
              {atlanan.length > 0 && <Text style={st.bilgi}>Tabloya girmeyen sayılar: {atlanan.join(' · ')}. Gerekliyse test adını düzeltip yeniden çevir.</Text>}
              {eksik && <Text style={st.bilgi}>Sağ ya da sol tarafı seç.</Text>}
              <TouchableOpacity style={[st.dugme, (eksik || mesgul) && st.kapali]} disabled={eksik || mesgul} onPress={kaydet}><Text style={st.dugmeYazi}>{mesgul ? 'Kaydediliyor…' : 'Kaydet'}</Text></TouchableOpacity>
            </>
          )}
          {!!durum && <Text style={st.bilgi}>{durum}</Text>}

          <Text style={st.bolum}>Excel</Text>
          {okunamadi
            ? <TouchableOpacity onPress={oku}><Text style={st.bilgi}>Kayıtların okunamadı. Yeniden denemek için dokun.</Text></TouchableOpacity>
            : kayitlar?.length === 0 ? <Text style={st.acik}>Kaydettiğin saha testleri burada Excel dosyasına dönüşür.</Text>
              : <TouchableOpacity style={[st.dugme, st.ikincil, (!kayitlar || mesgul) && st.kapali]} disabled={!kayitlar || mesgul} onPress={aktar}><Text style={st.dugmeYazi}>{kayitlar ? `Excel'e aktar · ${kayitlar.length} ölçüm` : 'Okunuyor…'}</Text></TouchableOpacity>}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 12, paddingVertical: 12 },
  baslik: { color: renk.metin, fontSize: 20, fontWeight: '800', flex: 1 },
  ic: { padding: 16, paddingBottom: 40 },
  acik: { color: renk.metinIkinci, fontSize: 15, lineHeight: 22 },
  kutu: { backgroundColor: renk.yuzey2, color: renk.metin, borderRadius: 12, padding: 14, fontSize: 17, lineHeight: 24, minHeight: 110, textAlignVertical: 'top', marginTop: 12 },
  dugme: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 14, alignItems: 'center', marginTop: 14 },
  ikincil: { backgroundColor: renk.yuzey2, marginTop: 4 },
  kapali: { opacity: 0.45 },
  dugmeYazi: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 26, marginBottom: 6 },
  satir: { flexDirection: 'row', alignItems: 'center', gap: 14, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  ad: { color: renk.metin, fontSize: 16, fontWeight: '600' },
  deger: { color: renk.metin, fontSize: 18, fontWeight: '800' },
  bilgi: { color: renk.metinIkinci, fontSize: 14, lineHeight: 20, marginTop: 12 },
  haplar: { flexDirection: 'row', gap: 8, marginTop: 8 },
  hap: { backgroundColor: renk.yuzey2, borderRadius: 999, paddingHorizontal: 18, paddingVertical: 8 },
  hapSecili: { backgroundColor: renk.metin },
  hapYazi: { color: renk.metin, fontSize: 14, fontWeight: '700' },
});
