// Firestore kural testi — YEREL emülatör, canlı veriye dokunmaz. Java 17+ gerekir.
//   npx firebase-tools@13 emulators:exec --only firestore --project demo-ysports "node ysports-mobile/scripts/kuralTesti.mjs"
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, updateDoc, deleteDoc, writeBatch, serverTimestamp, setLogLevel } from 'firebase/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const [ev, kapi] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const dbler = {};
const kim = (uid) => {
  if (!dbler[uid]) {
    dbler[uid] = getFirestore(initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, uid));
    connectFirestoreEmulator(dbler[uid], ev, +kapi, { mockUserToken: uid === 'sahip' ? 'owner' : { sub: uid, user_id: uid } });
  }
  return dbler[uid];
};
const kur = (yol, v) => setDoc(doc(kim('sahip'), yol), v);
await kur('users/s1', { role: 'sporcu' });
await kur('sporcular/s1', { kulup: 'A Kulübü', sehir: 'Samsun', visibility: 'restricted' });
await kur('sporcular/s2', { visibility: 'restricted' });   // kulübü ve ili boş
await kur('kulupler/kA', { kulupAdi: 'A Kulübü', onayli: true });
await kur('kulupler/kB', { kulupAdi: 'B Kulübü', onayli: true });
await kur('kulupler/kX', { kulupAdi: 'A Kulübü', onayli: false });
await kur('kulupler/kBos', { onayli: true });
await kur('ilTemsilcileri/tS', { il: 'Samsun', onayli: true });
await kur('ilTemsilcileri/tI', { il: 'İzmir', onayli: true });
await kur('ilTemsilcileri/tBos', { onayli: true });

const mac = { sporAdi: 'Futbol', sure: 60, cekim: 'canli', olaylar: [{ k: 'sut', t: 1, s: 1 }], kaynak: 'mac_analizi' };
const onay = (uid, tur) => ({ onaylayan: uid, onayTur: tur, onayTarihi: serverTimestamp() });
const P = (uid, id, s = 's1') => doc(kim(uid), `sporcular/${s}/performans/${id}`);
let kaldi = 0, n = 0;
async function dene(ad, izin, is) {
  let g; try { await is(); g = true; } catch (e) { g = e.code === 'permission-denied' ? false : e.message; }
  n++; if (g !== izin) { kaldi++; console.log(`KALDI ${ad}: beklenen ${izin}, gelen ${g}`); }
}
const yeni = (uid, id, ek, s) => () => setDoc(P(uid, id, s), { ...mac, createdAt: serverTimestamp(), ...ek });

