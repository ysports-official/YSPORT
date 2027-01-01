/**
 * YARDIMCI (Destek) — kullanıcının rolüne göre cevap veren ajan (services/cevapAjani.js). Sohbet KAYDEDİLMEZ.
 * Ajan bilmezse ya da konu para/hukuk ise soru, kişi dokununca destekSorulari'na gider; cevabı yönetici yazar, burada görünür.
 */
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Alert, KeyboardAvoidingView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDoc, query, where, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { db, auth } from '../../services/FirebaseConfig';
import { bilgiListesi, cevapla, ornekler } from '../../services/cevapAjani';
import { dalSorusuMu, secimBul } from '../../services/anindaOgrenme';
import useAnindaOgrenme, { soruGonder } from '../../components/useAnindaOgrenme';
import { durumMetni, planMetni } from '../../services/kocAjani';
import KocKarti, { useKoc } from '../../components/KocKarti';
import { renk } from '../../theme';
import PanelBaslik from '../../components/PanelBaslik';
import OnayliDugme from '../../components/OnayliDugme';
import { soruGeriCek } from '../../services/GeriAlma';

const KOC = { plan: (o) => planMetni(o), durum: (o) => durumMetni(o), rapor: () => 'Rapor taslağın hazır. Yukarıdaki plan kartında "Aylık raporu paylaş"a dokun, sonuna notlarını ekleyip yöneticiye gönder.' };

