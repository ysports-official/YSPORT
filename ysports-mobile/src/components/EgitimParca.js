/** Kulübün yoklaması ve kulüp/federasyonun toplu yönlendirmesi. Kayıt: {kol}/{uid}/egitim/durum — yalnız kurumun kendisi okur. */
import React, { useCallback, useState } from 'react';
import { Alert, Text, TouchableOpacity, View } from 'react-native';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { doc, getDocFromServer, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../services/FirebaseConfig';
import { adi, yoklamaEkle } from '../services/kurumAjani';
import { KONULAR } from '../services/sporcuYolu';
import { HedefGonder } from './YolParca';
import { Dugme, bugun, goster, st } from './MuhasebeParca';
import { renk } from '../theme';

/** d: null okunmadı (üstüne yazılmaz) */
export function useEgitim(kol, uid) {
  const [d, setD] = useState(null);
  const yukle = useCallback(async () => { if (uid) try { setD((await getDocFromServer(doc(db, kol, uid, 'egitim', 'durum'))).data() || {}); } catch (e) { console.warn('egitim:', e.message); } }, [kol, uid]);
  const kaydet = async (ek) => {
    try { await setDoc(doc(db, kol, uid, 'egitim', 'durum'), { ...ek, at: serverTimestamp() }, { merge: true }); setD((o) => ({ ...o, ...ek })); return true; } catch { Alert.alert('Kaydedilemedi', 'İnternetini kontrol edip tekrar dene.'); return false; }
  };
  return { d, yukle, kaydet };
}

export function Yoklama({ egitim, sporcular }) {
  const [gelen, setGelen] = useState(null);
  const kayitlar = egitim.d?.yoklama || [], bu = kayitlar.find((y) => y.gun === bugun());
  if (!egitim.d) return <View style={st.kart}><Text style={st.solgun}>Yoklama yükleniyor…</Text></View>;
  const degis = (id) => setGelen((g) => (g.includes(id) ? g.filter((x) => x !== id) : [...g, id]));
  const bitir = async () => { if (await egitim.kaydet({ yoklama: yoklamaEkle(kayitlar, bugun(), gelen, sporcular.map((s) => s.id)) })) setGelen(null); };
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>Yoklama</Text>
      {gelen ? <>
        <Text style={st.solgun}>Bugün gelenleri işaretle. Gelmeyenin nedenini yazma.</Text>
        {sporcular.map((s) => (
          <TouchableOpacity key={s.id} style={[st.satir, { minHeight: 48 }]} onPress={() => degis(s.id)} accessibilityRole="checkbox" accessibilityState={{ checked: gelen.includes(s.id) }}>
            <Text style={[st.metin, { flex: 1 }]}>{adi(s)}</Text>
            <I name={gelen.includes(s.id) ? 'checkbox-marked' : 'checkbox-blank-outline'} size={26} color={gelen.includes(s.id) ? renk.basari : renk.metinSolgun} />
          </TouchableOpacity>
        ))}
        <View style={st.sira}><Dugme yazi="Vazgeç" ikincil onPress={() => setGelen(null)} /><Dugme yazi={`Kaydet (${gelen.length})`} onPress={bitir} /></View>
      </> : <>
        <Text style={st.metin}>{kayitlar.length ? `Son yoklama ${goster(kayitlar.at(-1).gun)}: ${kayitlar.at(-1).gelen.length} sporcu geldi.` : 'Henüz yoklama alınmadı.'}</Text>
        <View style={st.sira}><Dugme yazi={bu ? 'Bugünün yoklamasını düzelt' : 'Bugünün yoklamasını al'} pasif={!sporcular.length} onPress={() => setGelen(bu?.gelen || [])} /></View>
      </>}
    </View>
  );
}

/** Bütün sporculara aynı hedef. Veli onayı bekleyen çocuğa çalışma hedefi gitmez. */
export function TopluHedef({ egitim, sporcular, rol, uid, konular, baslik }) {
  const uygun = sporcular.filter((s) => s.isMinor === false || s.consentStatus === 'approved');
  if (!egitim.d) return null;
  const k = egitim.d.konu;
  return (
    <View style={{ gap: 8 }}>
      {!!k && <Text style={st.solgun}>Son gönderilen: {KONULAR[k.kod]?.[0]} · {goster(k.gun)}</Text>}
      {uygun.length ? <HedefGonder rol={rol} veren={uid} uidler={uygun.map((s) => s.id)} konular={konular} baslik={baslik} onBitti={(kod) => egitim.kaydet({ konu: { kod, gun: bugun() } })} />
        : <View style={st.kart}><Text style={st.bolum}>{baslik}</Text><Text style={st.metin}>Hedef gönderilecek sporcu yok. Veli onayı bekleyen sporcuya hedef gitmez.</Text></View>}
    </View>
  );
}
