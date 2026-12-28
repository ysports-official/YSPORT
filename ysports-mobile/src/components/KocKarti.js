/** İl temsilcisinin haftalık koçu: kayıtları okur, planı yapar, ilerlemeyi kendi sayar (services/kocAjani.js). */
import React, { useCallback, useState } from 'react';
import { Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import { collection, doc, getDocFromServer, getDocsFromServer, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { ISLER, ilerle, kocMesaji, raporMetni } from '../services/kocAjani';
import { denetimSayilari, temsilciDenetle } from '../services/temsilciDenetimi';
import { bugun, goster, st } from './MuhasebeParca';
import { renk } from '../theme';

/** Yalnız sunucudan okur: çevrimdışı boş liste "iş kalmadı" sanılır ve koç yanlış öğrenirdi. */
async function oku(uid) {
  const [t, o] = await Promise.all([getDocFromServer(doc(db, 'ilTemsilcileri', uid)), getDocFromServer(doc(db, 'kocOzet', uid))]);
  const k = t.data() || {}, il = k.il;
  if (k.onayli !== true || !il) return { bekle: !il ? 'Panelinden görev ilini gir. Yönetici hesabını onaylayınca haftalık planın hazır olur.' : 'Yönetici hesabını onaylayınca haftalık planın hazır olur.' };
  const al = (kol, alan, n) => getDocsFromServer(query(collection(db, kol), where(alan, '==', il), limit(n))).then((s) => s.docs.map((d) => ({ ...d.data(), id: d.id })));
  const [a, b, adaylar, duyurular, kulupler] = await Promise.all([al('sporcular', 'sehir', 300), al('sporcular', 'il', 300), al('pendingAthletes', 'il', 300), al('duyurular', 'il', 300), al('kulupler', 'sehir', 300)]);
  // Yöneticinin son mesajı; okunamazsa plan yine açılır.
  const not = await getDocFromServer(doc(db, 'temsilciDestek', uid)).then((s) => s.data() || null, () => null);
  return { ad: k.ad || '', il, not, ozet: o.data() || null, ham: { sporcular: [...new Map([...a, ...b].map((s) => [s.id, s])).values()], adaylar, duyurular, kulup: kulupler.length } };
}
const denetle = (uid, ham) => temsilciDenetle({ ...ham, uid });
const kaydet = (uid, o, ham) => setDoc(doc(db, 'kocOzet', uid), { ...o, denetim: denetimSayilari(denetle(uid, ham)), at: serverTimestamp() });

/** v: null yükleniyor · { hata } · { bekle } · { o, ham, ad } */
export function useKoc(uid) {
  const [v, setV] = useState(null);
  const yukle = useCallback(async () => {
    try {
      const x = await oku(uid);
      if (x.bekle) return setV(x);
      const o = ilerle(x.ozet, x.ham, uid, x.il, bugun());
      setV({ ...x, o, bulgular: denetle(uid, x.ham) });
      await kaydet(uid, o, x.ham);
    } catch (e) { console.warn('koç:', e.message); setV((s) => (s?.o ? s : { hata: true })); }
    return undefined;
  }, [uid]);
  const etkinlik = async () => {
    const o = ilerle({ ...v.o, etkinlikler: [...new Set([...v.o.etkinlikler, bugun()])] }, v.ham, uid, v.il, bugun());
    try { await kaydet(uid, o, v.ham); setV({ ...v, o }); } catch { Alert.alert('Kaydedilemedi', 'Bağlantını kontrol edip yeniden dene.'); }
  };
  return { v, yukle, etkinlik };
}

export default function KocKarti({ koc, uid, sor }) {
  const { v, yukle, etkinlik } = koc;
  if (!v) return <View style={st.kart}><Text style={st.solgun}>Haftalık planın hazırlanıyor…</Text></View>;
  if (v.hata) return <TouchableOpacity style={st.kart} onPress={yukle}><Text style={st.uyari}>Haftalık planın açılamadı. İnternetini kontrol et, yeniden denemek için dokun.</Text></TouchableOpacity>;
  if (v.bekle) return <View style={st.kart}><Text style={st.metin}>{v.bekle}</Text></View>;
  const { o, not } = v, bugunVar = o.etkinlikler.includes(bugun());
  return (
    <View style={st.kart}>
      {!!not?.mesaj && <View style={{ gap: 4, borderLeftWidth: 3, borderLeftColor: renk.vurgu, paddingLeft: 10 }}>
        <Text style={[st.metin, { fontWeight: '700' }]}>Yöneticinden mesaj · {goster(not.gecmis.at(-1).gun)}</Text>
        <Text style={[st.metin, { lineHeight: 21 }]}>{not.mesaj}</Text>
      </View>}
      <Text style={st.bolum}>Bu haftaki planın</Text>
      <Text style={[st.metin, { lineHeight: 21 }]}>{kocMesaji(o, v.ad)}</Text>
      {o.hedefler.map((h) => {
        const bitti = h.biten >= h.hedef;
        return (
          <TouchableOpacity key={h.tip} style={{ gap: 6 }} disabled={!sor} onPress={() => sor?.(ISLER[h.tip].bilgi)} accessibilityRole="button">
            <View style={st.satir}>
              <Text style={[st.metin, { flex: 1, fontWeight: '700' }]}>{ISLER[h.tip].ad(h.hedef)}</Text>
              <Text style={[st.metin, { color: bitti ? renk.basari : renk.metinIkinci }]}>{bitti ? 'Bitti' : `${h.biten}/${h.hedef}`}</Text>
            </View>
            <View style={{ height: 4, borderRadius: 2, backgroundColor: renk.yuzey2 }}><View style={{ height: 4, borderRadius: 2, width: `${(h.biten / h.hedef) * 100}%`, backgroundColor: bitti ? renk.basari : renk.vurgu }} /></View>
            {!bitti && <Text style={st.solgun}>{ISLER[h.tip].nasil}</Text>}
          </TouchableOpacity>
        );
      })}
      <View style={st.sira}>
        <TouchableOpacity style={[st.dugme, st.ikincil, bugunVar && { opacity: 0.5 }]} disabled={bugunVar}
          onPress={() => Alert.alert('Etkinlik yaptın mı?', 'Bugün bir seçme ya da tanıtım günü yaptıysan kaydedelim.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Evet, yaptım', onPress: etkinlik }])}>
          <Text style={st.dugmeYazi}>{bugunVar ? 'Etkinlik kaydedildi' : 'Etkinlik yaptım'}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[st.dugme, st.ikincil]} onPress={() => Share.share({ message: raporMetni(o, v.ham, uid, bugun()) }).catch(() => {})}>
          <Text style={st.dugmeYazi}>Aylık raporu paylaş</Text>
        </TouchableOpacity>
      </View>
      <Text style={st.solgun}>Bunlar öneridir. İlerleme kayıtlardan sayılır. Yönetici bu sayıları görür, sporcu adı gitmez.</Text>
    </View>
  );
}

