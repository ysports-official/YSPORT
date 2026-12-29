/**
 * HUKUK (yönetici) — denetçi bulguları, KVKK başvuruları, uzman soruları, metin onayları, kullanıcı onayları.
 * Kurallar: services/hukukAjani.js. Hukuki görüş vermez, sözleşme metnini değiştirmez.
 */
import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Share, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, getDocs, limit, query, where } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { KONULAR, basvurular, cevabi, gecerli, hukukDenetle, kayitOlustur, metinOnayi, soruDosyasi } from '../../services/hukukAjani';
import { KURALLAR as SARTLAR, islemListesi } from '../../services/hukukKapisi';
import { imzaDogrula } from '../../services/dijitalImza';
import { BELGELER, SOZLESMELER } from '../../data/legalTexts';
import { OKUNDU } from '../../data/mevzuat';
import { SORULAR } from '../../data/hukukSorulari';
import { EK, METINLER, useHukuk } from '../../components/HukukParca';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, paketYaz, st } from '../../components/MuhasebeParca';
import { renk } from '../../theme';

const KIME = { avukat: 'Avukat', musavir: 'Mali müşavir' };
const RENK = { hata: renk.hata, uyari: renk.uyari, bilgi: renk.metinIkinci };
const tarihOku = (t) => String(t).trim().split('.').reverse().join('-');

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
const Bag = ({ yazi, onPress }) => <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={onPress} style={{ paddingVertical: 6 }}><Text style={{ color: renk.vurgu, fontSize: 14 }}>{yazi}</Text></TouchableOpacity>;

const SONUC = { uygun: ['Uygun', renk.basari], eksik: ['Eksik var, durdu', renk.uyari], avukat: ['Avukata sorulacak, durdu', renk.hata] };

