import { renk } from '../../theme';
import { sporcuYasi } from '../../services/yasKurallari';
import React, { useState, useEffect, useRef, useCallback, useLayoutEffect } from 'react';
import { auth } from '../../services/FirebaseConfig';
import {
  View, Text, StyleSheet, Dimensions, Animated,
  PanResponder, TouchableOpacity, ActivityIndicator,
  Modal, Alert, StatusBar, ScrollView, Image,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons as I } from '@expo/vector-icons';
import { sporIkonu } from '../../theme/sporIkonu';
import {
  getFirestore, collection, getDocs, query, orderBy, limit,
  addDoc, doc, where, serverTimestamp,
} from 'firebase/firestore';
import { getApp } from 'firebase/app';
import { hukukBak } from '../../services/HukukServisi';
import SikayetSheet from '../../components/SikayetSheet';
import { engellenenleriOku, engellileriEle } from '../../services/ModerasyonService';

const { width: W, height: H } = Dimensions.get('window');
const SWIPE_THRESHOLD = W * 0.28;

// ─── Design tokens ────────────────────────────────────────────────────────────
const C = {
  bg:      renk.zemin,
  card:    renk.yuzey,
  border:  renk.mor,
  primary: renk.vurgu,
  purple:  renk.mor,
  gold:    renk.uyari,
  green:   renk.basari,
  red:     renk.hata,
  cyan:    renk.camgobegi,
  sec:     renk.metinSolgun,
  white:   renk.metin,
  dim:     renk.yuzey2,
  text2:   renk.metinIkinci,
};

// ponytail: accent per sporcu initial — deterministic, no storage needed
const ACCENTS = [C.primary, C.purple, C.gold, C.green, C.red, C.cyan, C.sec];
const accent  = (name) => ACCENTS[(name?.charCodeAt(0) || 0) % ACCENTS.length];

const SPORTS = [
  'Tümü','Futbol','Basketbol','Voleybol','Karate','Boks',
  'Yüzme','Atletizm','Tenis','Güreş','Jimnastik',
];


const CAT = { Karate:'Dövüş', Boks:'Dövüş', Güreş:'Dövüş',
              Futbol:'Takım',  Basketbol:'Takım', Voleybol:'Takım' };
const catOf = (s) => CAT[s] || 'Bireysel';

// Ölçümü olmayan sporcu 0 puanlı DEĞİLDİR; kırmızı da gösterilmez.
const sgdColor = (n) => n === null ? C.sec : n >= 71 ? C.green : n >= 41 ? C.gold : C.red;

const kaydir = (deger, toValue, duration) => Animated.timing(deger, { toValue, duration, useNativeDriver: true });
const adOf = (a) => a.fullName || a.displayName || [a.ad, a.soyad].filter(Boolean).join(' ') || 'İsimsiz';

// ─── Athlete Card (pure display) ──────────────────────────────────────────────
function AthleteCard({ athlete, style }) {
  const name  = adOf(athlete);
  const sport = athlete.sporDali || 'Spor';
  const sgd   = typeof athlete.sgdScore === 'number' ? athlete.sgdScore : null;
  return (
    <Animated.View style={[s.card, style]}>
      {athlete.fotoUrl
        ? <Image source={{ uri: athlete.fotoUrl }} style={s.foto} />
        : <View style={[s.foto, s.fotoBos]}><Text style={s.harf}>{name[0].toUpperCase()}</Text></View>}
      <View style={s.bilgi}>
        <Text style={s.athleteName} numberOfLines={1}>{name}{sporcuYasi(athlete) ? `, ${sporcuYasi(athlete)}` : ''}</Text>
        <Text style={s.infoText} numberOfLines={1}>
          <I name={sporIkonu(sport)} size={14} color={C.text2} /> {[sport, athlete.sehir].filter(Boolean).join(' · ')}
        </Text>
        {!!athlete.kulup && <Text style={s.infoText} numberOfLines={1}>{athlete.kulup}</Text>}
        <Text style={s.sgdYazi}>{sgd === null ? 'Doğrulanmış ölçüm yok' : `SGD ${String(sgd).replace('.', ',')}`}</Text>
      </View>
    </Animated.View>
  );
}