await dene('sporcu kendi sayımını yazar', true, yeni('s1', 'm1'));
await dene('sporcu ölçüm formu yazar', true, () => setDoc(P('s1', 'f1'), { olcumler: { gol: 1 } }));
await dene('sporcu onaysız kaydını düzeltir', true, () => updateDoc(P('s1', 'm1'), { sure: 61 }));
await dene('sporcu onaylı kayıt uyduramaz', false, yeni('s1', 'm2', onay('s1', 'kulup')));
await dene('sporcu kulüp adına onay uyduramaz', false, yeni('s1', 'm2', onay('kA', 'kulup')));
await dene('sporcu sonradan onay ekleyemez', false, () => updateDoc(P('s1', 'm1'), onay('s1', 'kulup')));
await dene('başka kulüp onaylayamaz', false, () => updateDoc(P('kB', 'm1'), onay('kB', 'kulup')));
await dene('onaysız kulüp onaylayamaz', false, () => updateDoc(P('kX', 'm1'), onay('kX', 'kulup')));
await dene('başka ilin temsilcisi onaylayamaz', false, () => updateDoc(P('tI', 'm1'), onay('tI', 'temsilci')));
await dene('kulüp temsilci gibi onaylayamaz', false, () => updateDoc(P('kA', 'm1'), onay('kA', 'temsilci')));
await dene('kulüp onaylarken sayıyı değiştiremez', false, () => updateDoc(P('kA', 'm1'), { ...onay('kA', 'kulup'), olaylar: [] }));
await dene('kulüp ölçüm formunu onaylayamaz', false, () => updateDoc(P('kA', 'f1'), onay('kA', 'kulup')));
await dene('kendi kulübü onaylar', true, () => updateDoc(P('kA', 'm1'), onay('kA', 'kulup')));
await dene('sporcu onaylı kaydı değiştiremez', false, () => updateDoc(P('s1', 'm1'), { sure: 9 }));
await dene('sporcu onaylı kaydın üstüne yazamaz', false, yeni('s1', 'm1'));
await dene('ikinci onay ilkini ezemez', false, () => updateDoc(P('tS', 'm1'), onay('tS', 'temsilci')));
await dene('kulüp sporcusu için sayar', true, yeni('kA', 'k1', onay('kA', 'kulup')));
await dene('temsilci ilindeki sporcu için sayar', true, yeni('tS', 't1', onay('tS', 'temsilci')));
await dene('kulüp onaysız kayıt açamaz', false, yeni('kA', 'k2'));
await dene('kulüp ek alan yazamaz', false, yeni('kA', 'k2', { ...onay('kA', 'kulup'), olcumler: { gol: 9 } }));
await dene('kulüp geçmiş tarihli kayıt açamaz', false, yeni('kA', 'k2', { ...onay('kA', 'kulup'), createdAt: new Date(0) }));
await dene('başka kulüp sayamaz', false, yeni('kB', 'k2', onay('kB', 'kulup')));
await dene('adsız kulüp, kulüpsüz sporcu eşleşmez', false, yeni('kBos', 'k2', onay('kBos', 'kulup'), 's2'));
await dene('ilsiz temsilci, ilsiz sporcu eşleşmez', false, yeni('tBos', 'k2', onay('tBos', 'temsilci'), 's2'));
await dene('kulüp kayıt silemez', false, () => deleteDoc(P('kA', 'k1')));
await dene('yabancı okuyamaz', false, () => getDoc(P('z', 'm1')));
await dene('kulüp okur', true, () => getDoc(P('kA', 'm1')));
await dene('sporcu onaylı kaydı silebilir (hesap silme)', true, () => deleteDoc(P('s1', 'm1')));
await dene('sporcu diğer alt koleksiyona yazar', true, () => setDoc(doc(kim('s1'), 'sporcular/s1/izinler/a'), { x: 1 }));
// Takım kaydı: kurum, kendi sporcusunun saha testini elle girer.
const saha = (uid, id, tur, ek = {}, s = 's1') => () => setDoc(P(uid, id, s), { test: 'cmj', deger: 41, ek: [], yontem: 'elle', kaynak: 'saha_testi', createdAt: serverTimestamp(), ...(tur ? onay(uid, tur) : {}), ...ek });
await dene('kulüp kendi sporcusuna saha testi yazar', true, saha('kA', 'st1', 'kulup'));
await dene('taraflı test yazar', true, saha('kA', 'st2', 'kulup', { taraf: 'sol' }));
await dene('temsilci kendi ilindekine yazar', true, saha('tS', 'st3', 'temsilci'));
await dene('başka kulüp yazamaz', false, saha('kB', 'st4', 'kulup'));
await dene('onaysız kulüp yazamaz', false, saha('kX', 'st5', 'kulup'));
await dene('adı boş kulüp, kulüpsüz sporcuya yazamaz', false, saha('kBos', 'st6', 'kulup', {}, 's2'));
await dene('başka ilin temsilcisi yazamaz', false, saha('tI', 'st7', 'temsilci'));
await dene('kulüp onaysız biçimde yazamaz', false, saha('kA', 'st8', null));
await dene('kulüp başkası adına onaylayamaz', false, saha('kA', 'st9', 'kulup', { onaylayan: 'kB' }));
await dene('kulüp video ölçümü diye yazamaz', false, saha('kA', 'st10', 'kulup', { yontem: 'video' }));
await dene('fazladan alan yazamaz', false, saha('kA', 'st11', 'kulup', { not: 'x' }));
await dene('sayı yerine yazı yazamaz', false, saha('kA', 'st12', 'kulup', { deger: '41' }));
await dene('geçmiş tarih yazamaz', false, saha('kA', 'st13', 'kulup', { createdAt: new Date(2020, 1, 1) }));
await dene('kulüp yazdığı testi sonradan değiştiremez', false, () => updateDoc(P('kA', 'st1'), { deger: 60 }));
await dene('sporcu kulübün yazdığını değiştiremez', false, () => updateDoc(P('s1', 'st1'), { deger: 60 }));
await dene('sporcu kendini kulüp onaylı gösteremez', false, saha('s1', 'st14', 'kulup'));
await dene('sporcu kendi saha testini yazar', true, saha('s1', 'st15', null));
await dene('sporcu kulübün yazdığını silebilir', true, () => deleteDoc(P('s1', 'st2')));
await dene('sporcu performans altına gizli yol açamaz', false, () => setDoc(doc(kim('s1'), 'sporcular/s1/performans/k1/x/y'), { x: 1 }));

