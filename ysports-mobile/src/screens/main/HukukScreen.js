/**
 * HUKUK (yönetici) — denetçi bulguları, KVKK başvuruları, uzman soruları, metin onayları, kullanıcı onayları.
 * Kurallar: services/hukukAjani.js. Hukuki görüş vermez, sözleşme metnini değiştirmez.
 */
import React, { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Share, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDocs, limit, onSnapshot, orderBy, query, startAfter, where } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { KONULAR, basvurular, cevabi, gecerli, hukukDenetle, kayitOlustur, metinOnayi, metinleriOku, soruDosyasi } from '../../services/hukukAjani';
import { PAY_ORANLARI } from '../../services/ajanKurallari';
import { BELGELER, SOZLESMELER } from '../../data/legalTexts';
import { SORULAR } from '../../data/hukukSorulari';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, gunYaz, paketYaz, st } from '../../components/MuhasebeParca';
import { renk } from '../../theme';

const METINLER = metinleriOku({ ...SOZLESMELER, ...BELGELER }, PAY_ORANLARI);
const EK = { metinler: METINLER, sorular: SORULAR };
const KIME = { avukat: 'Avukat', musavir: 'Mali müşavir' };
const RENK = { hata: renk.hata, uyari: renk.uyari, bilgi: renk.metinIkinci };
const gunu = (t) => gunYaz(t?.toDate?.() || new Date());
const tarihOku = (t) => String(t).trim().split('.').reverse().join('-');

/** Herkese açık sporcular, 100'er 100'er (kural daha fazlasına izin vermez). */
async function acikSporcular() {
  const l = [];
  for (let son = null; ;) {
    const s = await getDocs(query(collection(db, 'sporcular'), where('visibility', '==', 'public'), orderBy('__name__'), ...(son ? [startAfter(son)] : []), limit(100)));
    l.push(...s.docs.map((d) => ({ ...d.data(), id: d.id })));
    if (s.size < 100) return l;
    son = s.docs[s.size - 1];
  }
}

function useHukuk() {
  const [v, setV] = useState({});
  const [hata, setHata] = useState(false);
  useEffect(() => {
    const yaz = (ad, l) => setV((o) => ({ ...o, [ad]: l }));
    const dinle = ['hukukKayitlari', 'hukukOzet', 'destekSorulari', 'anlasmalar'].map((ad) => onSnapshot(collection(db, ad),
      (s) => yaz(ad, s.docs.map((d) => ({ ...d.data(), id: d.id }))), () => setHata(true)));
    acikSporcular().then((l) => yaz('acik', l), () => setHata(true));
    return () => dinle.forEach((f) => f());
  }, []);
  const hazir = !hata && ['hukukKayitlari', 'hukukOzet', 'destekSorulari', 'anlasmalar', 'acik'].every((k) => v[k]);
  const veri = useMemo(() => {
    if (!hazir) return null;
    const acik = new Map(v.acik.map((s) => [s.id, s])), ozet = new Map(v.hukukOzet.map((o) => [o.id, o]));
    const ids = new Set([...acik.keys(), ...v.hukukOzet.filter((o) => o.rol === 'sporcu').map((o) => o.id)]);
    return {
      kayitlar: v.hukukKayitlari.map((k) => ({ ...k, sira: k.at?.toMillis?.() || Date.now() })),
      ozetler: v.hukukOzet, anlasmalar: v.anlasmalar,
      destek: v.destekSorulari.map((d) => ({ soru: d.soru, cevaplandi: !!d.cevaplandi, gun: gunu(d.createdAt) })),
      sporcular: [...ids].map((id) => {
        const s = acik.get(id), o = ozet.get(id);
        return { id, ad: s?.fullName || `Hesap ${id.slice(0, 6)}`, visibility: s ? 'public' : 'restricted', isMinor: o ? o.cocuk : s?.isMinor, consentStatus: o ? o.onay : s?.consentStatus, dogumYili: o?.dogumYili || s?.dogumYili };
      }),
    };
  }, [hazir, v]);
  return { hata, veri };
}

