/**
 * SPORCU DETAYI — sponsorun Piyasa'da karta dokununca gördüğü sayfa.
 *
 * Gösterilen: fotoğraf, tanıtım videoları (yalnız herkese açık olanlar), ad,
 * branş, il, yaş grubu, sporcunun kendi notu, doğrulanmış sosyal hesaplar.
 * GÖSTERİLMEYEN: ölçümler, puan, kulüp, sağlık/izleme verisi, iletişim bilgisi
 * (Sponsor Aracılık Sözleşmesi m.8.2). Veri sponsorGorunum.js'ten geçer.
 *
 * İletişim doğrudan sporcuya değil PLATFORMA gider (sözleşme m.6.5: 18 yaş
 * altıyla doğrudan iletişim yok; talep veli bilgisiyle yürür).
 * Video oynatıcı native modül istediği için video telefonun oynatıcısında açılır.
 */
import React, { useEffect, useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, getDoc, collection, query, where, limit, getDocs } from 'firebase/firestore';
import { auth, db } from '../../services/FirebaseConfig';
import { soruGonder } from '../../components/useAnindaOgrenme';
import { sponsoraGorunurMu, sponsorProfili } from '../../services/sponsorGorunum';
import { kaydedilenler, kaydetDegistir } from '../../services/sponsorKaydet';
import { SOSYAL_AGLAR } from '../../services/kartKurallari';
import { destegeYaz, baglantiAc } from '../../services/destegeYaz';
import Ikon from '../../theme/Ikon';
import { renk } from '../../theme';

import { PAKETLER, onerilenFiyat, paketUygunMu, talepMetni, tl } from '../../services/sponsorPaketleri';