// ── Sponsorluk: teklif → yanıt → yatırım onayı → duyuru ──
await kur('admins/ad', { x: 1 });
await kur('users/y1', { role: 'sporcu', isMinor: false });
await kur('users/c1', { role: 'sporcu', isMinor: true });
const T = (uid, id) => doc(kim(uid), `sponsorTeklifleri/${id}`);
const tek = (a) => ({ athleteId: a, sponsorAdi: 'ABC', miktar: '5000' });
const duyur = (uid, id, s, ek = {}, onayla = true) => () => {
  const b = writeBatch(kim(uid));
  if (onayla) b.update(T(uid, id), { yatirimGeldi: true, yatirimTarihi: serverTimestamp() });
  b.set(doc(kim(uid), `bildirimler/sponsorluk_${id}`), { tur: 'sponsorluk', sporcuUid: s, sporcuAdi: 'Ali', sponsorAdi: 'ABC', teklifId: id, createdAt: serverTimestamp(), ...ek });
  return b.commit();
};
const yanit = (uid, id, durum, duyuruIzni) => () => updateDoc(T(uid, id), { durum, duyuruIzni, yanitTarihi: serverTimestamp() });
for (const [id, a] of [['t1', 'y1'], ['t2', 'y1'], ['t3', 'c1']]) await dene(`kulüp teklif yazar ${id}`, true, () => setDoc(T('kA', id), tek(a)));
await dene('kulüp kabul edilmiş teklif uyduramaz', false, () => setDoc(T('kA', 't9'), { ...tek('y1'), durum: 'kabul' }));
await dene('kulüp sporcu yerine kabul edemez', false, yanit('kA', 't1', 'kabul', true));
await dene('başka sporcu yanıtlayamaz', false, yanit('s1', 't1', 'kabul', true));
await dene('18 yaş altı kabul edemez', false, yanit('c1', 't3', 'kabul', true));
await dene('kabulden önce duyurulamaz', false, duyur('ad', 't1', 'y1'));
await dene('sporcu kabul eder, duyuruya izin verir', true, yanit('y1', 't1', 'kabul', true));
await dene('sporcu kabul eder, duyuru istemez', true, yanit('y1', 't2', 'kabul', false));
await dene('sporcu yanıtını sonradan çeviremez', false, yanit('y1', 't1', 'red', false));
await dene('kulüp kabul edilmiş teklifi değiştiremez', false, () => updateDoc(T('kA', 't1'), { sponsorAdi: 'X' }));
await dene('sporcu parayı gelmiş gösteremez', false, () => updateDoc(T('y1', 't1'), { yatirimGeldi: true }));
await dene('sporcu sponsorluk duyurusu uyduramaz', false, duyur('y1', 't1', 'y1', {}, false));
await dene('kulüp sponsorluk duyuramaz', false, duyur('kA', 't1', 'y1', {}, false));
await dene('yatırım onaysız duyurulamaz', false, duyur('ad', 't1', 'y1', {}, false));
await dene('duyuruya tutar yazılamaz', false, duyur('ad', 't1', 'y1', { miktar: '5000' }));
await dene('izin yoksa duyurulamaz', false, duyur('ad', 't2', 'y1'));
await dene('yönetici onaylar ve duyurur', true, duyur('ad', 't1', 'y1'));
await dene('yönetici duyurusuz onaylar', true, () => updateDoc(T('ad', 't2'), { yatirimGeldi: true, yatirimTarihi: serverTimestamp() }));
await dene('herkes duyuruyu okur', true, () => getDoc(doc(kim('z'), 'bildirimler/sponsorluk_t1')));
await dene('yabancı teklifi (tutarı) okuyamaz', false, () => getDoc(T('z', 't1')));
await dene('yabancı duyuruyu silemez', false, () => deleteDoc(doc(kim('z'), 'bildirimler/sponsorluk_t1')));
await dene('sporcu duyuru iznini geri alır', true, () => updateDoc(T('y1', 't1'), { duyuruIzni: false }));
await dene('sporcu duyurusunu kaldırır', true, () => deleteDoc(doc(kim('y1'), 'bildirimler/sponsorluk_t1')));
// ── Çocuk güvenliği: yaş, onay ve görünürlük alanları ──
const D = (uid, yol) => doc(kim(uid), yol), m = { merge: true };
const hesap = (uid, kucuk, ek = {}) => ({ uid, role: 'sporcu', birthDate: kucuk ? '2012-01-01' : '2000-01-01', isMinor: kucuk, consentStatus: kucuk ? 'pending' : 'not_required', visibility: kucuk ? 'restricted' : 'public', consentToken: kucuk ? 'ABCD2345' : null, ...ek });
const kart = (uid, kucuk, ek = {}) => ({ uid, isMinor: kucuk, visibility: kucuk ? 'restricted' : 'public', ...ek });
const jeton = (uid) => ({ uid, status: 'pending', expiresAt: new Date(Date.now() + 36e5) });
const kabul = (id) => ({ status: 'approved', approvedAt: serverTimestamp(), consentProof: { jetonKimligi: id, metinSurumleri: {}, onayZamani: serverTimestamp() } });
await dene('yetişkin kaydolur', true, () => setDoc(D('n1', 'users/n1'), hesap('n1', false), m));
await dene('yetişkin açık kart açar', true, () => setDoc(D('n1', 'sporcular/n1'), kart('n1', false), m));
await dene('çocuk kaydolur (gizli)', true, () => setDoc(D('n2', 'users/n2'), hesap('n2', true), m));
await dene('çocuk gizli kart açar', true, () => setDoc(D('n2', 'sporcular/n2'), kart('n2', true), m));
await dene('kayıt ekranı kartı tamamlar', true, () => setDoc(D('n2', 'sporcular/n2'), { ad: 'A', birthDate: '2012-01-01' }, m));
await dene('çocuk açık hesapla kaydolamaz', false, () => setDoc(D('n3', 'users/n3'), hesap('n3', true, { visibility: 'public' })));
await dene('çocuk onaylı kaydolamaz', false, () => setDoc(D('n3', 'users/n3'), hesap('n3', true, { consentStatus: 'approved' })));
await dene('çocuk kartını açamaz', false, () => setDoc(D('n2', 'sporcular/n2'), { visibility: 'public' }, m));
await dene('çocuk kartta yetişkin görünemez', false, () => setDoc(D('n2', 'sporcular/n2'), { isMinor: false }, m));
await dene('çocuk kartta onaylı görünemez', false, () => setDoc(D('n2', 'sporcular/n2'), { consentStatus: 'approved' }, m));
await dene('çocuk hesabını açamaz', false, () => setDoc(D('n2', 'users/n2'), { visibility: 'public' }, m));
await dene('çocuk yaşını değiştiremez', false, () => setDoc(D('n2', 'users/n2'), { isMinor: false, birthDate: '2000-01-01' }, m));
await dene('çocuk velisiz onaylayamaz', false, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'approved' }, m));
await dene('çocuk profilini düzenler', true, () => setDoc(D('n2', 'users/n2'), { ad: 'Ali', sehir: 'Samsun' }, m));
await dene('başkası adına onay anahtarı açılamaz', false, () => setDoc(D('z', 'parentalConsents/ZZZZ2345'), jeton('n2')));
await dene('çocuk onay anahtarı açar', true, () => setDoc(D('n2', 'parentalConsents/ABCD2345'), jeton('n2')));
await dene('çocuk kendi anahtarını onaylayamaz', false, () => setDoc(D('n2', 'parentalConsents/ABCD2345'), kabul('ABCD2345'), m));
await dene('veli onaylar', true, () => setDoc(D('veli', 'parentalConsents/ABCD2345'), kabul('ABCD2345'), m));
await dene('veli onayı hesaba işlenir', true, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'approved' }, m));
await dene('onaylı çocuk yine herkese açılamaz', false, () => setDoc(D('n2', 'sporcular/n2'), { visibility: 'public' }, m));
await dene('veli cayar', true, () => setDoc(D('veli', 'parentalConsents/ABCD2345'), { status: 'revoked' }, m));
await dene('cayma hesaba işlenir', true, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'revoked', visibility: 'restricted' }, m));
await dene('caymadan sonra tekrar onaylı yazamaz', false, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'approved' }, m));
await dene('Google ile giriş yaşsız kayıt açar', true, () => setDoc(D('g1', 'users/g1'), { uid: 'g1', role: 'sporcu' }, m));
await dene('yaşı bilinmeyen kart açık olamaz', false, () => setDoc(D('g1', 'sporcular/g1'), { visibility: 'public' }, m));
await dene('Google profili sonra tamamlanır', true, () => setDoc(D('g1', 'users/g1'), hesap('g1', false), m));
const V = (uid, id) => D(uid, `sporcular/${uid}/videolar/${id}`), vid = (g, ek = {}) => ({ title: 'x', url: 'u', visibility: g, reviewStatus: 'pending', ...ek });
await dene('yetişkin açık video yükler', true, () => setDoc(V('n1', 'v1'), vid('public')));
await dene('çocuk gizli video yükler', true, () => setDoc(V('n2', 'v1'), vid('restricted')));
await dene('çocuk açık video yükleyemez', false, () => setDoc(V('n2', 'v2'), vid('public')));
await dene('çocuk videosunu sonradan açamaz', false, () => updateDoc(V('n2', 'v1'), { visibility: 'public' }));
await dene('sporcu videosunu onaylı yükleyemez', false, () => setDoc(V('n1', 'v2'), vid('public', { reviewStatus: 'approved' })));
await dene('sporcu videosunu kendisi onaylayamaz', false, () => updateDoc(V('n1', 'v1'), { reviewStatus: 'approved' }));
await dene('yönetici videoyu onaylar', true, () => updateDoc(doc(kim('ad'), 'sporcular/n1/videolar/v1'), { reviewStatus: 'approved' }));
await kur('sporcular/n1/ozel/sosyalBaglanti', { x: 1 });
await dene('kulüp sosyal hesap anahtarını okuyamaz', false, () => getDoc(D('kA', 'sporcular/n1/ozel/sosyalBaglanti')));
await dene('kulüp diğer alt kayıtları okur', true, () => getDoc(D('kA', 'sporcular/s1/izinler/a')));
const vb = (uid, ek = {}) => ({ tur: 'yeni_video', sporcuUid: uid, sporcuAdi: 'Ali', videoId: 'v1', videoBaslik: 'x', createdAt: serverTimestamp(), ...ek });
await dene('sporcu yeni video bildirimi yazar', true, () => setDoc(D('n1', 'bildirimler/v1'), vb('n1')));
await dene('çocuk video bildirimi yazamaz', false, () => setDoc(D('n2', 'bildirimler/v2'), vb('n2')));
await dene('olmayan video bildirilemez', false, () => setDoc(D('n1', 'bildirimler/v3'), vb('n1', { videoId: 'yok' })));
await dene('bildirime fazladan alan yazılamaz', false, () => setDoc(D('n1', 'bildirimler/v4'), vb('n1', { link: 'http://x' })));
const es = (s, a) => ({ scoutId: s, athleteId: a, status: 'pending' });
await dene('gözlemci açık sporcuyu listeler', true, () => setDoc(D('z', 'matches/e1'), es('z', 'n1')));
await dene('gözlemci gizli çocuğu listeleyemez', false, () => setDoc(D('z', 'matches/e2'), es('z', 'n2')));
await dene('eşleşme başkasına taşınamaz', false, () => updateDoc(D('z', 'matches/e1'), { athleteId: 'n2' }));
await dene('sporcu eşleşmeyi kabul eder', true, () => updateDoc(D('n1', 'matches/e1'), { status: 'accepted' }));
await kur('sporcular/y1', { visibility: 'restricted' });
await dene('yönetici kapalı profili okuyamaz', false, () => getDoc(doc(kim('ad'), 'sporcular/y1')));
console.log(`${n - kaldi}/${n} geçti`);
process.exit(kaldi ? 1 : 0);