/** alanlar: [[anahtar, etiket, çokSatır]] */
function Form({ baslik, sabit, alanlar, kayitlar, kapat, aciklama }) {
  const [d, setD] = useState({ tarih: goster(bugun()) });
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const kaydet = async () => {
    let k;
    try { k = kayitOlustur({ ...sabit, ...d, tarih: tarihOku(d.tarih) }, kayitlar, EK, bugun()); } catch (e) { setHata(e.message); return; }
    setMesgul(true);
    const h = await paketYaz([[doc(collection(db, 'hukukKayitlari')), k]]);
    setMesgul(false);
    if (h) setHata(h); else kapat();
  };
  return (
    <View style={[st.kart, { backgroundColor: renk.zemin }]}>
      <Text style={[st.metin, { fontWeight: '700' }]}>{baslik}</Text>
      {!!aciklama && <Text style={st.solgun}>{aciklama}</Text>}
      {[...alanlar, ['tarih', 'Tarih']].map(([k, ad, uzun]) => (
        <Alan key={k} ad={ad} value={d[k] || ''} multiline={!!uzun} onChangeText={(x) => { setD((o) => ({ ...o, [k]: x })); setHata(''); }} />
      ))}
      {!!hata && <Text style={st.uyari}>{hata}</Text>}
      <View style={st.sira}>
        <Dugme ikincil yazi="Vazgeç" pasif={mesgul} onPress={kapat} />
        <Dugme yazi={mesgul ? 'Kaydediliyor…' : 'Kaydet'} pasif={mesgul} onPress={kaydet} />
      </View>
    </View>
  );
}
const Bag = ({ yazi, onPress }) => <TouchableOpacity onPress={onPress} style={{ paddingVertical: 6 }}><Text style={{ color: renk.vurgu, fontSize: 14 }}>{yazi}</Text></TouchableOpacity>;