/** Her işlemin yasal durumu: son kararlar ve işlemlerin şartları. */
function Islemler({ izler }) {
  const [acik, setAcik] = useState('');
  const say = (s) => izler.filter((i) => i.sonuc === s).length;
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>İşlemlerin yasal durumu</Text>
      <Text style={st.solgun}>Her işlem yapılmadan önce kontrol edilir. Son 30 gün:</Text>
      {Object.entries(SONUC).map(([k, [ad]]) => <Satir key={k} ad={ad} deger={String(say(k))} />)}
      {izler.filter((i) => i.sonuc !== 'uygun').slice(0, 10).map((i) => (
        <View key={i.id} style={{ gap: 2, borderLeftWidth: 3, borderLeftColor: SONUC[i.sonuc][1], paddingLeft: 10 }}>
          <Text style={st.metin}>{`${i.ad} · ${new Date(i.ms).toLocaleDateString('tr-TR')}`}</Text>
          {i.kodlar.map((k) => <Text key={k} style={st.solgun}>{SARTLAR[k]?.[2] || k}</Text>)}
        </View>
      ))}
      <Text style={[st.metin, { fontWeight: '700' }]}>Şartlar ve dayanakları</Text>
      <Text style={st.solgun}>{`Kanun metinleri ${goster(OKUNDU)} tarihinde mevzuat.gov.tr'den okundu.`}</Text>
      {islemListesi().map((x) => (
        <View key={x.id} style={{ gap: 4 }}>
          <Bag yazi={x.ad} onPress={() => setAcik(acik === x.id ? '' : x.id)} />
          {acik === x.id && [...x.sartlar.map((s) => [s.mesaj, s]), ...x.dayanak.map((s) => ['Her zaman yapılabilir', s])].map(([m, s], n) => (
            <View key={n} style={{ gap: 2, paddingLeft: 10 }}>
              <Text style={st.metin}>{m}</Text>
              <Text style={st.solgun}>{`${s.atif}: ${s.ozet}`}</Text>
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

function ImzaKontrol() {
  const [kod, setKod] = useState('');
  const [sonuc, setSonuc] = useState('');
  const bak = async () => {
    const k = kod.toUpperCase().replace(/[^0-9A-F]/g, '');
    if (k.length !== 12) { setSonuc('Kod 12 karakter olmalı. Örnek: A1B2-C3D4-E5F6'); return; }
    setSonuc('Kontrol ediliyor…');
    try {
      const s = await getDocs(query(collection(db, 'imzalar'), where('cocuk', '==', false), where('kod', '==', k.match(/.{4}/g).join('-')), limit(1)));
      const i = s.docs[0]?.data(), b = i && (BELGELER[i.belge] || SOZLESMELER[i.belge]);
      setSonuc(!i ? 'Bu kodla yetişkin imzası bulunamadı.' : { gecerli: 'İmza geçerli.', metinDegisti: 'İmza sağlam, metin sonradan değişmiş.', bozuk: 'İmza bozuk. Avukata göster.' }[imzaDogrula(i, b?.metin)]
        + `\n${i.ad} · ${b?.baslik || i.belge} · ${i.at?.toDate?.().toLocaleString('tr-TR') || ''}`);
    } catch { setSonuc('Kontrol edilemedi. Bağlantını kontrol et.'); }
  };
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>İmza kontrolü</Text>
      <Text style={st.solgun}>İmzalı belgedeki doğrulama kodunu yaz. 18 yaş altının imzası gizlilik için burada gösterilmez.</Text>
      <Alan ad="Doğrulama kodu" value={kod} autoCapitalize="characters" maxLength={14} onChangeText={(x) => { setKod(x); setSonuc(''); }} />
      {!!sonuc && <Text style={st.metin}>{sonuc}</Text>}
      <View style={st.sira}><Dugme yazi="Kontrol et" onPress={bak} /></View>
    </View>
  );
}

export default function HukukScreen({ navigation }) {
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
        <PanelBaslik baslik="Hukuk" navigation={navigation} />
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
  const bs = basvurular(kayitlar, bugun(), veri.destek), biten = bs.filter((b) => b.sonuc);
  const iptalSayisi = kayitlar.filter((k) => k.tur === 'iptal').length;
  const cocuk = ozetler.filter((o) => o.cocuk);
  const konu = acik.startsWith('basvuru:') ? acik.slice(8) : '';

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Hukuk" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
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

        <Islemler izler={veri.izler} />
        <ImzaKontrol />

        <View style={st.kart}>
          <Text style={st.bolum}>Başvurular</Text>
          <Text style={st.solgun}>Destekten gelen istekler kendiliğinden eklenir. E-postayla geleni sen yaz.</Text>
          {bs.filter((b) => !b.sonuc || bitenler).map((b) => (
            <View key={b.id} style={{ gap: 4 }}>
              <Satir ad={b.ad} deger={b.sonuc ? `Bitti ${goster(b.sonuc.tarih)}` : `Son gün ${goster(b.sonGun)}`} kalin />
              <Text style={st.solgun}>{`Geliş ${goster(b.tarih)} · ${b.not}${b.sonuc ? ` · ${b.sonuc.not}` : ''}`}</Text>
              {b.gecikti && <Text style={{ color: renk.hata, fontSize: 14 }}>{b.sonuc ? 'Süresinden sonra bitti' : 'Süresi geçti'}</Text>}
              {b.destek && !b.sonuc && <Bag yazi="Destekten cevapla" onPress={() => navigation.navigate('DestekYanit')} />}
              {!b.destek && <View style={{ flexDirection: 'row', gap: 20 }}>
                {!b.sonuc && <Bag yazi="Sonucu yaz" onPress={() => setAcik(`sonuc:${b.id}`)} />}
                <Bag yazi={b.sonuc ? 'Sonucu iptal et' : 'Başvuruyu iptal et'} onPress={() => iptal(b.sonuc?.id || b.id, b.sonuc ? 'Sonuç' : 'Başvuru')} />
              </View>}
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
                  {!!s.bulgu && !c && <Text style={st.solgun}>Bulduğumuz: {s.bulgu}</Text>}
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
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
