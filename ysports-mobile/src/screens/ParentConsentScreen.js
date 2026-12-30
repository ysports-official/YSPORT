/**
 * ParentConsentScreen — veli, KENDİ cihazından çocuğunun hesabını onaylar
 *
 * Sözleşme (EK-1 Veli Muvafakatnamesi) gereği:
 * - Onay veliye ait ayrı bir cihazdan alınır; çocuğun telefonundan verilen onay geçersizdir.
 * - İzinler AYRI AYRI verilir; zorunlu olmayanların verilmemesi hizmeti engellemez.
 * - Veli onayını her zaman geri alabilir.
 *
 * Veli, çocuğun kayıtta yazdığı e-postayla girer (VeliOnayService); anahtar yoktur.
 */
import React, { useEffect, useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView,
  KeyboardAvoidingView, ActivityIndicator, Alert, StatusBar,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import Ikon from '../theme/Ikon';
import { authErrorMessage } from '../services/AuthService';
import { hazirMi as googleHazirMi } from '../services/GoogleAuth';
import {
  cocuklarim, dogrulamaGonder, dogrulamayaBak, onayGeriAl, onayVer, veliCikis, veliGiris, veliGoogle, veliSifreSifirla,
} from '../services/VeliOnayService';
import { CAYMA_SURESI_SAAT, caymaDurumu, jetonDurumu, kalanSureMetni } from '../services/consentRules';
import { DESTEK_EPOSTA } from '../data/iletisim';

export default function ParentConsentScreen({ navigation }) {
  const [email, setEmail]   = useState('');
  const [sifre, setSifre]   = useState('');
  const [oturum, setOturum] = useState(null);   // { email, dogrulandi }
  const [liste, setListe]   = useState([]);
  const [secili, setSecili] = useState(null);
  const [parentName, setParentName]     = useState('');
  const [parentTc, setParentTc]         = useState('');
  const [busy, setBusy]                 = useState(false);
  const [err, setErr]                   = useState('');

  // Zorunlu izinler — bunlar olmadan hesap çalışmaz
  const [pKatilim, setPKatilim] = useState(false);
  const [pSozlesme, setPSozlesme] = useState(false);
  // İsteğe bağlı — verilmemesi hizmeti engellemez
  const [pVideo, setPVideo]     = useState(false);
  const [pAI, setPAI]           = useState(false);
  const [pAcik, setPAcik]       = useState(false);
  const [pSponsor, setPSponsor] = useState(false);

  const zorunluTamam = pKatilim && pSozlesme;
  const canSubmit =
    parentName.trim().length > 2 && zorunluTamam && !busy;

  useEffect(() => () => { veliCikis(); }, []);

  /** Her düğme aynı kalıptan geçer: kilitle, çalıştır, hatayı ekrana yaz. */
  const yap = async (is) => {
    if (busy) return;
    setBusy(true); setErr('');
    try { await is(); }
    catch (e) {
      const iptal = /cancel|12501/i.test(e?.code || e?.message || '');
      if (!iptal) setErr(e?.code === 'permission-denied' ? 'Bu işlem için yetki yok. İsteğin süresi dolmuş olabilir.' : authErrorMessage(e));
    } finally { setBusy(false); }
  };
  const oturumAc = async (o) => {
    setOturum(o); setSifre('');
    if (o.dogrulandi) setListe(await cocuklarim());
  };
  const kontrolEt = () => yap(async () => {
    const o = await dogrulamayaBak();
    if (!o.dogrulandi) throw new Error('E-posta henüz doğrulanmamış. Gelen kutunuzdaki ve istenmeyen klasöründeki bağlantıya dokunun.');
    await oturumAc(o);
  });
  const sifirla = () => {
    if (!email.includes('@')) { setErr('Önce e-posta adresinizi yazın.'); return; }
    yap(async () => {
      await veliSifreSifirla(email);
      Alert.alert('Bağlantı gönderildi', 'Bu adresle bir hesap varsa şifre sıfırlama bağlantısı birazdan gelir.');
    });
  };
  const sec = (k) => {
    setErr('');
    // İzinler çocuktan çocuğa taşınmasın.
    [setPKatilim, setPSozlesme, setPVideo, setPAI, setPAcik, setPSponsor].forEach((f) => f(false));
    setSecili(k);
  };

  const handleSubmit = () => canSubmit && yap(async () => {
    await onayVer(secili, {
      parentName: parentName.trim(), parentTc,
      permissions: {
        katilim: pKatilim,
        sozlesmeOkundu: pSozlesme,
        videoYukleme: pVideo,
        aiAnaliz: pAI,
        acikGorunurluk: pAcik,   // varsayılan KAPALI — kısıtlı görünürlük korunur
        sponsorluk: pSponsor,
      },
    });
    setSecili(null);
    Alert.alert('Onay tamamlandı', `Çocuğunuzun hesabı aktifleşti.\n\nBu onayı önümüzdeki ${CAYMA_SURESI_SAAT} saat `
      + `içinde bu ekrandan gerekçe göstermeden geri alabilirsiniz. Sonrasında talebiniz ${DESTEK_EPOSTA} üzerinden karşılanır.`);
    setListe(await cocuklarim());
  });

  const geriAl = (k) => Alert.alert('Onayı geri al',
    'Onayınızı geri alırsanız çocuğunuzun hesabı yeniden kısıtlanır ve içerik paylaşamaz. Emin misiniz?',
    [{ text: 'Vazgeç', style: 'cancel' },
      { text: 'Evet, geri al', style: 'destructive', onPress: () => yap(async () => {
        await onayGeriAl(k);
        setListe(await cocuklarim());
      }) }]);

  const geri = () => (secili ? setSecili(null) : navigation.goBack());

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={renk.zemin} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior="padding">
        <ScrollView contentContainerStyle={s.scroll} keyboardShouldPersistTaps="handled">

          <TouchableOpacity style={s.backBtn} onPress={geri} accessibilityLabel="Geri">
            <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
          </TouchableOpacity>

          <Text style={s.title}>Veli Onayı</Text>
          <Text style={s.sub}>
            18 yaşından küçük sporcuların Y SPORTS'u kullanabilmesi için yasal temsilcisinin
            onayı gerekir. Onayı ilk 24 saat bu ekrandan, sonrasında bize yazarak geri alabilirsiniz.
          </Text>

          {!oturum && (
            <>
              <Text style={s.hint}>Çocuğunuzun kayıtta yazdığı e-posta adresinizle girin. Hesabınız yoksa bu adresle açılır.</Text>
              {googleHazirMi() && (
                <TouchableOpacity style={s.ikinci} disabled={busy} onPress={() => yap(async () => oturumAc(await veliGoogle()))}>
                  <I name="google" size={18} color={renk.metin} />
                  <Text style={s.ikinciText}>Google ile devam et</Text>
                </TouchableOpacity>
              )}
              <Field label="E-posta adresiniz">
                <TextInput style={s.inp} placeholder="veli@eposta.com" placeholderTextColor={renk.metinSolgun}
                  keyboardType="email-address" autoCapitalize="none" autoCorrect={false}
                  value={email} onChangeText={(t) => { setEmail(t); setErr(''); }} editable={!busy} />
              </Field>
              <Field label="Şifre (en az 6 karakter)">
                <TextInput style={s.inp} secureTextEntry autoCapitalize="none"
                  value={sifre} onChangeText={(t) => { setSifre(t); setErr(''); }} editable={!busy} />
              </Field>
              <Dugme t="Devam et" busy={busy} kapali={!email.includes('@') || sifre.length < 6}
                onPress={() => yap(async () => oturumAc(await veliGiris(email, sifre)))} />
              <Baglanti t="Şifremi unuttum" onPress={sifirla} />
            </>
          )}

          {oturum && !oturum.dogrulandi && (
            <>
              <Text style={s.section}>E-postanızı doğrulayın</Text>
              <Text style={s.sub}>{oturum.email} adresine bir bağlantı gönderdik. Bağlantıya dokunun, sonra buraya dönün.</Text>
              <Dugme t="Doğruladım, devam et" busy={busy} onPress={kontrolEt} />
              <Baglanti t="Bağlantıyı yeniden gönder" onPress={() => yap(async () => {
                await dogrulamaGonder();
                Alert.alert('Gönderildi', 'İstenmeyen klasörüne de bakın.');
              })} />
            </>
          )}

          {oturum?.dogrulandi && !secili && (
            <>
              <Text style={s.section}>Çocuğunuzun hesabı</Text>
              {liste.length === 0 && !busy && (
                <Text style={s.sub}>{oturum.email} adresine gelen istek yok. Çocuğunuz bekleme ekranında bu adresin yazdığını kontrol etsin.</Text>
              )}
              {liste.map((k) => {
                const d = jetonDurumu(k), c = caymaDurumu(k);
                return (
                  <View key={k.id} style={s.cocuk}>
                    <Text style={s.cocukAd}>{k.athleteName || 'Adı yazılmamış'}</Text>
                    <Text style={s.checkText}>{k.athleteEmail}</Text>
                    <Text style={s.checkText}>{DURUM[d.sebep] || DURUM.suresi_doldu}</Text>
                    {d.gecerli && <Dugme t="İncele ve onayla" busy={busy} onPress={() => sec(k)} />}
                    {c.acik && <Baglanti t={`Onayı geri al (kalan: ${kalanSureMetni(c.kalanMs)})`} onPress={() => geriAl(k)} />}
                  </View>
                );
              })}
              <Baglanti t="Listeyi yenile" onPress={() => yap(async () => setListe(await cocuklarim()))} />
              <Baglanti t="Başka e-postayla gir" onPress={() => { veliCikis(); setOturum(null); setListe([]); }} />
            </>
          )}

          {secili && (
            <>
          <Text style={s.section}>Onaylayacağınız hesap</Text>
          <Text style={s.cocukAd}>{secili.athleteName}</Text>
          <Text style={s.sub}>{secili.athleteEmail}, doğum tarihi {String(secili.birthDate || '').split('-').reverse().join('.')}</Text>

          <Text style={s.section}>Sizin bilgileriniz</Text>
          <Field label="Ad Soyad *">
            <TextInput style={s.inp} placeholder="Adınız Soyadınız" placeholderTextColor={renk.metinSolgun}
              value={parentName} onChangeText={setParentName} editable={!busy} />
          </Field>
          <Field label="T.C. Kimlik No (isteğe bağlı)">
            <TextInput style={s.inp} placeholder="12345678901" placeholderTextColor={renk.metinSolgun}
              keyboardType="number-pad" maxLength={11}
              value={parentTc} onChangeText={setParentTc} editable={!busy} />
          </Field>

          {/* ── İzinler ── */}
          <Text style={s.section}>Verdiğiniz izinler</Text>
          <Text style={s.hint}>
            İzinler ayrı ayrı verilir. İşaretlemediğiniz izin verilmemiş sayılır. Zorunlu
            olanlar dışındakileri vermemeniz çocuğunuzun uygulamayı kullanmasını engellemez.
          </Text>

          <Check on={pKatilim} set={setPKatilim} required
            t="Çocuğumun Y SPORTS'a üye olmasına ve profil oluşturmasına izin veriyorum." />
          <Check on={pSozlesme} set={setPSozlesme} required
            t="Sporcu Sözleşmesi'ni ve KVKK Aydınlatma Metni'ni okudum, anladım ve onaylıyorum." />

          <Check on={pVideo} set={setPVideo}
            t="Çocuğumun performans videosu yüklemesine izin veriyorum." />
          <Check on={pAI} set={setPAI}
            t="Videoların yapay zekâ ile ölçülmesine izin veriyorum (sıçrama yüksekliği vb.)." />
          <Check on={pSponsor} set={setPSponsor}
            t="Sponsor markalarla eşleşmesine izin veriyorum. Her kampanya için ayrıca bilgilendirileceğim." />

          <View style={s.warnBox}>
            <Check on={pAcik} set={setPAcik}
              t="Videolarının HERKESE AÇIK keşif akışında gösterilmesine izin veriyorum." />
            <Text style={s.warnText}>
              <I name="alert" size={13} color={renk.uyari} /> Bu izni vermezseniz çocuğunuzun içerikleri yalnızca doğrulanmış kulüp ve
              akademi hesaplarına görünür. Önerimiz: kapalı bırakın.
            </Text>
          </View>

          <View style={s.promise}>
            <Text style={s.promiseTitle}>Y SPORTS taahhüt eder</Text>
            <Text style={s.promiseItem}>• Çocuğunuzdan hiçbir ad altında ücret istenmez.</Text>
            <Text style={s.promiseItem}>• Yetişkinler çocuğunuza özel mesaj gönderemez.</Text>
            <Text style={s.promiseItem}>• Tam konum, ev ve okul adresi asla yayınlanmaz.</Text>
            <Text style={s.promiseItem}>• Yurt dışı kulüp/menajer teması platformdan yapılmaz.</Text>
            <Text style={s.promiseItem}>• Çocuğunuza cezai şart uygulanmaz.</Text>
          </View>

          <Dugme t="Onayı Tamamla" busy={busy} kapali={!canSubmit} onPress={handleSubmit} />
          {!zorunluTamam && <Text style={s.hint}>Devam etmek için ilk iki izin zorunludur.</Text>}
          <Text style={s.hint}>
            Onayınızı verdikten sonraki {CAYMA_SURESI_SAAT} saat içinde bu ekrandan
            gerekçe göstermeden geri alabilirsiniz.
          </Text>
            </>
          )}

          {err ? <Text style={s.err}>{err}</Text> : null}

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const DURUM = {
  gecerli: 'Onayınızı bekliyor', zaten_onayli: 'Onaylandı', geri_alindi: 'Onay geri alındı. Yeniden onaylamak isterseniz çocuğunuz bekleme ekranından yeni istek göndersin.',
  suresi_doldu: 'İsteğin süresi doldu. Çocuğunuz bekleme ekranından yenileyebilir.',
};

function Dugme({ t, onPress, busy, kapali }) {
  return (
    <TouchableOpacity style={[s.btn, { opacity: kapali ? 0.4 : 1 }]} onPress={onPress} disabled={busy || kapali}>
      {busy ? <ActivityIndicator color={renk.metin} /> : <Text style={s.btnText}>{t}</Text>}
    </TouchableOpacity>
  );
}
function Baglanti({ t, onPress }) {
  return <TouchableOpacity onPress={onPress} style={{ paddingVertical: 14, alignItems: 'center' }}><Text style={s.baglanti}>{t}</Text></TouchableOpacity>;
}

function Field({ label, children }) {
  return <View style={{ gap: 6, marginBottom: 12 }}><Text style={s.label}>{label}</Text>{children}</View>;
}

function Check({ on, set, t, required }) {
  return (
    <TouchableOpacity style={s.checkRow} onPress={() => set(v => !v)} activeOpacity={0.7}>
      <View style={[s.box, on && s.boxOn]}>{on ? <I name="check" size={14} color={renk.metin} /> : null}</View>
      <Text style={s.checkText}>
        {t}{required ? <Text style={{ color: renk.hata }}> *</Text> : null}
      </Text>
    </TouchableOpacity>
  );
}

const s = StyleSheet.create({
  safe:   { flex: 1, backgroundColor: renk.zemin },
  scroll: { padding: 20, paddingBottom: 48 },

  backBtn:   { width: 40, height: 40, justifyContent: 'center', marginBottom: 10 },

  title: { color: renk.metin, fontSize: 26, fontWeight: '900', marginBottom: 8 },
  sub:   { color: renk.metinIkinci, fontSize: 13, lineHeight: 20, marginBottom: 22 },

  section: { color: renk.metin, fontSize: 18, fontWeight: '800', marginTop: 20, marginBottom: 10 },
  label:   { color: renk.metinIkinci, fontSize: 12, fontWeight: '600' },
  inp:     { backgroundColor: renk.yuzey, borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, color: renk.metin, fontSize: 15, borderWidth: 1, borderColor: renk.cizgi },
  hint:    { color: renk.metinSolgun, fontSize: 13, lineHeight: 19, marginBottom: 8 },

  checkRow:  { flexDirection: 'row', alignItems: 'flex-start', gap: 12, paddingVertical: 10 },
  box:       { width: 22, height: 22, borderRadius: 6, borderWidth: 1.5, borderColor: renk.cizgi, backgroundColor: renk.yuzey, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  boxOn:     { backgroundColor: renk.vurgu, borderColor: renk.vurgu },
  tick:      { color: renk.metin, fontSize: 14, fontWeight: '900' },
  checkText: { color: renk.metinIkinci, fontSize: 13, flex: 1, lineHeight: 19 },

  warnBox:  { backgroundColor: renk.uyariSis, borderRadius: 12, padding: 12, borderWidth: 1, borderColor: renk.uyariSis, marginTop: 8 },
  warnText: { color: renk.uyari, fontSize: 13, lineHeight: 19, marginTop: 4 },

  promise:      { backgroundColor: renk.basariSis, borderRadius: 12, padding: 14, borderWidth: 1, borderColor: renk.basariSis, gap: 5, marginTop: 20 },
  promiseTitle: { color: renk.basari, fontSize: 13, fontWeight: '800', marginBottom: 4 },
  promiseItem:  { color: renk.metinIkinci, fontSize: 12, lineHeight: 18 },

  err: { color: renk.hata, fontSize: 13, marginTop: 16 },
  baglanti: { color: renk.vurgu, fontSize: 14, fontWeight: '700' },
  ikinci: { flexDirection: 'row', gap: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: renk.yuzey, borderRadius: 14, paddingVertical: 15, marginBottom: 20 },
  ikinciText: { color: renk.metin, fontSize: 15, fontWeight: '700' },
  cocuk: { backgroundColor: renk.yuzey, borderRadius: 14, padding: 16, marginBottom: 12, gap: 4 },
  cocukAd: { color: renk.metin, fontSize: 18, fontWeight: '800' },

  btn:     { backgroundColor: renk.vurgu, borderRadius: 14, paddingVertical: 17, alignItems: 'center', marginTop: 22 },
  btnText: { color: renk.metin, fontSize: 16, fontWeight: '800' },
});