// ─── Athlete Detail Modal ─────────────────────────────────────────────────────
function AthleteModal({ athlete, visible, onClose, onScout, onBildir, uid }) {
  if (!athlete) return null;
  const name  = adOf(athlete);
  const sport = athlete.sporDali || '—';
  const city  = athlete.sehir    || '—';
  const age   = sporcuYasi(athlete) || '—';
  const club  = athlete.kulup    || '—';
  const sgd   = typeof athlete.sgdScore === 'number' ? athlete.sgdScore : null;
  const ac    = accent(name);
  const sCol  = sgdColor(sgd);
  const initial = name[0]?.toUpperCase() || '?';

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={m.overlay}>
        <View style={m.sheet}>
          {/* Handle */}
          <View style={m.handle} />

          {/* Avatar + Name */}
          <View style={[m.avatarOuter, { borderColor: ac, shadowColor: ac }]}>
            <View style={[m.avatarInner, { backgroundColor: ac + '33' }]}>
              <Text style={[m.avatarLetter, { color: ac }]}>{initial}</Text>
            </View>
          </View>
          <Text style={m.name}>{name}</Text>
          <View style={[m.sportChip, { backgroundColor: ac + '22', borderColor: ac }]}>
            <Text style={[m.sportChipText, { color: ac }]}><I name={sporIkonu(sport)} size={14} color={ac} /> {sport}</Text>
          </View>

          {/* SGD Score */}
          <View style={[m.sgdBox, { borderColor: sCol + '55' }]}>
            <Text style={[m.sgdNum, { color: sCol }]}>{sgd === null ? '—' : sgd}</Text>
            <Text style={m.sgdLabel}>{sgd === null ? 'Henüz ölçüm yok' : 'SGD Skoru'}</Text>
          </View>

          {/* Detail rows */}
          {[
            ['Şehir', city],
            ['Yaş', String(age)],
            ['Kulüp', club],
            ['Spor', sport],
            ['Kategori', catOf(sport)],
          ].map(([label, val]) => (
            <View key={label} style={m.row}>
              <Text style={m.rowLabel}>{label}</Text>
              <Text style={m.rowVal}>{val}</Text>
            </View>
          ))}

          {/* Actions */}
          <TouchableOpacity style={[m.btn, { backgroundColor: C.green }]} onPress={onScout}>
            <Text style={m.btnText}>Listeme Ekle</Text>
          </TouchableOpacity>
          {/* Şikâyet/engelle — Google Play kullanıcı türetimli içerik
              politikası bunu profilin GÖRÜNDÜĞÜ yerde istiyor. */}
          <TouchableOpacity style={[m.btn, m.btnCerceve]} onPress={onBildir}>
            <Text style={[m.btnText, { color: C.red }]}>Bildir / Engelle</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[m.btn, { backgroundColor: C.dim, marginTop: 8 }]} onPress={onClose}>
            <Text style={[m.btnText, { color: C.text2 }]}>Kapat</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Filter Modal ─────────────────────────────────────────────────────────────
