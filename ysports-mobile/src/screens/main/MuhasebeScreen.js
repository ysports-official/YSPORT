/**
 * MUHASEBE (yönetici) — gider ve kesilen fatura girişi, ay özeti. Hesap: services/muhasebe.js.
 * Kayıt silinmez ve değişmez; yanlış kayıt "İptal et" ile ters kayda çevrilir. Para hareketi ve beyan YOK.
 */
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { HESAP, ayOzeti, devredenKdv, giderBelgesi, hizmetFaturasi, iptalMi, kaydet, kilitDenetle, kurusOku, siradaki, tarihOku, tersKayit } from '../../services/muhasebe';
import { gecerliOlaylar } from '../../services/odemeTakip';
import { bankaDurumu } from '../../services/banka';
import { denetle } from '../../services/denetimAjani';
import AyKapanis from '../../components/AyKapanis';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Satir, bugun, goster, st, tl, useMuhasebe } from '../../components/MuhasebeParca';

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const iki = (n) => String(n).padStart(2, '0');
const ayAdi = (ay) => `${AYLAR[Number(ay.slice(5)) - 1]} ${ay.slice(0, 4)}`;
const ayKaydir = (ay, n) => { const t = Number(ay.slice(0, 4)) * 12 + Number(ay.slice(5)) - 1 + n; return `${Math.floor(t / 12)}-${iki((t % 12) + 1)}`; };
const toplami = (f) => f.satirlar.reduce((t, s) => t + s.borc, 0);

const SEVIYE = { hata: 'Düzelt', uyari: 'Kontrol et', bilgi: 'Hatırlatma' };
function Denetci({ bulgular }) {
  const [hepsi, setHepsi] = useState(false);
  const l = hepsi ? bulgular : bulgular.slice(0, 3);
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>{bulgular.length ? `Denetçi: ${bulgular.length} bulgu` : 'Denetçi: sorun bulunmadı'}</Text>
      {l.map((b, i) => (
        <View key={b.kod + i} style={{ gap: 2 }}>
          <Text style={b.seviye === 'bilgi' ? st.metin : st.uyari}>{SEVIYE[b.seviye]}: {b.baslik}</Text>
          <Text style={st.solgun}>{b.nerede}</Text>
          <Text style={st.solgun}>{b.yap}</Text>
        </View>
      ))}
      {bulgular.length > 3 && <TouchableOpacity hitSlop={10} onPress={() => setHepsi(!hepsi)}><Text style={st.metin}>{hepsi ? 'Daha az göster' : `Hepsini göster (${bulgular.length})`}</Text></TouchableOpacity>}
      <Text style={st.solgun}>Yalnız girdiğin kayıtları denetler; girilmeyen belgeyi bilemez. Mali müşavir onayının yerine geçmez.</Text>
    </View>
  );
}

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
  const { veri, hata: okunamadi } = useMuhasebe();
  const defter = veri?.defter || null;
  const [ay, setAy] = useState(bugun().slice(0, 7));
  const [form, setForm] = useState(null);

  /** Hata metni döner; başarılıysa boş. Önce çekirdek denetler, sonra yazılır. */
  const yaz = async (olustur) => {
    let f;
    try {
      f = siradaki(defter, olustur());
      if (defter.some((x) => x.anahtar === f.anahtar)) return 'Bu belge numarası zaten kayıtlı. Yanlışsa önce eski kaydı iptal et.';
      kilitDenetle(veri.kapanislar, f.tarih);
      kaydet(defter, f);   // borç = alacak denetimi
    } catch (e) { return e.message; }
    try {
      await setDoc(doc(db, 'defter', encodeURIComponent(f.anahtar)), { ...f, giren: auth.currentUser?.uid, at: serverTimestamp() });
      return '';
    } catch (e) {
      return e.code === 'permission-denied' ? 'Kaydedilemedi. Yönetici izni yok, ay kapalı ya da bu belge başka cihazdan girilmiş.' : 'Kaydedilemedi. Bağlantını kontrol edip yeniden dene.';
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
  const bk = o && bankaDurumu(veri);
  const canliOlay = (veri?.anlasmalar || []).flatMap((x) => gecerliOlaylar(veri.olaylar, x.id));
  const bagli = (f) => canliOlay.some((x) => x.belgeNo === f.belgeNo && f.anahtar.startsWith(x.tur === 'fatura' ? 'fatura_' : x.alici === 'platform' ? 'banka_' : '\n'));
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
        {!defter && !okunamadi && <ActivityIndicator />}
        {okunamadi && <Text style={st.uyari}>Kayıtlar açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {!!hesapHatasi && <Text style={st.uyari}>Özet hesaplanamadı: {hesapHatasi}</Text>}
        {o && (
          <View style={st.kart}>
            <Satir ad="Gelir (KDV hariç)" deger={tl(o.gelir)} />
            <Satir ad="Gider (KDV hariç)" deger={tl(o.gider)} />
            <Satir ad={o.vergiOncesiSonuc < 0 ? 'Vergi öncesi zarar' : 'Vergi öncesi kâr'} deger={tl(Math.abs(o.vergiOncesiSonuc))} kalin />
            <Satir ad="Ödenecek KDV" deger={tl(o.odenecekKdv)} />
            <Satir ad="Sonraki aya devreden KDV" deger={tl(o.sonrakiAyaDevredenKdv)} />
            <Text style={st.solgun}>Ön özettir, beyanname değildir. Mali müşavirin onaylamalı.</Text>
          </View>
        )}
        {o && !form && <AyKapanis key={ay} ay={ay} ad={ayAdi(ay)} veri={veri} />}
        {o && !form && <Denetci bulgular={denetle({ ...veri, bugun: bugun() })} />}
        {o && !form && (
          <TouchableOpacity style={[st.kart, st.satir]} onPress={() => navigation.navigate('OdemeTakip')}><Text style={st.metin}>Ödeme takibi: anlaşmalar, paylar, süreler</Text><Text style={st.metin}>›</Text></TouchableOpacity>
        )}
        {o && !form && (
          <TouchableOpacity style={[st.kart, st.satir]} onPress={() => navigation.navigate('Banka')}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={st.metin}>Banka karşılaştırması</Text>
              <Text style={bk.eslesmeyen.length ? st.uyari : st.solgun}>{!bk.son ? 'Henüz döküm yüklenmedi' : `${goster(bk.son)} tarihine kadar · ${bk.eslesmeyen.length ? `${bk.eslesmeyen.length} hareket bekliyor` : 'hepsi eşleşti'}`}</Text>
            </View>
            <Text style={st.metin}>›</Text>
          </TouchableOpacity>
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
              {bagli(f) && !iptalli && <Text style={st.solgun}>Anlaşmaya bağlı; Ödeme takibinden iptal edilir.</Text>}
              {!ters && !iptalli && !bagli(f) && <TouchableOpacity hitSlop={10} onPress={() => iptal(f)}><Text style={st.uyari}>İptal et</Text></TouchableOpacity>}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}