export default function SporcuDetayScreen({ route, navigation }) {
  const id = route?.params?.id;
  const [p, setP] = useState(undefined);        // undefined: yükleniyor, null: gösterilemez
  const [videolar, setVideolar] = useState([]);
  const [kayitli, setKayitli] = useState(false);
  const [hata, setHata] = useState(false);      // okunamadı (internet) — 'gizli profil' ile karışmasın
  const [deneme, setDeneme] = useState(0);

  useEffect(() => {
    (async () => {
      setHata(false);
      try {
        // Sponsor yalnız kartı okuyabilir; kartı henüz oluşmamış sporcuyu diğer roller asıl kayıttan görür.
        let snap = await getDoc(doc(db, 'sponsorKartlari', id));
        if (!snap.exists()) snap = await getDoc(doc(db, 'sporcular', id));
        if (!snap.exists() || !sponsoraGorunurMu(snap.data())) { setP(null); return; }
        setP(sponsorProfili(id, snap.data()));
        // Kural: başkası yalnız visibility=='public' videoları okuyabilir; şart sorguda olmalı.
        const v = await getDocs(query(collection(db, 'sporcular', id, 'videolar'), where('visibility', '==', 'public'), limit(10)));
        setVideolar(v.docs.map((d) => d.data()).filter((x) => x.url && x.reviewStatus !== 'rejected')
          .sort((a, b) => (b.createdAt?.toMillis?.() || 0) - (a.createdAt?.toMillis?.() || 0)));
      } catch (e) {
        console.warn('SporcuDetay:', e.message);
        // Kural reddi = profil artık açık değil; diğerleri bağlantı sorunu.
        if (e?.code !== 'permission-denied') setHata(true);
        setP((x) => (x === undefined ? null : x));
      }
    })();
    kaydedilenler().then((l) => setKayitli(l.includes(id)));
  }, [id, deneme]);

  const epostayla = (paket) => {
    destegeYaz(
      `Sponsorluk talebi — sporcu ${id}${paket ? ' — ' + paket.ad : ''}`,
      `Merhaba,\n\n${p.ad} (${p.sporDali || 'branş'} · ${p.sehir || 'il'}) ile sponsorluk için görüşmek istiyorum.\n${paket ? `Paket: ${paket.ad}\n` : ''}\nFirma:\nYetkili:\nTelefon:\n`);
  };
  const [gonderiyor, setGonderiyor] = useState(false);
  const talepGonder = async (paket) => {
    if (gonderiyor) return;
    setGonderiyor(true);
    try {
      const u = (await getDoc(doc(db, 'users', auth.currentUser.uid))).data() || {};
      if (u.role === 'admin') { Alert.alert('Yönetici hesabı', 'Sponsorluk talepleri zaten sana gelir: Yönetici Paneli, Destek soruları.'); setGonderiyor(false); return; }
      await soruGonder(talepMetni({ ...p, id }, paket, u.sponsorTercih?.firmaAdi), u.role);
      Alert.alert('Talebin alındı', 'Y SPORTS yöneticisine gitti. Cevabı Bana Özel sekmesinde, Destek sayfasında görürsün.');
    } catch (e) {
      console.warn('sponsorluk talebi:', e.message);
      Alert.alert('Gönderilemedi', 'Bağlantını kontrol edip yeniden dene ya da e-postayla yaz.', [{ text: 'Vazgeç', style: 'cancel' }, { text: 'E-postayla yaz', onPress: () => epostayla(paket) }]);
    }
    setGonderiyor(false);
  };
  const iletisim = (paket) => Alert.alert('Sponsorluk talebi', `${p.ad} için talebin${paket ? ` (${paket.ad})` : ''} Y SPORTS yöneticisine gönderilsin mi? Bu bir teklif ya da ödeme değil.`,
    [{ text: 'Vazgeç', style: 'cancel' }, { text: 'Gönder', onPress: () => talepGonder(paket) }]);

  if (p === undefined) return <SafeAreaView style={st.kap}><ActivityIndicator color={renk.vurgu} style={{ marginTop: 80 }} /></SafeAreaView>;

  return (
    <SafeAreaView style={st.kap} edges={['top']}>
      <View style={st.ust}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={12} style={{ width: 36 }} accessibilityLabel="Geri"><Ikon ad="geriDon" boyut={28} renkli={renk.metin} /></TouchableOpacity>
        {p && (
          <TouchableOpacity hitSlop={12} onPress={async () => setKayitli((await kaydetDegistir(id)).includes(id))}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Ikon ad={kayitli ? 'kaydedildi' : 'kaydet'} boyut={18} renkli={kayitli ? renk.hata : renk.metinIkinci} />
              <Text style={[st.kaydet, kayitli && { color: renk.hata }]}>{kayitli ? 'Kaydedildi' : 'Kaydet'}</Text>
            </View>
          </TouchableOpacity>
        )}
      </View>

      {p === null && hata ? (
        <TouchableOpacity onPress={() => { setP(undefined); setDeneme((n) => n + 1); }} accessibilityRole="button">
          <Text style={[st.alt, { padding: 24, textAlign: 'center' }]}>Profil yüklenemedi. İnternetini kontrol et, yeniden denemek için dokun.</Text>
        </TouchableOpacity>
      ) : p === null ? (
        <Text style={[st.solgun, { padding: 24, textAlign: 'center' }]}>Bu sporcunun profili şu an görüntülenemiyor.</Text>
      ) : (
        <>
          <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 110 }}>
            {p.fotoUrl
              ? <Image source={{ uri: p.fotoUrl }} style={st.foto} />
              : <View style={[st.foto, st.bos]}><Text style={st.harf}>{p.ad[0]}</Text></View>}

            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <Text style={[st.ad, { flexShrink: 1 }]}>{p.ad}</Text>
              {p.dogrulanmis && <View style={{ marginTop: 14 }}><Ikon ad="dogrulanmis" boyut={22} renkli={renk.vurgu} /></View>}
            </View>
            <Text style={st.alt}>{[p.sporDali, p.sehir].filter(Boolean).join(' · ')}</Text>
            <Text style={st.solgun}>{p.yasGrubu}</Text>

            <Text style={st.bolum}>Tanıtım videoları</Text>
            {videolar.length === 0 ? <Text style={st.solgun}>Henüz herkese açık video yok.</Text> : videolar.map((v, i) => (
              <TouchableOpacity key={i} style={st.video} onPress={() => baglantiAc(v.url)}>
                <Ikon ad="video" boyut={22} renkli={renk.metin} />
                <Text style={[st.alt, { flex: 1 }]} numberOfLines={1}>{v.title || 'Tanıtım videosu'}</Text>
                <Text style={st.link}>Oynat ›</Text>
              </TouchableOpacity>
            ))}

            <Text style={st.bolum}>Sporcunun notu</Text>
            <Text style={p.sporcuNotu ? st.alt : st.solgun}>{p.sporcuNotu || 'Sporcu henüz not yazmadı.'}</Text>

            <Text style={st.bolum}>Sponsorluk paketleri</Text>
            <Text style={st.solgun}>Önerilen aralık tahminidir; son fiyatı sporcu{p.cocuk ? ' ve velisi' : ''} ile birlikte belirlersiniz.</Text>
            {PAKETLER.filter((k) => paketUygunMu(k, p)).map((k) => {
              const f = onerilenFiyat(k, p, videolar.length);
              return (
                <TouchableOpacity key={k.id} style={st.paket} onPress={() => iletisim(k)} activeOpacity={0.85}>
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                    <Text style={st.paketAd}>{k.ad}</Text>
                    <Text style={st.paketFiyat}>{tl(f.alt)}–{tl(f.ust)}</Text>
                  </View>
                  <Text style={st.solgun}>{k.birim} · Sen: {k.sponsor} · Sporcu: {k.sporcu}</Text>
                  <Text style={st.solgun}>Neden bu aralık: {f.gerekce.join(', ')}</Text>
                </TouchableOpacity>
              );
            })}

            {Object.keys(p.sosyal).length > 0 && (
              <>
                <Text style={st.bolum}>Doğrulanmış sosyal hesaplar</Text>
                {SOSYAL_AGLAR.filter(({ ag }) => p.sosyal[ag]).map(({ ag, ad, url }) => (
                  <TouchableOpacity key={ag} style={st.hesap} onPress={() => baglantiAc(url(p.sosyal[ag]))}>
                    <Text style={st.agAd}>{ad}</Text><Text style={st.alt}>@{p.sosyal[ag]}</Text>
                  </TouchableOpacity>
                ))}
              </>
            )}

            <Text style={[st.solgun, { marginTop: 20 }]}>
              Ölçüm ve sağlık verileri sponsorlarla paylaşılmaz. Görüşme talebin Y SPORTS üzerinden
              iletilir{p.cocuk ? '; 18 yaş altı sporcularda veli bilgilendirilir' : ''}.
            </Text>
          </ScrollView>
          <View style={st.alttaSabit}>
            <TouchableOpacity style={st.btn} onPress={() => iletisim()} activeOpacity={0.85}>
              <Text style={st.btnYazi}>İletişime geç</Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </SafeAreaView>
  );
}