function FilterModal({ visible, selected, onSelect, onClose }) {
  const [local, setLocal] = useState(selected);
  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={m.overlay}>
        <View style={[m.sheet, { paddingBottom: 32 }]}>
          <View style={m.handle} />
          <Text style={m.filterTitle}>Filtrele</Text>
          <ScrollView showsVerticalScrollIndicator={false}>
            {SPORTS.map(sp => (
              <TouchableOpacity
                key={sp}
                style={[m.filterRow, local === sp && { backgroundColor: C.dim }]}
                onPress={() => setLocal(sp)}
              >
                <Text style={[m.filterText, local === sp && { color: C.white }]}>
                  <I name={sp === 'Tümü' ? 'earth' : sporIkonu(sp)} size={16} color={C.text2} /> {sp}
                </Text>
                {local === sp && <I name="check" size={18} color={C.white} />}
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            style={[m.btn, { backgroundColor: C.primary, marginTop: 16 }]}
            onPress={() => { onSelect(local); onClose(); }}
          >
            <Text style={m.btnText}>Uygula</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

// ─── Done State ───────────────────────────────────────────────────────────────
function DoneScreen({ matchCount, passCount, onReset, onViewList }) {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true, tension: 60, friction: 7 }).start();
  }, []);
  return (
    <View style={s.doneWrap}>
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <I name="trophy" size={72} color={C.gold} style={s.doneTrophy} />
      </Animated.View>
      <Text style={s.doneTitle}>Hepsine baktın</Text>
      <Text style={s.doneSub}>Yeni sporcular eklendikçe burada görünür.</Text>
      <View style={s.doneStats}>
        <View style={s.doneStatBox}>
          <Text style={[s.doneStatNum, { color: C.green }]}>{matchCount}</Text>
          <Text style={s.doneStatLabel}>Eklenen</Text>
        </View>
        <View style={s.doneStatDivider} />
        <View style={s.doneStatBox}>
          <Text style={[s.doneStatNum, { color: C.red }]}>{passCount}</Text>
          <Text style={s.doneStatLabel}>Geçilen</Text>
        </View>
      </View>
      <TouchableOpacity style={[s.doneBtn, { backgroundColor: C.green }]} onPress={onViewList}>
        <Text style={s.doneBtnText}>Listemi Gör</Text>
      </TouchableOpacity>
      {onReset && <TouchableOpacity style={[s.doneBtn, { backgroundColor: C.dim, marginTop: 10 }]} onPress={onReset}>
        <Text style={[s.doneBtnText, { color: C.text2 }]}>Yeniden Başla</Text>
      </TouchableOpacity>}
    </View>
  );
}

