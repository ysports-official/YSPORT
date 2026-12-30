import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  StatusBar, ActivityIndicator, Modal, Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { renk } from '../theme';
import Ikon from '../theme/Ikon';
import { eksikOnaylar, onaylariKaydet } from '../services/ConsentService';
import { gerekenBelgeler, RIZALAR, BELGELER } from '../data/legalTexts';
import { guncelleniyor, onayIstenen } from '../services/metinDurumu';
import MetinNotu from '../components/MetinNotu';
import MarkdownMetin from '../components/MarkdownMetin';

/**
 * ONAY KAPISI — panele girmeden önce yasal onaylar.
 * Sporcu, federasyon, kulüp ve il temsilcisi girişlerinin HEPSİNDE çalışır;
 * gösterilen sözleşme role göre değişir (legalTexts.js).
 *
 * Kapı App seviyesinde: kullanıcı hiçbir sekmeye ulaşmadan buradan geçer.
 * (Veli onayı kapısında 3 Ağustos'ta tam bu hata yapılmıştı — kapı navigatörün
 * içindeydi ve atlanabiliyordu.)
 */

const C = {
  bg: renk.zemin, card: renk.yuzey, bdr: renk.cizgi,
  text: renk.metin, text2: renk.metinIkinci, dim: renk.metinSolgun,
  accent: renk.vurgu, ok: renk.basari, warn: renk.uyari,
};

