/** Muhasebe ve Ödeme takibi ekranlarının ortak parçaları: veri okuma, tutar/tarih yazımı, satır ve alan. */
import React, { useEffect, useMemo, useState } from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { collection, doc, onSnapshot, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '../services/FirebaseConfig';
import { kaydet, kilitDenetle, siradaki } from '../services/muhasebe';
import { olayKimligi } from '../services/odemeTakip';
import { renk } from '../theme';

const iki = (n) => String(n).padStart(2, '0');
export const gunYaz = (d) => `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`;
export const bugun = () => gunYaz(new Date());
export const goster = (t) => t.split('-').reverse().join('.');
export const tl = (k) => {
  const m = Math.abs(k);
  return `${k < 0 ? '-' : ''}${String(Math.floor(m / 100)).replace(/\B(?=(\d{3})+$)/g, '.')},${iki(m % 100)} TL`;
};

// ponytail: koleksiyonların tamamı okunur (eksik okuma yanlış sonuç verir); binlerce kayıtta ay ay toplama geçilir.
/** veri null: yükleniyor ya da okunamadı. Hepsi gelmeden hesap ve denetim yapılmaz. */
/**
 * Koleksiyonları canlı dinler. İnternet yokken Firestore BOŞ önbellek gösterir; o yüzden sunucudan gelmeden veri verilmez,
 * yoksa defter boş ve "sorun yok" görünürdü. Dönen v: { ad: [belge] } ya da null.
 */
let cevrimdisi = false;
export function useKoleksiyonlar(adlar) {
  const [v, setV] = useState({});
  const [hata, setHata] = useState(false);
  const [gec, setGec] = useState(false);
  useEffect(() => {
    const dinle = adlar.map((ad) => onSnapshot(collection(db, ad), { includeMetadataChanges: true }, (s) => {
      cevrimdisi = s.metadata.fromCache;
      if (!cevrimdisi) setV((o) => ({ ...o, [ad]: s.docs.map((d) => ({ ...d.data(), id: d.id })) }));
    }, () => setHata(true)));
    const t = setTimeout(() => setGec(true), 12000);
    return () => { clearTimeout(t); dinle.forEach((f) => f()); };
  }, []);
  const hazir = !hata && adlar.every((k) => v[k]);
  return { v: hazir ? v : null, hata: hata || (gec && !hazir) };
}
const KOLEKSIYON = ['defter', 'anlasmalar', 'anlasmaOlaylari', 'bankaDokumleri', 'bankaEslesme', 'ayKapanis'];
export function useMuhasebe() {
  const { v: ham, hata } = useKoleksiyonlar(KOLEKSIYON);
  const veri = useMemo(() => {
    if (!ham) return null;
    const v = Object.fromEntries(KOLEKSIYON.map((ad) => [ad, ham[ad].map((x) => ({ ...x, giris: gunYaz(x.at?.toDate?.() || new Date()) }))]));
    return { defter: v.defter, anlasmalar: v.anlasmalar, olaylar: v.anlasmaOlaylari, dokumler: v.bankaDokumleri, eslesmeler: v.bankaEslesme, kapanislar: v.ayKapanis };
  }, [ham]);
  return { hata, veri };
}

/** yazilar: [[yol, veri]] — tek pakette, hepsi ya da hiçbiri. Hata metni döner. */
export async function paketYaz(yazilar) {
  // Çevrimdışı yazma kuyruğa girer, kullanıcı yeniden girer ve kayıt iki kez oluşurdu.
  if (cevrimdisi) return 'İnternet bağlantısı yok. Kaydedilmedi, bağlantı gelince yeniden dene.';
  const p = writeBatch(db);
  for (const [ref, v] of yazilar) p.set(ref, { ...v, giren: auth.currentUser?.uid, at: serverTimestamp() });
  let t;
  const sure = new Promise((r) => { t = setTimeout(() => r('Bağlantı yavaş. Yeniden girme; kayıt birazdan listede görünmezse sayfayı kapatıp aç ve kontrol et.'), 15000); });
  try { return await Promise.race([p.commit().then(() => ''), sure]); } catch (e) {
    return e.code === 'permission-denied' ? 'Kaydedilemedi. Yönetici izni yok, belge zaten kayıtlı ya da ay kapalı.' : 'Kaydedilemedi. Bağlantını kontrol edip yeniden dene.';
  } finally { clearTimeout(t); }
}
/** Ödeme takibi kaydı: [yol, veri]. Kimlik belgeden gelir, aynı belge iki kez yazılamaz. */
export const olayYaz = (o, olaylar) => [doc(db, 'anlasmaOlaylari', olayKimligi(o, olaylar)), o];
export function defterFisi({ defter, kapanislar }, f) {
  kilitDenetle(kapanislar, f.tarih);
  const y = siradaki(defter, f);
  if (defter.some((x) => x.anahtar === y.anahtar)) throw new Error('Bu belge numarası muhasebede zaten kayıtlı.');
  kaydet(defter, y);
  return [doc(db, 'defter', encodeURIComponent(y.anahtar)), y];
}

export const Alan = ({ ad, ...p }) => (
  <View style={{ gap: 4 }}>
    <Text style={st.solgun}>{ad}</Text>
    <TextInput style={st.girdi} placeholderTextColor={renk.metinSolgun} accessibilityLabel={ad} {...p} />
  </View>
);
export const Satir = ({ ad, deger, kalin }) => (
  <View style={st.satir}><Text style={[kalin ? st.metin : st.solgun, { flexShrink: 1 }]}>{ad}</Text><Text style={[st.metin, kalin && { fontWeight: '700' }]}>{deger}</Text></View>
);
export const Dugme = ({ yazi, ikincil, pasif, onPress }) => (
  <TouchableOpacity style={[st.dugme, ikincil && st.ikincil, pasif && { opacity: 0.5 }]} disabled={pasif} onPress={onPress}><Text style={st.dugmeYazi}>{yazi}</Text></TouchableOpacity>
);

export const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ic: { padding: 16, gap: 12, paddingBottom: 60 },
  bolum: { color: renk.metin, fontSize: 17, fontWeight: '700' },
  kart: { backgroundColor: renk.yuzey, borderRadius: 12, padding: 12, gap: 10, borderWidth: 1, borderColor: renk.cizgi },
  satir: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10 },
  metin: { color: renk.metin, fontSize: 15 },
  solgun: { color: renk.metinIkinci, fontSize: 13, lineHeight: 18 },
  uyari: { color: renk.uyari, fontSize: 14 },
  girdi: { backgroundColor: renk.zemin, color: renk.metin, borderRadius: 10, borderWidth: 1, borderColor: renk.cizgi, padding: 10, fontSize: 15 },
  sira: { flexDirection: 'row', gap: 10 },
  dugme: { flex: 1, backgroundColor: renk.vurgu, borderRadius: 10, padding: 12, alignItems: 'center' },
  ikincil: { backgroundColor: renk.yuzey2 },
  dugmeYazi: { color: renk.metin, fontWeight: '700', textAlign: 'center' },
  ok: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  okYazi: { color: renk.metin, fontSize: 28 },
});