// ─── Main Screen ──────────────────────────────────────────────────────────────
export default function ScoutFeedScreen({ navigation }) {
  const [loading,    setLoading]    = useState(true);
  const [athletes,   setAthletes]   = useState([]);
  const [filtered,   setFiltered]   = useState([]);
  const [idx,        setIdx]        = useState(0);
  const [matchCount, setMatchCount] = useState(0);
  const [passCount,  setPassCount]  = useState(0);
  const [uid,        setUid]        = useState(null);
  const [modalAth,   setModalAth]   = useState(null);
  const [showFilter, setShowFilter] = useState(false);
  const [filterSp,   setFilterSp]   = useState('Tümü');
  const [swiping,    setSwiping]    = useState(false);
  // Engellenen sporcular akışa GİRMEZ (Play UGC politikası). Süzme cihazda:
  // Firestore sorgusu "şu uid'ler HARİÇ" diyemez.
  const [sikayetHedef, setSikayetHedef] = useState(null);
  const ekli = useRef(new Set());

  // Swipe animation values — refs to avoid re-renders
  const pan        = useRef(new Animated.Value(0)).current;
  const tilt       = useRef(new Animated.Value(0)).current;
  const cardOpacity = useRef(new Animated.Value(1)).current;
  const nextScale  = useRef(new Animated.Value(0.92)).current;
  const nextOp     = useRef(new Animated.Value(0.4)).current;
  const thirdScale = useRef(new Animated.Value(0.86)).current;
  const thirdOp   = useRef(new Animated.Value(0.2)).current;

  // ─ Load athletes ─
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await auth.authStateReady();
        const u = auth.currentUser;
        if (u) setUid(u.uid);

        const db = getFirestore(getApp());
        // GÖRÜNÜRLÜK FİLTRESİ (3 Ağu 2026) — önceden YOKTU.
        // 18 yaş altı sporcuların profilleri, veli onayı olmasa bile bu kaydırma
        // akışında yetişkin scoutlara gösteriliyordu. Sözleşme Madde 8.1 ve veli
        // muvafakatnamesindeki taahhüt bunun tersini söylüyor.
        //
        // orderBy KALDIRILDI: eşitlik filtresi + farklı alanda sıralama bileşik
        // dizin ister. Tek eşitlik filtresiyle çekip sıralamayı cihazda yapıyoruz.
        const snap = await getDocs(query(
          collection(db, 'sporcular'),
          where('visibility', '==', 'public'),
          limit(100),
        ));
        if (cancelled) return;
        if (u) {
          // Listede olan sporcu ikinci kez eklenmesin.
          const eski = await getDocs(query(collection(db, 'matches'), where('scoutId', '==', u.uid), limit(300))).catch(() => null);
          eski?.docs.forEach((d) => ekli.current.add(d.data().athleteId));
        }
        const engel = await engellenenleriOku();
        if (cancelled) return;
        const list = engellileriEle(
          snap.docs
            .map(d => ({ id: d.id, ...d.data() }))
            // Savunma katmanı: 'visibility' alanı bir şekilde yanlışsa bile
            // reşit olmayan profil akışa GİRMEZ.
            .filter(a => a.isMinor !== true)
            // Profili eksik (isim veya dal yok) sporcu "?" kartı olarak çıkmasın.
            .filter(a => (a.fullName || a.ad) && a.sporDali),
          engel,
          'id',   // sporcu belgesinin kimliği = sahibinin uid'i
        ).sort((a, b) => (b.updatedAt?.seconds || 0) - (a.updatedAt?.seconds || 0));
        setAthletes(list);
        setFiltered(list);
      } catch (e) {
        console.warn('ScoutFeed load:', e.message);
        Alert.alert('Hata', 'Sporcular yüklenemedi.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, []);

  // ─ Apply filter ─
  useEffect(() => {
    const list = filterSp === 'Tümü'
      ? athletes
      : athletes.filter(a => a.sporDali === filterSp);
    setFiltered(list);
    setIdx(0);
    resetAnimValues();
  }, [filterSp, athletes]);

  const resetAnimValues = useCallback(() => {
    pan.setValue(0);
    tilt.setValue(0);
    cardOpacity.setValue(1);
    nextScale.setValue(0.92);
    nextOp.setValue(0.4);
    thirdScale.setValue(0.86);
    thirdOp.setValue(0.2);
  }, []);

  // ─ PanResponder ─
  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dx) > 8,
      onPanResponderGrant: () => setSwiping(true),
      onPanResponderMove: (_, g) => {
        pan.setValue(g.dx);
        // tilt: ±15° max
        tilt.setValue(g.dx / W * 15);
        // next card scales up as we drag
        const prog = Math.min(Math.abs(g.dx) / SWIPE_THRESHOLD, 1);
        nextScale.setValue(0.92 + prog * 0.08);
        nextOp.setValue(0.4 + prog * 0.6);
        thirdScale.setValue(0.86 + prog * 0.06);
        thirdOp.setValue(0.2 + prog * 0.2);
      },
      onPanResponderRelease: (_, g) => {
        setSwiping(false);
        if (g.dx > SWIPE_THRESHOLD) {
          flyOutRef.current('right');
        } else if (g.dx < -SWIPE_THRESHOLD) {
          flyOutRef.current('left');
        } else {
          // snap back
          Animated.parallel([
            Animated.spring(pan,   { toValue: 0, useNativeDriver: true }),
            Animated.spring(tilt,  { toValue: 0, useNativeDriver: true }),
            Animated.spring(nextScale, { toValue: 0.92, useNativeDriver: true }),
            Animated.spring(nextOp,    { toValue: 0.4,  useNativeDriver: true }),
            Animated.spring(thirdScale,{ toValue: 0.86, useNativeDriver: true }),
            Animated.spring(thirdOp,   { toValue: 0.2,  useNativeDriver: true }),
          ]).start();
        }
      },
    })
  ).current;

  const saveMatch = useCallback(async (athlete, superMatch) => {
    if (!uid || !athlete || ekli.current.has(athlete.id)) return;
    ekli.current.add(athlete.id);
    try {
      hukukBak('eslesme', { acik: athlete.visibility === 'public' && athlete.isMinor === false });
      const db = getFirestore(getApp());
      await addDoc(collection(db, 'matches'), {
        scoutId:     uid,
        scoutAd:     auth.currentUser?.displayName || '',
        athleteId:   athlete.id,
        // Firestore `undefined` kabul etmez: ölçümü olmayan sporcu bu yüzden hiç kaydedilmiyordu.
        athleteName: adOf(athlete),
        sport:       athlete.sporDali || '',
        city:        athlete.sehir || '',
        sgdScore:    athlete.sgdScore ?? null,
        superMatch:  !!superMatch,
        status:      'pending',
        matchedAt:   serverTimestamp(),
      });
    } catch (e) {
      ekli.current.delete(athlete.id);
      console.warn('saveMatch:', e.message);
      setMatchCount(c => Math.max(0, c - 1));
      Alert.alert('Kaydedilemedi', e.name === 'HukukEngeli' ? e.message : `${adOf(athlete)} listene eklenemedi. İnternetini kontrol edip tekrar dene.`);
    }
  }, [uid]);

  const ucuyor = useRef(false);
  const flyOut = useCallback((dir) => {
    const cur = filtered[idx];
    if (!cur || ucuyor.current) return;
    ucuyor.current = true;
    Animated.parallel([
      kaydir(pan, dir === 'right' ? W * 1.5 : -W * 1.5, 220),
      kaydir(cardOpacity, 0, 200),
    ]).start(() => {
      ucuyor.current = false;
      if (dir === 'right') { setMatchCount(c => c + 1); saveMatch(cur, false); }
      else setPassCount(c => c + 1);
      setIdx(idx + 1);
    });
  }, [filtered, idx, saveMatch]);
  // panResponder bir kez kurulur ve İLK render'ın flyOut'unu tutuyordu: liste boş, uid yok →
  // sağa kaydırılan sporcu hiç kaydedilmiyordu. Güncel işlev ref üzerinden okunur.
  const flyOutRef = useRef(flyOut);
  flyOutRef.current = flyOut;
  // Yeni kart çizildikten SONRA sıfırla; önce sıfırlanırsa eski kart bir an geri görünür.
  useLayoutEffect(() => { resetAnimValues(); }, [idx, resetAnimValues]);

  const handleMatch      = useCallback(() => flyOut('right'), [flyOut]);
  const handlePass       = useCallback(() => flyOut('left'),  [flyOut]);
  const handleSuperMatch = useCallback(() => {
    const cur = filtered[idx];
    if (!cur) return;
    setMatchCount(c => c + 1);
    saveMatch(cur, true);
    setIdx(prev => prev + 1);
    resetAnimValues();
  }, [filtered, idx, saveMatch, resetAnimValues]);

  /**
   * Engelleme sonrası: kart hemen gitmeli.
   *
   * `athletes` listesini süzmek YANLIŞ olurdu — filtre useEffect'i `filtered`ı
   * baştan kurar ve idx'i 0'a çeker, yani kullanıcı taramaya en baştan başlar.
   * Engellenen kişi zaten EKRANDAKİ kart olduğu için bir sonrakine geçmek
   * yeterli; kalıcı süzme bir sonraki yüklemede engellenenleriOku() ile olur.
   */
  const engellendi = useCallback((hedefUid) => {
    setSikayetHedef(null);
    setIdx(prev => (filtered[prev]?.id === hedefUid ? prev + 1 : prev));
    resetAnimValues();
  }, [filtered, resetAnimValues]);

  const handleReset = useCallback(() => {
    setIdx(0);
    setMatchCount(0);
    setPassCount(0);
    resetAnimValues();
  }, [resetAnimValues]);

  const handleViewList = useCallback(async () => {
    if (!uid) return;
    try {
      const db   = getFirestore(getApp());
      const snap = await getDocs(query(
        collection(db, 'matches'),
        where('scoutId', '==', uid),
        orderBy('matchedAt', 'desc'),
        limit(20),
      ));
      const list = snap.docs.map(d => ({ id: d.id, ...d.data() }));
      Alert.alert(
        `Listem (${list.length})`,
        list.slice(0, 8).map(m =>
          `${m.superMatch ? 'Öncelikli · ' : ''}${m.athleteName || '?'} — ${m.sport || ''}`
        ).join('\n') || 'Henüz sporcu eklemedin',
      );
    } catch (e) {
      console.warn('viewList:', e.message);
      Alert.alert('Yüklenemedi', 'Listen açılamadı. Tekrar dene.');
    }
  }, [uid]);

  // ─ Swipe label opacities ─
  const matchLabelOp = pan.interpolate({ inputRange: [0, SWIPE_THRESHOLD], outputRange: [0, 1], extrapolate: 'clamp' });
  const passLabelOp  = pan.interpolate({ inputRange: [-SWIPE_THRESHOLD, 0], outputRange: [1, 0], extrapolate: 'clamp' });
  const rotate       = tilt.interpolate({ inputRange: [-15, 15], outputRange: ['-15deg', '15deg'] });

  const total   = filtered.length;
  const done    = idx >= total;
  const cur     = filtered[idx];
  const next    = filtered[idx + 1];
  const third   = filtered[idx + 2];
  const progress = total > 0 ? Math.min(idx / total, 1) : 0;

  // ─ Loading ─
  if (loading) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="light-content" backgroundColor={C.bg} />
        <View style={s.center}>
          <ActivityIndicator color={C.primary} size="large" />
          <Text style={s.loadingText}>Sporcular yükleniyor...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg} />

      {/* ── HEADER ── */}
      <View style={s.header}>
        <View>
          <Text style={s.headerTitle}>Yetenek Avı</Text>
          <Text style={s.headerSub}>{filterSp === 'Tümü' ? 'Tüm Spor Dalları' : filterSp}</Text>
        </View>
        <View style={s.headerRight}>
          <View style={s.matchBadge}>
            <Text style={s.matchBadgeText}><I name="heart" size={13} color={C.green} /> {matchCount}</Text>
          </View>
          <TouchableOpacity accessibilityLabel="Süz" style={s.filterBtn} onPress={() => setShowFilter(true)}>
            <I name="tune-variant" size={20} color={C.text2} />
          </TouchableOpacity>
        </View>
      </View>

      {/* ── PROGRESS BAR ── */}
      <View style={s.progressOuter}>
        <View style={[s.progressInner, { width: `${progress * 100}%` }]} />
      </View>
      <Text style={s.progressLabel}>{Math.min(idx + 1, total)} / {total} sporcu</Text>

      {/* ── CARD STACK or DONE ── */}
      {done ? (
        <DoneScreen
          matchCount={matchCount}
          passCount={passCount}
          onReset={total ? handleReset : null}
          onViewList={handleViewList}
        />
      ) : (
        <View style={s.stackArea}>

          {/* 3rd card (bottom) */}
          {third && (
            <Animated.View
              style={[s.card, s.cardBehind2, {
                transform: [{ scale: thirdScale }, { translateY: -24 }],
                opacity: thirdOp,
              }]}
            >
              <AthleteCard athlete={third} />
            </Animated.View>
          )}

          {/* 2nd card */}
          {next && (
            <Animated.View
              style={[s.card, s.cardBehind1, {
                transform: [{ scale: nextScale }, { translateY: -12 }],
                opacity: nextOp,
              }]}
            >
              <AthleteCard athlete={next} />
            </Animated.View>
          )}

          {/* Top card (swipeable) */}
          {cur && (
            <Animated.View
              style={[s.card, {
                transform: [{ translateX: pan }, { rotate }],
                opacity: cardOpacity,
                zIndex: 10,
              }]}
              {...panResponder.panHandlers}
            >
              <AthleteCard athlete={cur} />

              {/* MATCH label */}
              <Animated.View style={[s.matchLabel, { opacity: matchLabelOp }]}>
                <Text style={s.matchLabelText}>EKLE</Text>
              </Animated.View>

              {/* PASS label */}
              <Animated.View style={[s.passLabel, { opacity: passLabelOp }]}>
                <Text style={s.passLabelText}>GEÇ</Text>
              </Animated.View>
            </Animated.View>
          )}
        </View>
      )}

      {/* ── ACTION BUTTONS ── */}
      {!done && (
        <View style={s.actions}>
          {/* PASS */}
          <TouchableOpacity
            style={[s.actionBtn, s.actionLarge, { borderColor: C.red, shadowColor: C.red }]}
            accessibilityLabel="Geç" onPress={handlePass}
          >
            <I name="close" size={30} color={C.white} />
          </TouchableOpacity>

          {/* SUPER MATCH */}
          <TouchableOpacity
            style={[s.actionBtn, s.actionSmall, { borderColor: C.gold, shadowColor: C.gold }]}
            accessibilityLabel="Süper eşleşme" onPress={handleSuperMatch}
          >
            <I name="star" size={24} color={C.gold} />
          </TouchableOpacity>

          {/* INFO */}
          <TouchableOpacity
            style={[s.actionBtn, s.actionSmall, { borderColor: C.primary, shadowColor: C.primary }]}
            accessibilityLabel="Sporcunun bilgileri" onPress={() => setModalAth(cur)}
          >
            <I name="information-variant" size={26} color={C.white} />
          </TouchableOpacity>

          {/* MATCH */}
          <TouchableOpacity
            style={[s.actionBtn, s.actionLarge, { borderColor: C.green, shadowColor: C.green }]}
            accessibilityLabel="Beğen" onPress={handleMatch}
          >
            <I name="heart" size={28} color={C.white} />
          </TouchableOpacity>
        </View>
      )}

      {/* ── MODALS ── */}
      <AthleteModal
        athlete={modalAth}
        visible={!!modalAth}
        onClose={() => setModalAth(null)}
        onScout={() => { setModalAth(null); handleMatch(); }}
        onBildir={() => {
          const a = modalAth;
          // Önce profil penceresini kapat: iki modal üst üste açılırsa
          // Android'de alttaki dokunmaları yutuyor.
          setModalAth(null);
          setSikayetHedef({
            tur: 'sporcu',
            id: a.id,
            sahipUid: a.id,
            baslik: adOf(a),
          });
        }}
        uid={uid}
      />

      <SikayetSheet
        hedef={sikayetHedef}
        onKapat={() => setSikayetHedef(null)}
        onEngellendi={engellendi}
      />

      <FilterModal
        visible={showFilter}
        selected={filterSp}
        onSelect={setFilterSp}
        onClose={() => setShowFilter(false)}
      />
    </SafeAreaView>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const CARD_H = H * 0.56;