const st = StyleSheet.create({
  kap: { flex: 1, backgroundColor: renk.zemin },
  ust: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingVertical: 6 },
  kaydet: { color: renk.metinIkinci, fontWeight: '700', fontSize: 14 },
  foto: { width: '100%', aspectRatio: 4 / 5, borderRadius: 16, backgroundColor: renk.yuzey },
  bos: { alignItems: 'center', justifyContent: 'center' },
  harf: { color: renk.metinSolgun, fontSize: 64, fontWeight: '900' },
  ad: { color: renk.metin, fontSize: 24, fontWeight: '900', marginTop: 14 },
  alt: { color: renk.metinIkinci, fontSize: 15 },
  solgun: { color: renk.metinSolgun, fontSize: 13, marginTop: 2 },
  bolum: { color: renk.metin, fontSize: 16, fontWeight: '800', marginTop: 22, marginBottom: 8 },
  video: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: renk.yuzey, borderRadius: 12, padding: 14, marginBottom: 8 },
  paket: { backgroundColor: renk.yuzey, borderRadius: 12, padding: 14, marginTop: 8 },
  paketAd: { color: renk.metin, fontSize: 15, fontWeight: '800' },
  paketFiyat: { color: renk.vurgu, fontSize: 15, fontWeight: '800' },
  link: { color: renk.metinIkinci, fontWeight: '700' },
  hesap: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: renk.cizgi },
  agAd: { color: renk.metin, width: 90, fontWeight: '700' },
  alttaSabit: { position: 'absolute', left: 0, right: 0, bottom: 0, padding: 16, backgroundColor: renk.zemin, borderTopWidth: 1, borderTopColor: renk.cizgi },
  btn: { backgroundColor: renk.vurgu, borderRadius: 12, paddingVertical: 15, alignItems: 'center' },
  btnYazi: { color: renk.metin, fontSize: 15, fontWeight: '900' },
});
