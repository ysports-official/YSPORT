/**
 * ÖDEME TAKİBİ (yönetici) — anlaşmada kim ne kadar, ne zamana kadar almalı. Hesap: services/odemeTakip.js.
 * Para GÖNDERMEZ. Y SPORTS faturası ve tahsilatı aynı anda muhasebe defterine de yazılır (ikisi birden ya da hiçbiri).
 */
import React, { useState } from 'react';
import { ActivityIndicator, Alert, Text, TouchableOpacity, View } from 'react-native';
import KlavyeKaydir from '../../components/KlavyeKaydir';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { collection, doc } from 'firebase/firestore';
import { db } from '../../services/FirebaseConfig';
import { hizmetFaturasi, iptalMi, kurusOku, tahsilat, tarihOku, tersKayit, tersTarihi } from '../../services/muhasebe';
import { ALICI_ADI, anlasmaDurumu, anlasmaOlustur, gecerliOlaylar, olayOlustur } from '../../services/odemeTakip';
import { SOZLESME_METNI_GUNCEL } from '../../services/denetimAjani';
import { hukukBak, metinUygun } from '../../services/HukukServisi';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, defterFisi, goster, olayYaz, paketYaz, st, tl, useMuhasebe } from '../../components/MuhasebeParca';
import { renk } from '../../theme';

const ISLEM = { fatura: 'Y SPORTS faturası', bildirim: 'Bakanlık bildirimi', bitti: 'Kampanya bitişi', rapor: 'Yükümlülük raporu', fesih: 'Fesih' };

const SARTLAR = [
  ['lisansli', 'Sporcunun geçerli lisansı var'],
  ['sponsorTemiz', 'Sponsor, vergi ve SGK borcundan takipte olmadığını yazılı bildirdi'],
  ['sozlesmeTam', 'Sözleşmede adresler, vergi bilgisi, tutar, tarihler, yer, sporcunun banka hesabı ve uyuşmazlık yolu yazıyor'],
];

function useForm(ilk) {
  const [v, setV] = useState(ilk);
  const [hata, setHata] = useState('');
  const [mesgul, setMesgul] = useState(false);
  const sec = (k, x) => { setV((o) => ({ ...o, [k]: x })); setHata(''); };
  /** hazirla: yazılacakları döner ya da hata fırlatır */
  const gonder = async (hazirla, bitti) => {
    let y;
    try { y = hazirla(); } catch (e) { setHata(e.message); return; }
    setMesgul(true);
    const h = await paketYaz(y);
    setMesgul(false);
    if (h) setHata(h); else bitti();
  };
  return { v, sec, al: (k) => ({ value: v[k], onChangeText: (x) => sec(k, x) }), hata, mesgul, gonder };
}
const Alt = ({ f, kapat, bas }) => (
  <>
    {!!f.hata && <Text style={st.uyari}>{f.hata}</Text>}
    <View style={st.sira}><Dugme ikincil yazi="Vazgeç" pasif={f.mesgul} onPress={kapat} /><Dugme yazi={f.mesgul ? 'Kaydediliyor…' : 'Kaydet'} pasif={f.mesgul} onPress={bas} /></View>
  </>
);