const CARD_W = W - 32;

const s = StyleSheet.create({
  safe:      { flex: 1, backgroundColor: C.bg },
  center:    { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { color: C.text2, marginTop: 12, fontSize: 14 },

  // Header
  header:      { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 12, paddingBottom: 8 },
  headerTitle: { color: C.white, fontSize: 20, fontWeight: '900', letterSpacing: 0 },
  headerSub:   { color: C.text2, fontSize: 12, marginTop: 2 },
  headerRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  matchBadge:  { backgroundColor: C.green + '22', borderRadius: 12, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: C.green + '55' },
  matchBadgeText: { color: C.green, fontSize: 13, fontWeight: '700' },
  filterBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: C.dim, alignItems: 'center', justifyContent: 'center' },
  filterBtnText: { fontSize: 16 },

  // Progress
  progressOuter: { height: 3, backgroundColor: C.dim, marginHorizontal: 20, borderRadius: 2 },
  progressInner: { height: 3, backgroundColor: C.white, borderRadius: 2 },
  progressLabel: { color: C.text2, fontSize: 12, textAlign: 'center', marginTop: 4, marginBottom: 8 },

  // Stack area
  stackArea: { flex: 1, alignItems: 'center', justifyContent: 'center' },

  // Card base
  card: {
    position: 'absolute',
    width: CARD_W,
    height: CARD_H,
    backgroundColor: C.card,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: C.dim,
    overflow: 'hidden',
  },
  cardBehind1: { zIndex: 5 },
  cardBehind2: { zIndex: 1 },

  // Kart içeriği
  foto:      { flex: 1, width: '100%', backgroundColor: C.dim },
  fotoBos:   { alignItems: 'center', justifyContent: 'center' },
  harf:      { color: C.text2, fontSize: 96, fontWeight: '800' },
  bilgi:     { padding: 16, gap: 4 },
  athleteName: { color: C.white, fontSize: 22, fontWeight: '800' },
  infoText:  { color: C.text2, fontSize: 14 },
  sgdYazi:   { color: C.white, fontSize: 14, fontWeight: '700', marginTop: 4 },

  // Swipe labels
  matchLabel: {
    position: 'absolute', top: 24, left: 16,
    borderWidth: 2, borderColor: C.green, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4,
    transform: [{ rotate: '-30deg' }],
    backgroundColor: C.green + '22',
  },
  matchLabelText: { color: C.green, fontSize: 22, fontWeight: '900' },
  passLabel: {
    position: 'absolute', top: 24, right: 16,
    borderWidth: 2, borderColor: C.red, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4,
    transform: [{ rotate: '30deg' }],
    backgroundColor: C.red + '22',
  },
  passLabelText: { color: C.red, fontSize: 22, fontWeight: '900' },

  // Action buttons
  actions:     { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', paddingVertical: 16, gap: 16 },
  actionBtn:   {
    alignItems: 'center', justifyContent: 'center', borderRadius: 999,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 10, elevation: 8,
    backgroundColor: C.card,
  },
  actionLarge: { width: 68, height: 68 },
  actionSmall: { width: 52, height: 52 },

  // Done screen
  doneWrap:      { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32 },
  doneTrophy:    { alignSelf: 'center' },
  doneTitle:     { color: C.white, fontSize: 24, fontWeight: '900', marginTop: 16, textAlign: 'center' },
  doneSub:       { color: C.text2, fontSize: 14, marginTop: 6, textAlign: 'center' },
  doneStats:     { flexDirection: 'row', marginTop: 28, backgroundColor: C.card, borderRadius: 16, padding: 20, borderWidth: 1, borderColor: C.dim },
  doneStatBox:   { alignItems: 'center', paddingHorizontal: 24 },
  doneStatNum:   { fontSize: 36, fontWeight: '900' },
  doneStatLabel: { color: C.text2, fontSize: 13, marginTop: 4 },
  doneStatDivider: { width: 1, backgroundColor: C.dim },
  doneBtn:       { width: '100%', paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  doneBtnText:   { color: C.white, fontSize: 16, fontWeight: '800' },
});

// ─── Modal Styles ─────────────────────────────────────────────────────────────
const m = StyleSheet.create({
  overlay:    { flex: 1, backgroundColor: renk.perde, justifyContent: 'flex-end' },
  sheet:      { backgroundColor: renk.yuzey, borderTopLeftRadius: 24, borderTopRightRadius: 24, paddingHorizontal: 24, paddingTop: 12, paddingBottom: 40, maxHeight: H * 0.82 },
  handle:     { width: 40, height: 4, backgroundColor: C.dim, borderRadius: 2, alignSelf: 'center', marginBottom: 20 },

  // Athlete modal
  avatarOuter: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', shadowOffset:{ width:0,height:0 }, shadowOpacity:0.8, shadowRadius:10, elevation:8 },
  avatarInner: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  avatarLetter:{ fontSize: 28, fontWeight: '900' },
  name:       { color: C.white, fontSize: 20, fontWeight: '900', textAlign: 'center', marginTop: 10 },
  sportChip:  { alignSelf: 'center', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 4, borderWidth: 1, marginTop: 6 },
  sportChipText: { fontSize: 13, fontWeight: '700' },
  sgdBox:     { alignItems: 'center', marginVertical: 16, borderWidth: 1, borderRadius: 12, paddingVertical: 10 },
  sgdNum:     { fontSize: 40, fontWeight: '900' },
  sgdLabel:   { color: C.text2, fontSize: 12, marginTop: 2 },
  row:        { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: C.dim },
  rowLabel:   { color: C.text2, fontSize: 13 },
  rowVal:     { color: C.white, fontSize: 13, fontWeight: '600' },
  btn:        { paddingVertical: 14, borderRadius: 12, alignItems: 'center', marginTop: 16 },
  btnCerceve: { marginTop: 8, borderWidth: 1, borderColor: C.red + '55' },
  btnText:    { color: C.white, fontSize: 15, fontWeight: '800' },

  // Filter modal
  filterTitle: { color: C.white, fontSize: 18, fontWeight: '900', marginBottom: 12, textAlign: 'center' },
  filterRow:   { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 12, borderRadius: 8, paddingHorizontal: 8 },
  filterText:  { color: C.text2, fontSize: 15 },
});