/** Temsilcinin denetçisi: işini kayıtlardan kontrol eder, hatayı ve doğrusunu gösterir. */
export function DenetciKarti({ koc, navigation }) {
  const b = koc.v?.bulgular;
  if (!b) return null;
  return (
    <View style={[st.kart, { marginTop: 10 }]}>
      <Text style={st.bolum}>Denetçin</Text>
      {!b.length && <Text style={st.metin}>İşlerini kontrol ettim, düzeltilecek bir şey bulmadım.</Text>}
      {b.map((x) => (
        <View key={x.kod} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: x.seviye === 'hata' ? renk.hata : renk.uyari, paddingLeft: 10 }}>
          <Text style={[st.metin, { fontWeight: '700' }]}>{x.baslik}</Text>
          {x.yerler.slice(0, 5).map((y, i) => (x.idler[i]
            ? <TouchableOpacity key={i} hitSlop={6} style={{ minHeight: 32, justifyContent: 'center' }} onPress={() => navigation.navigate('SporcuYolu', { sporcuUid: x.idler[i], rol: 'temsilci' })}><Text style={[st.metin, { color: renk.vurgu }]}>{y}</Text></TouchableOpacity>
            : <Text key={i} style={st.metin}>{y}</Text>))}
          {x.yerler.length > 5 && <Text style={st.solgun}>ve {x.yerler.length - 5} tane daha</Text>}
          <Text style={st.solgun}>{x.yap}</Text>
        </View>
      ))}
      <Text style={st.solgun}>Yönetici yalnız sayıları görür, sporcu adı gitmez.</Text>
    </View>
  );
}