export default function OnayKapisiScreen({ uid, rol, onTamamlandi }) {
  const [belgeler, setBelgeler] = useState([]);
  const [kabul,    setKabul]    = useState({});
  const [loading,  setLoading]  = useState(true);
  const [saving,   setSaving]   = useState(false);
  const [acik,     setAcik]     = useState(null);   // okunan belge
  // Açık rıza kalemleri — hepsi VARSAYILAN KAPALI. Önceden işaretli gelen bir
  // kutu KVKK'da geçerli rıza sayılmaz; kullanıcının aktif eylemi gerekir.
  const [rizalar,  setRizalar]  = useState({});

  const yukle = useCallback(async () => {
    setLoading(true);
    try {
      const eksik = await eksikOnaylar(uid, rol);

      // KİLİTLENME KORUMASI
      // Bu ekran YALNIZCA App.js "onay eksik" dediği için açılır ve App.js bu
      // kararı SADECE Firestore anlık görüntüsünden verir. eksikOnaylar ise
      // sunucu okunamazsa AsyncStorage önbelleğine düşebiliyor. İkisi ayrışırsa
      // (önbellek "tamam" der, sunucuda kayıt yoktur) liste boş kalıyordu:
      // ekranda hiç belge yok, düğme `belgeler.length > 0` şartı yüzünden ölü,
      // onTamamlandi ise App.js'te boş fonksiyon → kullanıcı boş bir ekranda
      // KALICI olarak kilitleniyor, uygulamaya hiç giremiyordu.
      //
      // Çözüm: liste boşsa gereken belgelerin TAMAMINI göster. Kullanıcı
      // yeniden onaylar, kayıt sunucuya gider, kapı gerçekten kapanır.
      // Fazladan bir kez onay istemek, uygulamaya hiç girememekten iyidir.
      setBelgeler(eksik.length > 0 ? eksik : onayIstenen(rol));
      if (eksik.length === 0) onTamamlandi();
    } catch (e) {
      // Hata durumunda da ekranı boş bırakma — aynı kilitlenme oluşur.
      setBelgeler(onayIstenen(rol));
      Alert.alert('Yüklenemedi', e.message);
    } finally {
      setLoading(false);
    }
  }, [uid, rol, onTamamlandi]);

  useEffect(() => { yukle(); }, [yukle]);

  const hepsiKabul = belgeler.length > 0 && belgeler.every(b => kabul[b.anahtar]);

  const devam = async () => {
    if (!hepsiKabul) return;
    setSaving(true);
    try {
      await onaylariKaydet(uid, rol, rizalar);
      onTamamlandi();
    } catch (e) {
      Alert.alert('Kaydedilemedi', e.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <View style={s.center}><ActivityIndicator color={C.accent} size="large" /></View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      <ScrollView contentContainerStyle={s.scroll} showsVerticalScrollIndicator={false}>
        <Text style={s.baslik}>Devam etmeden önce</Text>
        <Text style={s.altBaslik}>
          Aşağıdaki belgeleri okuyup onaylaman gerekiyor. Her birine dokunarak
          tam metnini görebilirsin.
        </Text>

        {belgeler.map(b => {
          const secili = !!kabul[b.anahtar];
          return (
            <View key={b.anahtar} style={[s.kart, secili && { borderColor: C.ok + '66' }]}>
              <TouchableOpacity style={s.kartUst} onPress={() => setAcik(b)} activeOpacity={0.8}>
                <View style={{ flex: 1 }}>
                  <Text style={s.kartBaslik}>{b.baslik}</Text>
                  <Text style={s.kartSurum}>sürüm {b.surum} · okumak için dokun</Text>
                </View>
                <Text style={s.ok}>›</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={s.kutuSatir}
                onPress={() => setKabul(p => ({ ...p, [b.anahtar]: !p[b.anahtar] }))}
                activeOpacity={0.7}
              >
                <View style={[s.kutu, secili && s.kutuDolu]}>
                  {secili && <I name="check" size={16} color={renk.metin} />}
                </View>
                <Text style={s.kutuYazi}>Okudum, kabul ediyorum</Text>
              </TouchableOpacity>
            </View>
          );
        })}

        {gerekenBelgeler(rol).filter(guncelleniyor).map((b) => (
          <View key={b.anahtar} style={s.kart}>
            <TouchableOpacity style={s.kartUst} onPress={() => setAcik(b)} activeOpacity={0.8}>
              <View style={{ flex: 1 }}>
                <Text style={s.kartBaslik}>{b.baslik}</Text>
                <Text style={s.kartSurum}>Güncelleniyor · şimdilik onayın gerekmiyor</Text>
              </View>
              <Text style={s.ok}>›</Text>
            </TouchableOpacity>
            <View style={{ paddingHorizontal: 14 }}><MetinNotu belge={b} /></View>
          </View>
        ))}

        {/* ── AÇIK RIZA — İSTEĞE BAĞLI ─────────────────────────────────
            Bunlar kapıyı ENGELLEMEZ. Açık Rıza Beyanı metni "hiçbirini
            vermeseniz de platforma üye olabilirsiniz" diyor; KVKK'da da
            rıza hizmetin şartına bağlanamaz. Eskiden tek kutuda toplanıp
            zorunlu tutuluyordu — hem metne aykırıydı hem de dayatılan
            rıza geçersizdi. */}
        <View style={s.rizaBaslikKutu}>
          <Text style={s.rizaBaslik}>İsteğe bağlı izinler</Text>
          <Text style={s.rizaAlt}>
            Bunların hiçbirini vermeden de devam edebilirsin. İstediğin zaman
            ayarlardan değiştirebilirsin.
          </Text>
          {/* Rıza metni artık zorunlu belge listesinde değil; okunabilir kalması
              için buradan açılıyor. Neye rıza verdiğini görmeden onay veremez. */}
          <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }}
            onPress={() => setAcik({ baslik: 'Açık Rıza Beyanı', ...BELGELER.acik_riza })}
          >
            <Text style={s.rizaOku}>Açık Rıza Beyanı'nın tam metnini oku ›</Text>
          </TouchableOpacity>
        </View>

        {RIZALAR.map(r => {
          const secili = rizalar[r.anahtar] === true;
          return (
            <TouchableOpacity
              key={r.anahtar}
              style={[s.kart, secili && { borderColor: C.ok + '66' }]}
              activeOpacity={0.7}
              onPress={() => setRizalar(p => ({ ...p, [r.anahtar]: !p[r.anahtar] }))}
            >
              <View style={[s.kutuSatir, { paddingTop: 14, alignItems: 'flex-start' }]}>
                <View style={[s.kutu, secili && s.kutuDolu]}>
                  {secili && <I name="check" size={16} color={renk.metin} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.kartBaslik}>{r.baslik}</Text>
                  <Text style={s.rizaAciklama}>{r.aciklama}</Text>
                  <Text style={s.rizaSonuc}>{r.sonucu}</Text>
                </View>
              </View>
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity
          style={[s.devamBtn, (!hepsiKabul || saving) && { opacity: 0.4 }]}
          disabled={!hepsiKabul || saving}
          onPress={devam}
        >
          {saving
            ? <ActivityIndicator color={renk.metin} />
            : <Text style={s.devamText}>Onayla ve Devam Et</Text>}
        </TouchableOpacity>

        <Text style={s.dipnot}>
          Onayın; kimliğin, tarih ve onayladığın metnin sürümüyle birlikte kaydedilir.
          Belgeler güncellenirse yeniden onayın istenir.
        </Text>
      </ScrollView>

      <Modal visible={!!acik} animationType="slide" onRequestClose={() => setAcik(null)}>
        <SafeAreaView style={s.safe}>
          <View style={s.modalUst}>
            <TouchableOpacity hitSlop={{ top: 12, bottom: 12 }} onPress={() => setAcik(null)} style={{ width: 40 }} accessibilityLabel="Geri">
              <Ikon ad="geriDon" boyut={28} renkli={renk.metin} />
            </TouchableOpacity>
            <Text style={s.modalBaslik} numberOfLines={1}>{acik?.baslik}</Text>
            <View style={{ width: 40 }} />
          </View>
          <ScrollView contentContainerStyle={s.modalGovde}>
            {/* Ham markdown basılıyordu: "**kalın**", "#", "|" işaretleri
                düz yazı olarak görünüyordu. Onaylatılan bir belge için
                kabul edilemez. */}
            <MetinNotu belge={acik} />
            <MarkdownMetin metin={acik?.metin} />
          </ScrollView>
          <TouchableOpacity
            style={s.modalBtn}
            onPress={() => {
              if (!guncelleniyor(acik)) setKabul(p => ({ ...p, [acik.anahtar]: true }));
              setAcik(null);
            }}
          >
            <Text style={s.modalBtnText}>{guncelleniyor(acik) ? 'Kapat' : 'Okudum, kabul ediyorum'}</Text>
          </TouchableOpacity>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const s = StyleSheet.create({
  safe:       { flex: 1, backgroundColor: C.bg },
  center:     { flex: 1, justifyContent: 'center', alignItems: 'center' },
  scroll:     { padding: 20, paddingTop: 40, paddingBottom: 40 },
  baslik:     { color: C.text, fontSize: 22, fontWeight: '800', marginBottom: 6 },
  altBaslik:  { color: C.text2, fontSize: 12, lineHeight: 18, marginBottom: 22 },

  kart:       { backgroundColor: C.card, borderRadius: 14, borderWidth: 1, borderColor: C.bdr, marginBottom: 12, overflow: 'hidden' },
  kartUst:    { flexDirection: 'row', alignItems: 'center', padding: 14 },
  kartBaslik: { color: C.text, fontSize: 13, fontWeight: '700' },
  kartSurum:  { color: C.dim, fontSize: 12, marginTop: 3 },
  ok:         { color: C.dim, fontSize: 24 },

  kutuSatir:  { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingBottom: 14 },
  kutu:       { width: 22, height: 22, borderRadius: 6, borderWidth: 2, borderColor: C.dim, justifyContent: 'center', alignItems: 'center' },
  kutuDolu:   { backgroundColor: C.ok, borderColor: C.ok },
  kutuYazi:   { color: C.text2, fontSize: 12, fontWeight: '600' },

  devamBtn:   { backgroundColor: C.accent, borderRadius: 14, paddingVertical: 16, alignItems: 'center', marginTop: 10 },
  devamText:  { color: renk.metin, fontSize: 14, fontWeight: '800' },
  rizaBaslikKutu:{ marginTop: 26, marginBottom: 10 },
  rizaBaslik:  { color: C.text, fontSize: 15, fontWeight: '800' },
  rizaAlt:     { color: C.text2, fontSize: 13, lineHeight: 19, marginTop: 4 },
  rizaOku:     { color: C.accent, fontSize: 12, fontWeight: '700', marginTop: 8 },
  rizaAciklama:{ color: C.text2, fontSize: 13, lineHeight: 19, marginTop: 3 },
  rizaSonuc:   { color: C.dim, fontSize: 13, lineHeight: 19, marginTop: 5, fontStyle: 'italic' },
  dipnot:     { color: C.dim, fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 16 },

  modalUst:   { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 12, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: C.bdr },
  modalBaslik:{ color: C.text, fontSize: 13, fontWeight: '700', flex: 1, textAlign: 'center' },
  modalGovde: { padding: 18, paddingBottom: 30 },
  metin:      { color: C.text2, fontSize: 12, lineHeight: 20 },
  modalBtn:   { backgroundColor: C.ok, margin: 16, borderRadius: 14, paddingVertical: 15, alignItems: 'center' },
  modalBtnText:{ color: renk.metin, fontSize: 13, fontWeight: '800' },
});
