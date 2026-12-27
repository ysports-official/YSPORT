/**
 * MUHASEBE (yönetici) — gider ve kesilen fatura girişi, ay özeti. Hesap: services/muhasebe.js.
 * Kayıt silinmez ve değişmez; yanlış kayıt "İptal et" ile ters kayda çevrilir. Para hareketi ve beyan YOK.
 */
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { HESAP, ayOzeti, devredenKdv, giderBelgesi, hizmetFaturasi, iptalMi, kaydet, kurusOku, siradaki, tarihOku, tersKayit } from '../../services/muhasebe';
import { renk } from '../../theme';
import PanelBaslik from '../../components/PanelBaslik';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const iki = (n) => String(n).padStart(2, '0');
const bugun = () => { const d = new Date(); return `${d.getFullYear()}-${iki(d.getMonth() + 1)}-${iki(d.getDate())}`; };
const goster = (t) => t.split('-').reverse().join('.');
const ayAdi = (ay) => `${AYLAR[Number(ay.slice(5)) - 1]} ${ay.slice(0, 4)}`;
const ayKaydir = (ay, n) => { const t = Number(ay.slice(0, 4)) * 12 + Number(ay.slice(5)) - 1 + n; return `${Math.floor(t / 12)}-${iki((t % 12) + 1)}`; };
const tl = (k) => {
  const m = Math.abs(k);
  return `${k < 0 ? '-' : ''}${String(Math.floor(m / 100)).replace(/\B(?=(\d{3})+$)/g, '.')},${iki(m % 100)} TL`;
};
const toplami = (f) => f.satirlar.reduce((t, s) => t + s.borc, 0);

const Alan = ({ ad, ...p }) => (
  <View style={{ gap: 4 }}>
    <Text style={st.solgun}>{ad}</Text>
    <TextInput style={st.girdi} placeholderTextColor={renk.metinSolgun} accessibilityLabel={ad} {...p} />
  </View>
);
const Satir = ({ ad, deger, kalin }) => (
  <View style={st.satir}><Text style={kalin ? st.metin : st.solgun}>{ad}</Text><Text style={[st.metin, kalin && { fontWeight: '700' }]}>{deger}</Text></View>
);

function Form({ tur, yaz, kapat }) {
  const gider = tur === 'gider';
  const [v, setV] = useState({ kisi: '', belgeNo: '', tarih: goster(bugun()), matrah: '', kdv: '' });
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const al = (k) => ({ value: v[k], onChangeText: (x) => { setV((o) => ({ ...o, [k]: x })); setHata(''); } });
  const matrah = kurusOku(v.matrah), kdvKurus = kurusOku(v.kdv);

  const kaydetBas = async () => {
    const tarih = tarihOku(v.tarih), kisi = v.kisi.trim(), belgeNo = v.belgeNo.trim();
    if (!kisi) return setHata(gider ? 'Satıcının adını yaz.' : 'Faturayı kestiğin sponsoru yaz.');
    if (!belgeNo) return setHata('Belge numarasını yaz.');
    if (!tarih || tarih > bugun()) return setHata('Tarihi 28.12.2026 gibi yaz. İleri tarih girilemez.');
    if (!matrah) return setHata('KDV hariç tutarı 1.250,50 gibi yaz.');
    if (kdvKurus === null) return setHata('KDV tutarını belgeden yaz. KDV yoksa 0 yaz.');
    if (kdvKurus > matrah) return setHata('KDV, tutardan büyük olamaz. İki alanı kontrol et.');
    setMesgul(true);
    const h = await yaz(() => (gider ? giderBelgesi({ satici: kisi, belgeNo, tarih, matrah, kdvKurus }) : hizmetFaturasi({ alici: kisi, belgeNo, tarih, matrah, kdvKurus })));
    setMesgul(false);
    return h ? setHata(h) : kapat(tarih.slice(0, 7));
  };

  return (
    <View style={st.kart}>
      <Text style={st.bolum}>{gider ? 'Gider ekle' : 'Kesilen faturayı ekle'}</Text>
      <Alan ad={gider ? 'Satıcı' : 'Sponsor'} maxLength={80} {...al('kisi')} />
      <Alan ad="Fatura veya fiş numarası" maxLength={40} autoCapitalize="characters" {...al('belgeNo')} />
      <Alan ad="Belge tarihi" placeholder="28.12.2026" maxLength={10} {...al('tarih')} />
      <Alan ad="KDV hariç tutar (TL)" placeholder="1.250,50" keyboardType="decimal-pad" maxLength={18} {...al('matrah')} />
      <Alan ad="Belgedeki KDV tutarı (TL)" placeholder="250,10" keyboardType="decimal-pad" maxLength={18} {...al('kdv')} />
      {!!matrah && kdvKurus !== null && <Satir ad="Belge toplamı" deger={tl(matrah + kdvKurus)} kalin />}
      {!!hata && <Text style={st.uyari}>{hata}</Text>}
      <View style={st.sira}>
        <TouchableOpacity style={[st.dugme, st.ikincil]} disabled={mesgul} onPress={() => kapat()}><Text style={st.dugmeYazi}>Vazgeç</Text></TouchableOpacity>
        <TouchableOpacity style={[st.dugme, mesgul && { opacity: 0.5 }]} disabled={mesgul} onPress={kaydetBas}><Text style={st.dugmeYazi}>{mesgul ? 'Kaydediliyor…' : 'Kaydet'}</Text></TouchableOpacity>
      </View>
    </View>
  );
}