function AnlasmaFormu({ kapat }) {
  const f = useForm({ sporcu: '', sponsor: '', federasyon: '', kulup: '', temsilci: '', bedel: '', imza: goster(bugun()), kucuk: null, veliOnay: '', lisansli: false, sponsorTemiz: false, sozlesmeTam: false });
  const bas = () => f.gonder(() => {
    const a = anlasmaOlustur({ ...f.v, brutKurus: kurusOku(f.v.bedel), imza: tarihOku(f.v.imza), veliOnay: tarihOku(f.v.veliOnay) }, bugun());
    hukukBak('anlasma', { kucuk: a.kucuk, sponsor: a.sponsor, metinUygun: metinUygun(), lisansli: f.v.lisansli, sponsorTemiz: f.v.sponsorTemiz, sozlesmeTam: f.v.sozlesmeTam });
    return [[doc(collection(db, 'anlasmalar')), a]];
  }, kapat);
  return (
    <View style={st.kart}>
      <Text style={st.bolum}>Yeni anlaşma</Text>
      <Alan ad="Sporcu" maxLength={80} {...f.al('sporcu')} />
      <Text style={st.solgun}>Sporcu 18 yaşından küçük mü?</Text>
      <View style={st.sira}><Dugme ikincil={f.v.kucuk !== true} yazi="Evet, küçük" onPress={() => f.sec('kucuk', true)} /><Dugme ikincil={f.v.kucuk !== false} yazi="Hayır" onPress={() => f.sec('kucuk', false)} /></View>
      {f.v.kucuk && <Alan ad="Veli onayı tarihi" placeholder="28.12.2026" maxLength={10} {...f.al('veliOnay')} />}
      <Alan ad="Sponsor" maxLength={80} {...f.al('sponsor')} />
      <Alan ad="Federasyon" maxLength={80} {...f.al('federasyon')} />
      <Alan ad="Kulüp (yoksa boş bırak, payı sporcuya geçer)" maxLength={80} {...f.al('kulup')} />
      <Alan ad="İl temsilcisi (yoksa boş bırak, payı sporcuya geçer)" maxLength={80} {...f.al('temsilci')} />
      <Alan ad="Sponsorluk bedeli, vergi hariç (TL)" placeholder="10.000" keyboardType="decimal-pad" maxLength={18} {...f.al('bedel')} />
      <Alan ad="İmza tarihi" placeholder="28.12.2026" maxLength={10} {...f.al('imza')} />
      <Text style={st.solgun}>Sponsorluk Yönetmeliği şartları. Kontrol ettiklerini işaretle.</Text>
      {SARTLAR.map(([k, yazi]) => (
        <TouchableOpacity key={k} style={{ flexDirection: 'row', gap: 10, minHeight: 44, alignItems: 'center' }} accessibilityRole="checkbox" accessibilityState={{ checked: f.v[k] }} onPress={() => f.sec(k, !f.v[k])}>
          <I name={f.v[k] ? 'checkbox-marked' : 'checkbox-blank-outline'} size={22} color={renk.vurgu} /><Text style={[st.metin, { flex: 1 }]}>{yazi}</Text>
        </TouchableOpacity>
      ))}
      <Alt f={f} kapat={kapat} bas={bas} />
    </View>
  );
}

function OlayFormu({ a, tur, alici, veri, kapat }) {
  const f = useForm({ tarih: goster(bugun()), belgeNo: '', kurus: '', kesinti: '0', kdv: '0' });
  const odeme = tur === 'odeme', fatura = tur === 'fatura';
  const bas = () => f.gonder(() => {
    const o = olayOlustur(a, veri.olaylar, { tur, alici, tarih: tarihOku(f.v.tarih), belgeNo: f.v.belgeNo, kurus: kurusOku(f.v.kurus), kesintiKurus: kurusOku(f.v.kesinti), kdvKurus: kurusOku(f.v.kdv) }, bugun());
    const y = [olayYaz(o, veri.olaylar)];
    if (fatura) y.push(defterFisi(veri, hizmetFaturasi({ alici: a.sponsor, belgeNo: o.belgeNo, tarih: o.tarih, matrah: o.kurus, kdvKurus: o.kdvKurus })));
    if (odeme && alici === 'platform') y.push(defterFisi(veri, tahsilat({ bankaNo: o.belgeNo, tarih: o.tarih, kurus: o.kurus })));
    return y;
  }, kapat);
  return (
    <View style={{ gap: 10 }}>
      <Text style={st.metin}>{odeme ? `${ALICI_ADI[alici]} ödemesi` : ISLEM[tur]}</Text>
      <Alan ad="Tarih" placeholder="28.12.2026" maxLength={10} {...f.al('tarih')} />
      {(odeme || fatura) && <Alan ad={odeme ? 'Dekont numarası' : 'Fatura numarası'} maxLength={40} autoCapitalize="characters" {...f.al('belgeNo')} />}
      {odeme && <Alan ad="Dekonttaki tutar (TL)" keyboardType="decimal-pad" maxLength={18} {...f.al('kurus')} />}
      {odeme && <Alan ad="Kesilen stopaj (TL)" keyboardType="decimal-pad" maxLength={18} {...f.al('kesinti')} />}
      {(odeme || fatura) && <Alan ad={odeme ? 'Tutarın içindeki KDV (TL)' : 'Faturadaki KDV (TL)'} keyboardType="decimal-pad" maxLength={18} {...f.al('kdv')} />}
      {fatura && <Text style={st.solgun}>KDV hariç tutar anlaşmadan gelir; fatura muhasebeye de yazılır.</Text>}
      <Alt f={f} kapat={kapat} bas={bas} />
    </View>
  );
}

