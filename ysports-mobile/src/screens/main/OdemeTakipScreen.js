/**
 * ÖDEME TAKİBİ (yönetici) — anlaşmada kim ne kadar, ne zamana kadar almalı. Hesap: services/odemeTakip.js.
 * Para GÖNDERMEZ. Y SPORTS faturası ve tahsilatı aynı anda muhasebe defterine de yazılır (ikisi birden ya da hiçbiri).
 */
import React, { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { collection, doc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { hizmetFaturasi, iptalMi, kaydet, kurusOku, siradaki, tahsilat, tarihOku, tersKayit } from '../../services/muhasebe';
import { ALICI_ADI, anlasmaDurumu, anlasmaOlustur, gecerliOlaylar, olayOlustur } from '../../services/odemeTakip';
import { SOZLESME_METNI_GUNCEL } from '../../services/denetimAjani';
import PanelBaslik from '../../components/PanelBaslik';
import { Alan, Dugme, Satir, bugun, goster, st, tl, useMuhasebe } from '../../components/MuhasebeParca';

const ISLEM = { fatura: 'Y SPORTS faturası', bildirim: 'Bakanlık bildirimi', bitti: 'Kampanya bitişi', rapor: 'Yükümlülük raporu', fesih: 'Fesih' };

/** yazilar: [[yol, veri]] — tek pakette, hepsi ya da hiçbiri. Hata metni döner. */
async function paketYaz(yazilar) {
  const p = writeBatch(db);
  for (const [ref, v] of yazilar) p.set(ref, { ...v, giren: auth.currentUser?.uid, at: serverTimestamp() });
  try { await p.commit(); return ''; } catch (e) {
    return e.code === 'permission-denied' ? 'Kaydedilemedi. Yönetici izni yok ya da bu belge zaten kayıtlı.' : 'Kaydedilemedi. Bağlantını kontrol edip yeniden dene.';
  }
}
const defterRef = (f) => doc(db, 'defter', encodeURIComponent(f.anahtar));
const olayRef = () => doc(collection(db, 'anlasmaOlaylari'));
function defterFisi(defter, f) {
  const y = siradaki(defter, f);
  if (defter.some((x) => x.anahtar === y.anahtar)) throw new Error('Bu belge numarası muhasebede zaten kayıtlı.');
  kaydet(defter, y);
  return [defterRef(y), y];
}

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
  const f = useForm({ sporcu: '', sponsor: '', federasyon: '', kulup: '', temsilci: '', bedel: '', imza: goster(bugun()), kucuk: null, veliOnay: '' });
  const bas = () => f.gonder(() => {
    const a = anlasmaOlustur({ ...f.v, brutKurus: kurusOku(f.v.bedel), imza: tarihOku(f.v.imza), veliOnay: tarihOku(f.v.veliOnay) }, bugun());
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
      <Alt f={f} kapat={kapat} bas={bas} />
    </View>
  );
}

function OlayFormu({ a, tur, alici, veri, kapat }) {
  const f = useForm({ tarih: goster(bugun()), belgeNo: '', kurus: '', kesinti: '0', kdv: '0' });
  const odeme = tur === 'odeme', fatura = tur === 'fatura';
  const bas = () => f.gonder(() => {
    const o = olayOlustur(a, veri.olaylar, { tur, alici, tarih: tarihOku(f.v.tarih), belgeNo: f.v.belgeNo, kurus: kurusOku(f.v.kurus), kesintiKurus: kurusOku(f.v.kesinti), kdvKurus: kurusOku(f.v.kdv) }, bugun());
    const y = [[olayRef(), o]];
    if (fatura) y.push(defterFisi(veri.defter, hizmetFaturasi({ alici: a.sponsor, belgeNo: o.belgeNo, tarih: o.tarih, matrah: o.kurus, kdvKurus: o.kdvKurus })));
    if (odeme && alici === 'platform') y.push(defterFisi(veri.defter, tahsilat({ bankaNo: o.belgeNo, tarih: o.tarih, kurus: o.kurus })));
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
        const y = [[olayRef(), { anlasmaId: a.id, tur: 'iptal', hedef: o.id, tarih: bugun() }]];
        const on = o.tur === 'fatura' ? 'fatura_' : o.alici === 'platform' ? 'banka_' : null;
        const f = on && veri.defter.find((x) => x.anahtar.startsWith(on) && x.belgeNo === o.belgeNo && !iptalMi(veri.defter, x));
        if (f) y.push(defterFisi(veri.defter, tersKayit(f, { belgeNo: `IPTAL-${f.belgeNo}`, tarih: bugun() })));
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
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={st.ic}>
        {!veri && !hata && <ActivityIndicator />}
        {hata && <Text style={st.uyari}>Kayıtlar açılamadı. Bağlantını kontrol edip sayfayı yeniden aç.</Text>}
        {veri && !SOZLESME_METNI_GUNCEL && <Text style={st.uyari}>Sözleşme metinleri hâlâ eski oranları yazıyor. Avukat onayıyla metinler değişmeden gerçek anlaşma imzalatma.</Text>}
        {veri && <Text style={st.solgun}>Ödemeyi sponsor kendi bankasından yapar. Burada dekontlar kaydedilir ve süreler izlenir.</Text>}
        {veri && (yeni ? <AnlasmaFormu kapat={() => setYeni(false)} /> : <View style={st.sira}><Dugme yazi="Anlaşma ekle" onPress={() => setYeni(true)} /></View>)}
        {veri && !veri.anlasmalar.length && <Text style={st.bolum}>Henüz anlaşma yok</Text>}
        {veri && [...veri.anlasmalar].sort((x, y) => y.imza.localeCompare(x.imza)).map((a) => <Anlasma key={a.id} a={a} veri={veri} />)}
      </ScrollView>
    </SafeAreaView>
  );
}