export default function HukukScreen() {
  const { hata, veri } = useHukuk();
  const [acik, setAcik] = useState('');          // açık form: 'basvuru:silme' | 'sonuc:id' | 'cevap:id' | 'metin:belge'
  const [bitenler, setBitenler] = useState(false);
  const kapat = () => setAcik('');

  const gruplar = useMemo(() => {
    if (!veri) return [];
    const g = new Map();
    for (const b of hukukDenetle({ ...veri, ...EK, bugun: bugun() })) g.set(b.kod, { ...b, yerler: [...(g.get(b.kod)?.yerler || []), b.nerede] });
    return [...g.values()];
  }, [veri]);

  if (!veri) {
    return (
      <SafeAreaView style={st.kap} edges={['top']}>
        <PanelBaslik baslik="Hukuk" altBaslik="Onaylar, başvurular, sorular" />
        {hata ? <Text style={[st.uyari, { padding: 16 }]}>Kayıtlar okunamadı. Bağlantını ve yönetici iznini kontrol et.</Text> : <ActivityIndicator color={renk.vurgu} style={{ marginTop: 40 }} />}
      </SafeAreaView>
    );
  }
  const { kayitlar, ozetler } = veri;
  const iptal = (id, ne) => Alert.alert('İptal edilsin mi?', `${ne} iptal edilecek. Kayıt silinmez, iptal edildiği görünür.`, [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'İptal et', style: 'destructive', onPress: async () => {
      let h;
      try { h = await paketYaz([[doc(collection(db, 'hukukKayitlari')), kayitOlustur({ tur: 'iptal', hedef: id, tarih: bugun() }, kayitlar, EK, bugun())]]); } catch (e) { h = e.message; }
      if (h) Alert.alert('İptal edilemedi', h);
    } },
  ]);
  const paylas = (kime) => Share.share({ message: soruDosyasi(kime, { kayitlar, ...EK }) }).catch(() => {});
  const bs = basvurular(kayitlar, bugun()), biten = bs.filter((b) => b.sonuc);
  const iptalSayisi = kayitlar.filter((k) => k.tur === 'iptal').length;
  const cocuk = ozetler.filter((o) => o.cocuk);
  const konu = acik.startsWith('basvuru:') ? acik.slice(8) : '';

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Hukuk" altBaslik="Onaylar, başvurular, sorular" />
      <ScrollView contentContainerStyle={st.ic} keyboardShouldPersistTaps="handled">
        <Text style={st.solgun}>Bu ekran takip içindir, hukuki görüş vermez. Son sözü avukat söyler.</Text>

        <View style={st.kart}>
          <Text style={st.bolum}>Denetçi</Text>
          {!gruplar.length && <Text style={st.metin}>Sorun bulunmadı.</Text>}
          {gruplar.map((g) => (
            <View key={g.kod} style={{ gap: 3, borderLeftWidth: 3, borderLeftColor: RENK[g.seviye], paddingLeft: 10 }}>
              <Text style={[st.metin, { fontWeight: '700' }]}>{g.baslik}</Text>
              {g.yerler.slice(0, 10).map((y, i) => <Text key={i} style={st.solgun}>{y}</Text>)}
              {g.yerler.length > 10 && <Text style={st.solgun}>ve {g.yerler.length - 10} tane daha</Text>}
              <Text style={st.metin}>{g.yap}</Text>
            </View>
          ))}
        </View>

        <View style={st.kart}>
          <Text style={st.bolum}>Başvurular</Text>
          <Text style={st.solgun}>E-postayla ya da destekten gelen isteği buraya yaz. Son günü ekran hesaplar.</Text>
          {bs.filter((b) => !b.sonuc || bitenler).map((b) => (
            <View key={b.id} style={{ gap: 4 }}>
              <Satir ad={b.ad} deger={b.sonuc ? `Bitti ${goster(b.sonuc.tarih)}` : `Son gün ${goster(b.sonGun)}`} kalin />
              <Text style={st.solgun}>{`Geliş ${goster(b.tarih)} · ${b.not}${b.sonuc ? ` · ${b.sonuc.not}` : ''}`}</Text>
              {b.gecikti && <Text style={{ color: renk.hata, fontSize: 14 }}>{b.sonuc ? 'Süresinden sonra bitti' : 'Süresi geçti'}</Text>}
              <View style={{ flexDirection: 'row', gap: 20 }}>
                {!b.sonuc && <Bag yazi="Sonucu yaz" onPress={() => setAcik(`sonuc:${b.id}`)} />}
                <Bag yazi={b.sonuc ? 'Sonucu iptal et' : 'Başvuruyu iptal et'} onPress={() => iptal(b.sonuc?.id || b.id, b.sonuc ? 'Sonuç' : 'Başvuru')} />
              </View>
              {acik === `sonuc:${b.id}` && <Form baslik="Sonuç" sabit={{ tur: 'sonuc', hedef: b.id }} alanlar={[['not', 'Ne yapıldı', true]]} kayitlar={kayitlar} kapat={kapat} />}
            </View>
          ))}
          {!bs.some((b) => !b.sonuc) && <Text style={st.metin}>Bekleyen başvuru yok.</Text>}
          {!!biten.length && <Bag yazi={bitenler ? 'Bitenleri gizle' : `Bitenleri göster (${biten.length})`} onPress={() => setBitenler(!bitenler)} />}
          {!acik.startsWith('basvuru') && <View style={st.sira}><Dugme yazi="Başvuru ekle" onPress={() => setAcik('basvuru:')} /></View>}
          {acik === 'basvuru:' && (
            <View style={{ gap: 4 }}>
              <Text style={[st.metin, { fontWeight: '700' }]}>Konusu ne?</Text>
              {Object.entries(KONULAR).map(([k, x]) => <Bag key={k} yazi={x.ad} onPress={() => setAcik(`basvuru:${k}`)} />)}
              <View style={st.sira}><Dugme ikincil yazi="Vazgeç" onPress={kapat} /></View>
            </View>
          )}
          {!!konu && <Form baslik={KONULAR[konu].ad} sabit={{ tur: 'basvuru', konu }} alanlar={[['not', 'Kısa not', true]]} kayitlar={kayitlar} kapat={kapat} aciklama="Tarihe isteğin geldiği ya da olayın öğrenildiği günü yaz. E-posta, telefon ve kimlik numarası yazma." />}
        </View>

        {Object.keys(KIME).map((kime) => (
          <View key={kime} style={st.kart}>
            <Text style={st.bolum}>{KIME[kime]} soruları</Text>
            {SORULAR.filter((s) => s.kime === kime).map((s) => {
              const c = cevabi(kayitlar, s.id);
              return (
                <View key={s.id} style={{ gap: 3 }}>
                  <Text style={st.metin}>{s.soru}</Text>
                  {c ? <Text style={st.solgun}>{`${c.not} (${c.kim}, ${goster(c.tarih)})`}</Text> : s.once && <Text style={st.uyari}>Anlaşma imzalamadan önce cevap gerekli</Text>}
                  <View style={{ flexDirection: 'row', gap: 20 }}>
                    <Bag yazi={c ? 'Yeni cevap yaz' : 'Cevabı yaz'} onPress={() => setAcik(`cevap:${s.id}`)} />
                    {c && <Bag yazi="Cevabı iptal et" onPress={() => iptal(c.id, 'Cevap')} />}
                  </View>
                  {acik === `cevap:${s.id}` && <Form baslik="Cevap" sabit={{ tur: 'cevap', soru: s.id }} alanlar={[['kim', 'Cevabı veren'], ['not', 'Cevap', true]]} kayitlar={kayitlar} kapat={kapat} />}
                </View>
              );
            })}
            <View style={st.sira}><Dugme ikincil yazi="Açık soruları paylaş" onPress={() => paylas(kime)} /></View>
          </View>
        ))}

        <View style={st.kart}>
          <Text style={st.bolum}>Metinler</Text>
          {METINLER.map((m) => {
            const o = metinOnayi(kayitlar, m);
            return (
              <View key={m.belge} style={{ gap: 3 }}>
                <Text style={[st.metin, { fontWeight: '700' }]}>{m.baslik}</Text>
                <Text style={st.solgun}>{`Sürüm ${m.surum} · ${o ? `${o.kim} onayladı, ${goster(o.tarih)}` : 'avukat onayı yok'}`}</Text>
                {m.celiskiler.map((c) => <Text key={c} style={st.uyari}>{c}</Text>)}
                {!m.celiskiler.length && !o && <Bag yazi="Avukat onayını işle" onPress={() => setAcik(`metin:${m.belge}`)} />}
                {o && <Bag yazi="Onayı iptal et" onPress={() => iptal(o.id, 'Metin onayı')} />}
                {acik === `metin:${m.belge}` && <Form baslik="Avukat onayı" sabit={{ tur: 'metinOnayi', belge: m.belge }} alanlar={[['kim', 'Onaylayan avukat']]} kayitlar={kayitlar} kapat={kapat} aciklama="Yalnız avukat bu sürümü yazılı onayladıysa kaydet." />}
              </View>
            );
          })}
        </View>

        <View style={st.kart}>
          <Text style={st.bolum}>Kullanıcı onayları</Text>
          <Satir ad="Özeti gelen hesap" deger={String(ozetler.length)} />
          <Satir ad="18 yaş altı" deger={String(cocuk.length)} />
          <Satir ad="Veli onayı bekleyen" deger={String(cocuk.filter((o) => o.onay !== 'approved' && o.onay !== 'revoked').length)} />
          <Satir ad="Veli onayı geri alınan" deger={String(cocuk.filter((o) => o.onay === 'revoked').length)} />
          <Text style={st.solgun}>Bir hesap, uygulamanın yeni sürümünü açınca burada sayılır. Ad ve e-posta gösterilmez.</Text>
          {iptalSayisi > 0 && <Text style={st.solgun}>{`İptal edilen hukuk kaydı: ${iptalSayisi}. Geçerli kayıt: ${gecerli(kayitlar).length}.`}</Text>}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