function Anlasma({ a, veri }) {
  const [acik, setAcik] = useState(false);
  const [form, setForm] = useState(null);
  const d = anlasmaDurumu(a, veri.olaylar, bugun());
  const olaylar = gecerliOlaylar(veri.olaylar, a.id).sort((x, y) => x.tarih.localeCompare(y.tarih));
  const gecikme = [...d.kalemler, ...d.isler].filter((x) => x.gecikti).length;

  const iptal = (o) => Alert.alert('Kayıt iptal edilsin mi?', 'Kayıt silinmez, hesaptan düşer. Muhasebeye yazıldıysa ters kaydı da girilir. Geri alınamaz.', [
    { text: 'Vazgeç', style: 'cancel' },
    { text: 'İptal et', style: 'destructive', onPress: async () => {
      let h;
      try {
        if (o.tur === 'fatura' && olaylar.some((x) => x.tur === 'odeme' && x.alici === 'platform')) throw new Error('Önce bu faturanın tahsilatını iptal et.');
        if (o.tur === 'bitti' && olaylar.some((x) => x.tur === 'rapor')) throw new Error('Önce yükümlülük raporunu iptal et.');
        const y = [olayYaz({ anlasmaId: a.id, tur: 'iptal', hedef: o.id, tarih: bugun() }, veri.olaylar)];
        const on = o.tur === 'fatura' ? 'fatura_' : o.alici === 'platform' ? 'banka_' : null;
        const f = on && veri.defter.find((x) => x.anahtar.startsWith(on) && x.belgeNo === o.belgeNo && !iptalMi(veri.defter, x));
        if (f) y.push(defterFisi(veri, tersKayit(f, { belgeNo: `IPTAL-${f.belgeNo}`, tarih: tersTarihi(veri.kapanislar, f, bugun()) })));
        h = await paketYaz(y);
      } catch (e) { h = e.message; }
      if (h) Alert.alert('İptal edilemedi', h);
    } },
  ]);

  return (
    <View style={st.kart}>
      <TouchableOpacity accessibilityRole="button" onPress={() => { setAcik(!acik); setForm(null); }} style={{ gap: 6 }}>
        <Satir kalin ad={`${a.sporcu} – ${a.sponsor}`} deger={tl(a.brutKurus)} />
        <Text style={gecikme ? st.uyari : st.solgun}>İmza {goster(a.imza)} · {d.fesih ? 'Feshedildi' : gecikme ? `${gecikme} iş gecikti` : d.tamam ? 'Tamamlandı' : 'Sürüyor'} · {acik ? 'Kapat' : 'Aç'}</Text>
      </TouchableOpacity>
      {acik && form && <OlayFormu key={form.tur + form.alici} a={a} veri={veri} {...form} kapat={() => setForm(null)} />}
      {acik && !form && (
        <>
          <Text style={st.bolum}>Paylar</Text>
          {d.kalemler.map((k) => (
            <View key={k.alici} style={{ gap: 4 }}>
              <Satir ad={`${ALICI_ADI[k.alici]}${k.alici === 'platform' ? '' : ` · ${k.ad}`}`} deger={tl(k.kurus)} />
              <Text style={k.gecikti ? st.uyari : st.solgun}>{k.kalan === 0 ? 'Ödendi' : `Kalan ${tl(k.kalan)} · ${k.sonTarih ? `son gün ${goster(k.sonTarih)}` : k.alici === 'platform' ? 'süre faturayla başlar' : 'süre sözleşmede yazmıyor'}`}</Text>
              {k.kalan > 0 && !d.fesih && <TouchableOpacity hitSlop={8} onPress={() => setForm({ tur: 'odeme', alici: k.alici })}><Text style={st.metin}>Ödemeyi kaydet ›</Text></TouchableOpacity>}
            </View>
          ))}
          <Text style={st.bolum}>İşler</Text>
          {d.isler.map((i) => (
            <View key={i.kod} style={{ gap: 4 }}>
              <Text style={st.metin}>{i.ad}</Text>
              <Text style={i.gecikti ? st.uyari : st.solgun}>{i.bitti ? `Yapıldı: ${goster(i.bitti)}` : i.sonTarih ? `Son gün ${goster(i.sonTarih)}` : 'Bekliyor'}</Text>
              {!i.bitti && !d.fesih && <TouchableOpacity hitSlop={8} onPress={() => setForm({ tur: i.kod })}><Text style={st.metin}>Yapıldı olarak işle ›</Text></TouchableOpacity>}
            </View>
          ))}
          {olaylar.length > 0 && <Text style={st.bolum}>Kayıtlar</Text>}
          {olaylar.map((o) => (
            <View key={o.id} style={st.satir}>
              <Text style={[st.solgun, { flex: 1 }]}>{goster(o.tarih)} · {o.tur === 'odeme' ? `${ALICI_ADI[o.alici]} ${tl(o.kurus)}` : ISLEM[o.tur]}{o.belgeNo ? ` · No ${o.belgeNo}` : ''}</Text>
              <TouchableOpacity hitSlop={10} onPress={() => iptal(o)}><Text style={st.uyari}>İptal et</Text></TouchableOpacity>
            </View>
          ))}
          {!d.fesih && !d.tamam && <Dugme ikincil yazi="Anlaşma feshedildi" onPress={() => setForm({ tur: 'fesih' })} />}
        </>
      )}
    </View>
  );
}