export default function DestekScreen({ navigation, route }) {
  const uid = auth.currentUser?.uid || '';
  const [rol, setRol] = useState(route?.params?.role || '');
  const { ogrenilen: hepsi, secimler, secti } = useAnindaOgrenme();
  const ogrenilen = useMemo(() => hepsi.filter((b) => !dalSorusuMu(b.soru)), [hepsi]);   // dal soruları dal ajanınındır
  const [sohbet, setSohbet] = useState([]);   // { no, soru, c, gonderildi, oy }
  const [soru, setSoru] = useState('');
  const [liste, setListe] = useState([]);
  const [okunamadi, setOkunamadi] = useState(false);
  const koc = useKoc(uid);
  const kaydir = useRef(null), sonY = useRef(0);

  useEffect(() => { if (!rol && uid) getDoc(doc(db, 'users', uid)).then((s) => setRol(s.data()?.role || 'sporcu')).catch(() => setRol('sporcu')); }, [rol, uid]);
  useEffect(() => { if (rol === 'temsilci' && uid) koc.yukle(); }, [rol, uid]);
  useEffect(() => {
    if (!uid) return undefined;
    return onSnapshot(query(collection(db, 'destekSorulari'), where('uid', '==', uid)), (s) => {
      const l = s.docs.map((d) => ({ id: d.id, ...d.data() }));
      l.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));
      setListe(l); setOkunamadi(false);
    }, () => setOkunamadi(true));
  }, [uid]);

  const ekle = (metin, c) => {
    if (c.koc) c = { ...c, metin: koc.v?.o ? KOC[c.koc](koc.v.o) : koc.v?.bekle || 'Haftalık planın henüz açılmadı. Biraz sonra yeniden sor.' };
    setSohbet((l) => [...l, { no: l.length, soru: metin, c }]);
  };
  const sor = useCallback((metin) => {
    const m = metin.trim().slice(0, 2000);
    if (!m) return;
    const c = cevapla(rol, m, ogrenilen);
    ekle(m, bilgi(secimBul(secimler, rol, m, c)) || c); setSoru('');
  }, [rol, ogrenilen, secimler, koc.v]);
  const bilgi = (id) => { const b = id && bilgiListesi(rol, ogrenilen).find((x) => x.id === id); return b ? { tur: 'cevap', id: b.id, soru: b.soru, metin: b.c, git: b.git, koc: b.koc, sor: true } : null; };
  const bilgiSor = (id, asil) => { const c = bilgi(id); if (!c) return; if (asil) secti(rol, asil, id); ekle(c.soru, c); };

  const degis = (no, ek) => setSohbet((l) => l.map((x) => (x.no === no ? { ...x, ...ek } : x)));
  const yoneticiye = async (x) => {
    degis(x.no, { gonderildi: 'gidiyor' });
    try {
      await soruGonder(x.soru, rol);
      degis(x.no, { gonderildi: 'tamam' });
    } catch { degis(x.no, { gonderildi: null }); Alert.alert('Gönderilemedi', 'Bağlantını kontrol edip yeniden dene.'); }
  };
  const oyVer = (x, iyi) => { degis(x.no, { oy: iyi }); setDoc(doc(db, 'ajanGeri', `${uid}_${x.c.id}`), { uid, bilgi: x.c.id, iyi, at: serverTimestamp() }).catch((e) => console.warn('oy:', e.message)); };
  const git = (g) => (g.sekme ? navigation.navigate(g.sekme, { screen: g.ekran, params: { role: rol, uid }, initial: false }) : navigation.navigate(g.ekran, { role: rol, uid }));

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik={rol === 'temsilci' ? 'Koçun' : 'Yardımcın'} navigation={navigation} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView ref={kaydir} keyboardShouldPersistTaps="handled" contentContainerStyle={{ padding: 16, gap: 12 }}>
          {rol === 'temsilci' && <KocKarti koc={koc} uid={uid} sor={bilgiSor} />}
          {!!rol && !sohbet.length && (
            <View style={{ gap: 8 }}>
              <Text style={st.baslik}>Ne öğrenmek istiyorsun?</Text>
              {ornekler(rol, ogrenilen).map((o) => (
                <TouchableOpacity key={o.id} style={st.ornek} onPress={() => bilgiSor(o.id)}><Text style={st.metin}>{o.soru}</Text></TouchableOpacity>
              ))}
            </View>
          )}
          {sohbet.map((x) => (
            <View key={x.no} style={{ gap: 8 }} onLayout={(e) => { if (x.no === sohbet.length - 1 && e.nativeEvent.layout.y !== sonY.current) { sonY.current = e.nativeEvent.layout.y; kaydir.current?.scrollTo({ y: sonY.current - 12, animated: true }); } }}>
              <View style={st.benim}><Text style={st.metin}>{x.soru}</Text></View>
              <View style={[st.kart, x.c.tur === 'acil' && { borderColor: renk.hata }]}>
                <Text style={st.cevap}>{x.c.metin}</Text>
                {(x.c.secenek || []).map((s) => <TouchableOpacity key={s.id} style={st.ornek} onPress={() => bilgiSor(s.id, x.soru)}><Text style={st.metin}>{s.soru}</Text></TouchableOpacity>)}
                {!!x.c.git && <TouchableOpacity style={st.btn} onPress={() => git(x.c.git)}><Text style={st.btnYazi}>{x.c.git.yazi}</Text></TouchableOpacity>}
                {x.c.sor && (
                  <View style={st.sira}>
                    {x.c.tur === 'cevap' && !x.c.koc && (x.oy === undefined ? <>
                      <TouchableOpacity hitSlop={8} style={st.kucuk} onPress={() => oyVer(x, true)}><Text style={st.kucukYazi}>İşime yaradı</Text></TouchableOpacity>
                      <TouchableOpacity hitSlop={8} style={st.kucuk} onPress={() => oyVer(x, false)}><Text style={st.kucukYazi}>Yaramadı</Text></TouchableOpacity>
                    </> : <Text style={st.solgun}>{x.oy ? 'Teşekkürler.' : 'Teşekkürler. Yöneticiye sorabilirsin.'}</Text>)}
                    {x.gonderildi === 'tamam' ? <Text style={st.solgun}>Yöneticiye gitti. Cevap aşağıda, Soruların bölümünde görünecek.</Text>
                      : rol !== 'admin' && <TouchableOpacity hitSlop={8} style={[st.kucuk, x.c.tur !== 'cevap' && st.vurgulu]} disabled={!!x.gonderildi} onPress={() => yoneticiye(x)}><Text style={st.kucukYazi}>{x.gonderildi ? 'Gönderiliyor…' : 'Yöneticiye sor'}</Text></TouchableOpacity>}
                  </View>
                )}
              </View>
            </View>
          ))}

          {(liste.length > 0 || okunamadi) && <Text style={[st.baslik, { marginTop: 12 }]}>Soruların</Text>}
          {okunamadi && <Text style={st.solgun}>Soruların şu an açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
          {liste.map((q) => (
            <View key={q.id} style={st.kart}>
              <Text style={st.metin}>{q.soru}</Text>
              <Text style={q.cevap ? st.yanit : st.solgun}>{q.cevap || 'Yöneticinin cevabı bekleniyor'}</Text>
              {!q.cevap && <OnayliDugme yazi="Geri çek" tus="Geri çek" baslik="Geri çekilsin mi?" metin="Yönetici bunu artık görmez. Yeniden sorabilirsin." is={() => soruGeriCek(q.id)} />}
            </View>
          ))}
        </ScrollView>
        <View style={st.alt}>
          <TextInput style={st.inp} multiline maxLength={2000} value={soru} onChangeText={setSoru} accessibilityLabel="Sorun"
            placeholder="Sorunu yaz" placeholderTextColor={renk.metinSolgun} />
          <TouchableOpacity style={[st.gonder, (!soru.trim() || !rol) && { opacity: 0.5 }]} disabled={!soru.trim() || !rol} onPress={() => sor(soru)}>
            <Text style={st.btnYazi}>Sor</Text>
          </TouchableOpacity>
        </View>
        <Text style={st.dip}>Cevaplar otomatiktir, sohbet kaydedilmez. Seçtiğin konular yalnız bu telefonda hatırlanır. Şifre ve sağlık bilgisi yazma.</Text>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  baslik: { color: renk.metin, fontSize: 17, fontWeight: '700' },
  metin: { color: renk.metin, fontSize: 15, lineHeight: 21 },
  solgun: { color: renk.metinIkinci, fontSize: 13, flexShrink: 1 },
  cevap: { color: renk.metin, fontSize: 16, lineHeight: 23 },
  yanit: { color: renk.basari, fontSize: 15, lineHeight: 21, marginTop: 8 },
  benim: { alignSelf: 'flex-end', maxWidth: '85%', backgroundColor: renk.vurguSis, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10 },
  kart: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 14, borderWidth: 1, borderColor: renk.cizgi, gap: 10 },
  ornek: { backgroundColor: renk.yuzey2, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12 },
  sira: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' },
  kucuk: { borderRadius: 10, borderWidth: 1, borderColor: renk.cizgi, paddingHorizontal: 12, paddingVertical: 9 },
  vurgulu: { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  kucukYazi: { color: renk.metin, fontSize: 14, fontWeight: '600' },
  btn: { backgroundColor: renk.vurgu, borderRadius: 10, padding: 12, alignItems: 'center' },
  btnYazi: { color: renk.metin, fontWeight: '700', fontSize: 15 },
  alt: { flexDirection: 'row', gap: 8, alignItems: 'flex-end', paddingHorizontal: 12, paddingTop: 8, borderTopWidth: 1, borderTopColor: renk.cizgi },
  inp: { flex: 1, minHeight: 46, maxHeight: 120, borderWidth: 1, borderColor: renk.cizgi, borderRadius: 12, color: renk.metin, paddingHorizontal: 14, paddingVertical: 11, fontSize: 16, backgroundColor: renk.yuzey },
  gonder: { height: 46, paddingHorizontal: 20, borderRadius: 12, backgroundColor: renk.vurgu, alignItems: 'center', justifyContent: 'center' },
  dip: { color: renk.metinIkinci, fontSize: 12, textAlign: 'center', paddingHorizontal: 12, paddingVertical: 8 },
});