export default function MuhasebeScreen({ navigation }) {
  const [defter, setDefter] = useState(null);
  const [okunamadi, setOkunamadi] = useState(false);
  const [ay, setAy] = useState(bugun().slice(0, 7));
  const [form, setForm] = useState(null);

  // ponytail: defterin tamamı okunur (eksik okuma yanlış toplam verir); binlerce fişte ay ay toplama geçilir.
  useEffect(() => onSnapshot(collection(db, 'defter'),
    (s) => { setDefter(s.docs.map((d) => d.data())); setOkunamadi(false); },
    () => { setOkunamadi(true); setDefter([]); }), []);

  /** Hata metni döner; başarılıysa boş. Önce çekirdek denetler, sonra yazılır. */
  const yaz = async (olustur) => {
    let f;
    try {
      f = siradaki(defter, olustur());
      if (defter.some((x) => x.anahtar === f.anahtar)) return 'Bu belge numarası zaten kayıtlı. Yanlışsa önce eski kaydı iptal et.';
      kaydet(defter, f);   // borç = alacak denetimi
    } catch (e) { return e.message; }
    try {
      await setDoc(doc(db, 'defter', encodeURIComponent(f.anahtar)), { ...f, giren: auth.currentUser?.uid, at: serverTimestamp() });
      return '';
    } catch (e) {
      return e.code === 'permission-denied' ? 'Kaydedilemedi. Yönetici izni yok ya da bu belge başka cihazdan girilmiş.' : 'Kaydedilemedi. Bağlantını kontrol edip yeniden dene.';
    }
  };
  const iptal = (f) => Alert.alert('Kayıt iptal edilsin mi?', `${f.aciklama} · ${tl(toplami(f))}\n\nKayıt silinmez; bugünün tarihiyle ters kayıt yazılır. Geri alınamaz.`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'İptal et', style: 'destructive', onPress: async () => {
      const h = await yaz(() => tersKayit(f, { belgeNo: `IPTAL-${f.belgeNo}`, tarih: bugun() }));
      if (h) Alert.alert('İptal edilemedi', h);
    } },
  ]);

  let o = null, hesapHatasi = '';
  if (defter && !okunamadi) {
    try { o = ayOzeti(defter, ay, { banka: [], devredenKdv: devredenKdv(defter, ay) }); } catch (e) { hesapHatasi = e.message; }
  }
  const kayitlar = (defter || []).filter((f) => f.tarih.startsWith(ay)).sort((a, b) => b.tarih.localeCompare(a.tarih));

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Muhasebe" navigation={navigation} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={st.ic}>
        <View style={st.satir}>
          <TouchableOpacity style={st.ok} accessibilityLabel="Önceki ay" onPress={() => setAy(ayKaydir(ay, -1))}><Text style={st.okYazi}>‹</Text></TouchableOpacity>
          <Text style={st.bolum}>{ayAdi(ay)}</Text>
          <TouchableOpacity style={[st.ok, ay >= bugun().slice(0, 7) && { opacity: 0.3 }]} disabled={ay >= bugun().slice(0, 7)} accessibilityLabel="Sonraki ay" onPress={() => setAy(ayKaydir(ay, 1))}><Text style={st.okYazi}>›</Text></TouchableOpacity>
        </View>
        {defter === null && <ActivityIndicator color={renk.vurgu} />}
        {okunamadi && <Text style={st.uyari}>Kayıtlar açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {!!hesapHatasi && <Text style={st.uyari}>Özet hesaplanamadı: {hesapHatasi}</Text>}
        {o && (
          <View style={st.kart}>
            <Satir ad="Gelir (KDV hariç)" deger={tl(o.gelir)} />
            <Satir ad="Gider (KDV hariç)" deger={tl(o.gider)} />
            <Satir ad={o.vergiOncesiSonuc < 0 ? 'Vergi öncesi zarar' : 'Vergi öncesi kâr'} deger={tl(Math.abs(o.vergiOncesiSonuc))} kalin />
            <Satir ad="Ödenecek KDV" deger={tl(o.odenecekKdv)} />
            <Satir ad="Sonraki aya devreden KDV" deger={tl(o.sonrakiAyaDevredenKdv)} />
            <Text style={st.solgun}>Ön özettir, beyanname değildir. Banka dökümüyle karşılaştırılmadı; mali müşavirin onaylamalı.</Text>
          </View>
        )}
        {o && (form ? <Form key={form} tur={form} yaz={yaz} kapat={(a) => { setForm(null); if (a) setAy(a); }} /> : (
          <View style={st.sira}>
            <TouchableOpacity style={st.dugme} onPress={() => setForm('gider')}><Text style={st.dugmeYazi}>Gider ekle</Text></TouchableOpacity>
            <TouchableOpacity style={[st.dugme, st.ikincil]} onPress={() => setForm('fatura')}><Text style={st.dugmeYazi}>Fatura ekle</Text></TouchableOpacity>
          </View>
        ))}
        {o && <Text style={st.bolum}>{kayitlar.length ? `Kayıtlar (${kayitlar.length})` : 'Bu ay kayıt yok'}</Text>}
        {kayitlar.map((f) => {
          const ters = f.anahtar.startsWith('ters_'), iptalli = iptalMi(defter, f);
          const kdv = f.satirlar.filter((s) => s.hesap === HESAP.indirilecekKdv || s.hesap === HESAP.hesaplananKdv).reduce((t, s) => t + s.borc + s.alacak, 0);
          return (
            <View key={f.anahtar} style={st.kart}>
              <View style={st.satir}>
                <Text style={[st.metin, { flex: 1 }]}>{ters ? `İptal kaydı · ${f.belgeNo.replace(/^IPTAL-/, '')}` : f.aciklama}</Text>
                <Text style={[st.metin, iptalli && { textDecorationLine: 'line-through' }]}>{ters ? '-' : ''}{tl(toplami(f))}</Text>
              </View>
              <Text style={st.solgun}>{goster(f.tarih)}{ters ? '' : ` · No ${f.belgeNo}`} · KDV {tl(kdv)}{iptalli ? ' · İptal edildi' : ''}</Text>
              {!ters && !iptalli && <TouchableOpacity hitSlop={10} onPress={() => iptal(f)}><Text style={st.uyari}>İptal et</Text></TouchableOpacity>}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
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
  dugmeYazi: { color: renk.metin, fontWeight: '700' },
  ok: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  okYazi: { color: renk.metin, fontSize: 28 },
});