export default function OdemeTakipScreen({ navigation }) {
  const { veri, hata } = useMuhasebe();
  const [yeni, setYeni] = useState(false);
  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <PanelBaslik baslik="Ödeme takibi" navigation={navigation} />
      <KlavyeKaydir contentContainerStyle={st.ic}>
        {!veri && !hata && <ActivityIndicator />}
        {hata && <Text style={st.uyari}>Kayıtlar açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {veri && !SOZLESME_METNI_GUNCEL && <Text style={st.uyari}>Sözleşme metinleri hâlâ eski oranları yazıyor. Avukat onayıyla metinler değişmeden gerçek anlaşma imzalatma.</Text>}
        {veri && <Text style={st.solgun}>Ödemeyi sponsor kendi bankasından yapar. Burada dekontlar kaydedilir ve süreler izlenir.</Text>}
        {veri && (yeni ? <AnlasmaFormu kapat={() => setYeni(false)} /> : <View style={st.sira}><Dugme yazi="Anlaşma ekle" onPress={() => setYeni(true)} /></View>)}
        {veri && !veri.anlasmalar.length && <Text style={st.bolum}>Henüz anlaşma yok</Text>}
        {veri && [...veri.anlasmalar].sort((x, y) => y.imza.localeCompare(x.imza)).map((a) => <Anlasma key={a.id} a={a} veri={veri} />)}
      </KlavyeKaydir>
    </SafeAreaView>
  );
}
