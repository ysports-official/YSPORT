// Firestore kural testi — YEREL emülatör, canlı veriye dokunmaz. Java 17+ gerekir.
//   npx firebase-tools@13 emulators:exec --only firestore --project demo-ysports "node ysports-mobile/scripts/kuralTesti.mjs"
import { initializeApp } from 'firebase/app';
import { getFirestore, connectFirestoreEmulator, doc, setDoc, getDoc, getDocs, collection, query, where, orderBy, limit, updateDoc, deleteDoc, deleteField, writeBatch, serverTimestamp, setLogLevel } from 'firebase/firestore';

if (!process.env.FIRESTORE_EMULATOR_HOST) { console.error('Emülatör yok, durduruldu.'); process.exit(2); }
setLogLevel('silent');
const [ev, kapi] = process.env.FIRESTORE_EMULATOR_HOST.split(':');
const dbler = {};
const kim = (uid) => {
  if (!dbler[uid]) {
    dbler[uid] = getFirestore(initializeApp({ projectId: 'demo-ysports', apiKey: 'x' }, uid));
    connectFirestoreEmulator(dbler[uid], ev, +kapi, { mockUserToken: uid === 'sahip' ? 'owner' : { sub: uid, user_id: uid, email: uid.split('!')[0] + '@x.com', email_verified: !uid.endsWith('!') } });   // 'veli!' = doğrulanmamış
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
await kur('sporcular/y1', { isMinor: false, kulup: 'A Kulübü', visibility: 'restricted' });
await kur('sporcular/c1', { kulup: 'A Kulübü', visibility: 'restricted' });
const tek = (a) => ({ kulupUid: 'kA', athleteId: a, sponsorAdi: 'ABC', miktar: '5000' });
const duyur = (uid, id, s, ek = {}, onayla = true) => () => {
  const b = writeBatch(kim(uid));
  if (onayla) b.update(T(uid, id), { yatirimGeldi: true, yatirimTarihi: serverTimestamp() });
  b.set(doc(kim(uid), `bildirimler/sponsorluk_${id}`), { tur: 'sponsorluk', sporcuUid: s, sporcuAdi: 'Ali', sponsorAdi: 'ABC', teklifId: id, createdAt: serverTimestamp(), ...ek });
  return b.commit();
};
const yanit = (uid, id, durum, duyuruIzni) => () => updateDoc(T(uid, id), { durum, duyuruIzni, yanitTarihi: serverTimestamp() });
for (const [id, a] of [['t1', 'y1'], ['t2', 'y1']]) await dene(`kulüp teklif yazar ${id}`, true, () => setDoc(T('kA', id), tek(a)));
await kur('sponsorTeklifleri/t3', tek('c1'));   // eski kuralla yazılmış teklif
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
const VURL = 'https://firebasestorage.googleapis.com/v0/b/ysports-31e37.firebasestorage.app/o/videos%2Fn1%2F1.mp4?alt=media&token=t';
// ── Çocuk güvenliği: yaş, onay ve görünürlük alanları ──
const D = (uid, yol) => doc(kim(uid), yol), m = { merge: true };
const hesap = (uid, kucuk, ek = {}) => ({ uid, role: 'sporcu', birthDate: kucuk ? '2010-01-01' : '2000-01-01', isMinor: kucuk, consentStatus: kucuk ? 'pending' : 'not_required', visibility: kucuk ? 'restricted' : 'public', consentToken: kucuk ? 'ABCD2345' : null, ...ek });
const kart = (uid, kucuk, ek = {}) => ({ uid, isMinor: kucuk, visibility: kucuk ? 'restricted' : 'public', ...ek });
const jeton = (uid) => ({ uid, status: 'pending', athleteEmail: uid + '@x.com', parentEmail: 'veli@x.com', expiresAt: new Date(Date.now() + 36e5) });
const kabul = (id) => ({ status: 'approved', approvedAt: serverTimestamp(), consentProof: { jetonKimligi: id, metinSurumleri: {}, onayZamani: serverTimestamp() } });
await dene('yetişkin kaydolur', true, () => setDoc(D('n1', 'users/n1'), hesap('n1', false), m));
await dene('yetişkin açık kart açar', true, () => setDoc(D('n1', 'sporcular/n1'), kart('n1', false), m));
await dene('çocuk kaydolur (gizli)', true, () => setDoc(D('n2', 'users/n2'), hesap('n2', true), m));
await dene('çocuk gizli kart açar', true, () => setDoc(D('n2', 'sporcular/n2'), kart('n2', true), m));
await dene('kayıt ekranı kartı tamamlar', true, () => setDoc(D('n2', 'sporcular/n2'), { ad: 'A', birthDate: '2010-01-01' }, m));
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
const PC = 'parentalConsents/ABCD2345';
await dene('çocuk kendini veli yazamaz', false, () => setDoc(D('n2', 'parentalConsents/KEND2345'), { ...jeton('n2'), parentEmail: 'n2@x.com' }));
await dene('çocuk onay alanını önceden dolduramaz', false, () => setDoc(D('n2', 'parentalConsents/ONCE2345'), { ...jeton('n2'), approvedAt: serverTimestamp() }));
await dene('çocuk başka sporcunun adresini yazamaz', false, () => setDoc(D('n2', 'parentalConsents/BASK2345'), { ...jeton('n2'), athleteEmail: 'n1@x.com' }));
await dene('çocuk veli adresini sonradan değiştiremez', false, () => updateDoc(D('n2', PC), { parentEmail: 'z@x.com' }));
await dene('anahtarı bilen yabancı onaylayamaz', false, () => updateDoc(D('z', PC), kabul('ABCD2345')));
await dene('anahtarı bilen yabancı okuyamaz', false, () => getDoc(D('z', PC)));
await dene('doğrulanmamış veli e-postası onaylayamaz', false, () => updateDoc(D('veli!', PC), kabul('ABCD2345')));
await dene('doğrulanmamış veli e-postası okuyamaz', false, () => getDoc(D('veli!', PC)));
await dene('çocuk kendi isteğini izler', true, () => getDoc(D('n2', PC)));
const PL = (uid, e) => () => getDocs(query(collection(kim(uid), 'parentalConsents'), where('parentEmail', '==', e)));
await dene('veli çocuklarını listeler', true, PL('veli', 'veli@x.com'));
await dene('başkasının listesi alınamaz', false, PL('z', 'veli@x.com'));
await dene('süzgeçsiz istek listesi alınamaz', false, () => getDocs(collection(kim('veli'), 'parentalConsents')));
await dene('veli çocuk kimliğini değiştiremez', false, () => updateDoc(D('veli', PC), { ...kabul('ABCD2345'), uid: 'z' }));
await dene('veli onay saatini ileri yazamaz', false, () => updateDoc(D('veli', PC), { ...kabul('ABCD2345'), approvedAt: new Date(Date.now() + 9e8) }));
await dene('veli onaylar', true, () => setDoc(D('veli', 'parentalConsents/ABCD2345'), kabul('ABCD2345'), m));
await dene('veli onayı hesaba işlenir', true, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'approved' }, m));
await dene('onaylı çocuk yine herkese açılamaz', false, () => setDoc(D('n2', 'sporcular/n2'), { visibility: 'public' }, m));
await dene('yabancı onayı geri alamaz', false, () => updateDoc(D('z', PC), { status: 'revoked' }));
await dene('veli cayar', true, () => setDoc(D('veli', 'parentalConsents/ABCD2345'), { status: 'revoked' }, m));
await dene('cayma hesaba işlenir', true, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'revoked', visibility: 'restricted' }, m));
await dene('caymadan sonra tekrar onaylı yazamaz', false, () => setDoc(D('n2', 'users/n2'), { consentStatus: 'approved' }, m));
await dene('Google ile giriş yaşsız kayıt açar', true, () => setDoc(D('g1', 'users/g1'), { uid: 'g1', role: 'sporcu' }, m));
await dene('yaşı bilinmeyen kart açık olamaz', false, () => setDoc(D('g1', 'sporcular/g1'), { visibility: 'public' }, m));
await dene('Google profili sonra tamamlanır', true, () => setDoc(D('g1', 'users/g1'), hesap('g1', false), m));
const V = (uid, id) => D(uid, `sporcular/${uid}/videolar/${id}`), vid = (g, ek = {}) => ({ title: 'x', url: g === 'restricted' ? VURL.replace('n1', 'n2') : VURL, visibility: g, reviewStatus: 'pending', ...ek });
await dene('yetişkin açık video yükler', true, () => setDoc(V('n1', 'v1'), vid('public')));
await dene('onayı geri alınan çocuk video yükleyemez', false, () => setDoc(V('n2', 'v1'), vid('restricted')));
await setDoc(doc(kim('sahip'), 'users/n2'), { consentStatus: 'approved', consentToken: 'VIDE2345' }, m); await kur('parentalConsents/VIDE2345', { uid: 'n2', status: 'approved', permissions: { videoYukleme: true } });
await dene('çocuk gizli video yükler', true, () => setDoc(V('n2', 'v1'), vid('restricted')));
await dene('çocuk açık video yükleyemez', false, () => setDoc(V('n2', 'v2'), vid('public')));
await dene('çocuk videosunu sonradan açamaz', false, () => updateDoc(V('n2', 'v1'), { visibility: 'public' }));
await dene('sporcu videosunu onaylı yükleyemez', false, () => setDoc(V('n1', 'v2'), vid('public', { reviewStatus: 'approved' })));
await dene('sporcu videosunu kendisi onaylayamaz', false, () => updateDoc(V('n1', 'v1'), { reviewStatus: 'approved' }));
await dene('yönetici videoyu onaylar', true, () => updateDoc(doc(kim('ad'), 'sporcular/n1/videolar/v1'), { reviewStatus: 'approved' }));
await kur('sporcular/n1/ozel/sosyalBaglanti', { x: 1 });
await kur('sporcular/s1/ozel/sosyalBaglanti', { x: 1 });
await dene('kendi kulübü de sosyal hesap anahtarını okuyamaz', false, () => getDoc(D('kA', 'sporcular/s1/ozel/sosyalBaglanti')));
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
// ── KAPSAM: onaylı kurum yalnız kendi sporcusunu görür ──
const C1 = 'sporcular/ck1', C2 = 'sporcular/ck2';
await kur(C1, { kulup: 'A Kulübü', sehir: 'Samsun', sporDali: 'Güreş', onayDurumu: 'bekliyor', visibility: 'restricted' });
await kur(C2, { kulup: 'B Kulübü', sehir: 'İzmir', sporDali: 'Yüzme', visibility: 'restricted' });
await kur(C2 + '/performans/p', { x: 1 });
await kur(C2 + '/videolar/v', { visibility: 'restricted' });
await kur('federasyonlar/fG', { sporDali: 'Güreş', onayli: true });
await kur('federasyonlar/fBos', { fedAdi: 'X', onayli: true });
await kur('federasyonlar/fX', { sporDali: 'Güreş', onayli: false });
const L = (uid, ...s) => () => getDocs(query(collection(kim(uid), 'sporcular'), ...s, limit(300)));
await dene('kulüp kendi sporcusunu okur', true, () => getDoc(D('kA', C1)));
await dene('kulüp başka kulübün çocuğunu okuyamaz', false, () => getDoc(D('kA', C2)));
await dene('kulüp başkasının ölçümünü okuyamaz', false, () => getDoc(D('kA', C2 + '/performans/p')));
await dene('kulüp başkasının gizli videosunu okuyamaz', false, () => getDoc(D('kA', C2 + '/videolar/v')));
await dene('kulüp kendi listesini alır', true, L('kA', where('kulup', '==', 'A Kulübü')));
await dene('kulüp başka kulübün listesini alamaz', false, L('kA', where('kulup', '==', 'B Kulübü')));
await dene('kulüp süzgeçsiz liste alamaz', false, L('kA'));
await dene('onaysız kulüp liste alamaz', false, L('kX', where('kulup', '==', 'A Kulübü')));
await dene('adı boş kulüp boş kulüplü listeyi alamaz', false, L('kBos', where('kulup', '==', '')));
await dene('federasyon kendi dalını listeler', true, L('fG', where('sporDali', '==', 'Güreş')));
await dene('federasyon bekleyenleri listeler', true, L('fG', where('sporDali', '==', 'Güreş'), where('onayDurumu', '==', 'bekliyor')));
await dene('federasyon başka dalı listeleyemez', false, L('fG', where('sporDali', '==', 'Yüzme')));
await dene('federasyon süzgeçsiz liste alamaz', false, L('fG'));
await dene('federasyon başka dalın çocuğunu okuyamaz', false, () => getDoc(D('fG', C2)));
await dene('dalsız federasyon liste alamaz', false, L('fBos', where('sporDali', '==', 'Güreş')));
await dene('onaysız federasyon liste alamaz', false, L('fX', where('sporDali', '==', 'Güreş')));
await dene('temsilci ilini (sehir) listeler', true, L('tS', where('sehir', '==', 'Samsun')));
await dene('temsilci ilini (il) listeler', true, L('tS', where('il', '==', 'Samsun')));
await dene('temsilci başka ili listeleyemez', false, L('tS', where('sehir', '==', 'İzmir')));
await dene('herkes açık profilleri listeler', true, () => getDocs(query(collection(kim('z'), 'sporcular'), where('visibility', '==', 'public'), limit(100))));
await dene('kurum açık profilleri listeler', true, () => getDocs(query(collection(kim('kA'), 'sporcular'), where('visibility', '==', 'public'), limit(100))));
await dene('temsilci kendi ilinde puan doğrular', true, () => setDoc(D('tS', C1), { sgdScore: 5, sgdDogrulayan: 'tS', kocPuani: 4, kocTarih: serverTimestamp() }, m));
await dene('temsilci başka ilde puan doğrulayamaz', false, () => setDoc(D('tS', C2), { sgdScore: 5 }, m));
await dene('kulüp sporcunun kulübünü değiştiremez', false, () => setDoc(D('kA', C1), { kulup: 'B Kulübü' }, m));
await dene('kulüp sporcunun adını değiştiremez', false, () => setDoc(D('kA', C1), { fullName: 'X' }, m));
// Kapsam alanı değişirse onay düşer
await dene('kulüp onayını koruyarak ad değiştiremez', false, () => setDoc(D('kA', 'kulupler/kA'), { kulupAdi: 'B Kulübü' }, m));
await dene('kulüp telefonunu değiştirir', true, () => setDoc(D('kA', 'kulupler/kA'), { kulupAdi: 'A Kulübü', telefon: '1' }, m));
await dene('dalsız federasyon onayını koruyarak dal seçemez', false, () => setDoc(D('fBos', 'federasyonlar/fBos'), { sporDali: 'Yüzme' }, m));
await dene('federasyon onayı düşerek dal seçer', true, () => setDoc(D('fBos', 'federasyonlar/fBos'), { sporDali: 'Yüzme', onayli: false }, m));
await dene('onayı düşen kendini onaylayamaz', false, () => setDoc(D('fBos', 'federasyonlar/fBos'), { onayli: true }, m));
await dene('temsilci onayını koruyarak il değiştiremez', false, () => setDoc(D('tS', 'ilTemsilcileri/tS'), { il: 'İzmir' }, m));
await dene('temsilci onayı düşerek il değiştirir', true, () => setDoc(D('tI', 'ilTemsilcileri/tI'), { il: 'Samsun', onayli: false }, m));
await dene('onayı düşen temsilci yeni ili göremez', false, L('tI', where('sehir', '==', 'Samsun')));
// Diğer kayıtlar
await dene('başka kulübün sporcusuna teklif yazılamaz', false, () => setDoc(T('kA', 't20'), tek('ck2')));
await dene('başka kulüp adına teklif yazılamaz', false, () => setDoc(T('kB', 't21'), tek('ck1')));
await dene('başka kulüp teklif tutarını okuyamaz', false, () => getDoc(T('kB', 't1')));
await dene('kulüp kendi teklifini okur', true, () => getDoc(T('kA', 't1')));
await dene('sporcu kendi tekliflerini listeler', true, () => getDocs(query(collection(kim('y1'), 'sponsorTeklifleri'), where('athleteId', '==', 'y1'), limit(100))));
await dene('yönetici kabul edilenleri listeler', true, () => getDocs(query(collection(kim('ad'), 'sponsorTeklifleri'), where('durum', '==', 'kabul'), limit(100))));
const aday = (ek) => ({ ad: 'A', kulup: 'A Kulübü', il: 'Samsun', ekleyenKulup: 'kA', durum: 'bekliyor', createdAt: serverTimestamp(), ...ek });
await dene('kulüp aday ekler', true, () => setDoc(D('kA', 'pendingAthletes/a1'), aday()));
await dene('temsilci kendi ilinin adaylarını listeler', true, () => getDocs(query(collection(kim('tS'), 'pendingAthletes'), where('il', '==', 'Samsun'), limit(20))));
await dene('başka kulüp adayı okuyamaz', false, () => getDoc(D('kB', 'pendingAthletes/a1')));
await dene('temsilci adayı onaylar', true, () => setDoc(D('tS', 'pendingAthletes/a1'), { durum: 'onaylandi', kararVeren: 'tS', kararTarihi: serverTimestamp() }, m));
await dene('kulüp kendi adayını onaylayamaz', false, () => setDoc(D('kA', 'pendingAthletes/a1'), { durum: 'onaylandi', kararVeren: 'kA' }, m));
await dene('federasyon lisans yazar', true, () => setDoc(D('fG', 'lisanslar/l1'), { fedUid: 'fG', sporcuAdi: 'A', lisansNo: '1' }));
await dene('yabancı lisansı okuyamaz', false, () => getDoc(D('z', 'lisanslar/l1')));
await dene('kulüp lisans yazamaz', false, () => setDoc(D('kA', 'lisanslar/l2'), { fedUid: 'kA' }));
await dene('kulüp duyuru yazar', true, () => setDoc(D('kA', 'duyurular/d1'), { kulupUid: 'kA', metin: 'x' }));
await dene('başka kurum duyuruyu değiştiremez', false, () => updateDoc(D('kB', 'duyurular/d1'), { metin: 'y' }));
await dene('başkası adına duyuru yazılamaz', false, () => setDoc(D('kB', 'duyurular/d2'), { kulupUid: 'kA', metin: 'x' }));
await dene('başka kurum duyuruyu silemez', false, () => deleteDoc(D('kB', 'duyurular/d1')));
await dene('kulüp kendi duyurusunu siler', true, () => deleteDoc(D('kA', 'duyurular/d1')));
await kur('sozlesmeler/z1', { clubId: 'kA', athleteId: 'y1' });
await dene('başka kulüp sözleşmeyi okuyamaz', false, () => getDoc(D('kB', 'sozlesmeler/z1')));
await dene('sporcu sözleşmesini listeler', true, () => getDocs(query(collection(kim('y1'), 'sozlesmeler'), where('athleteId', '==', 'y1'), limit(20))));
// ── Saldırı turu: değiştirilmiş istemciyle denenebilecekler ──
await dene('çocuk doğum tarihiyle yetişkin kaydolamaz', false, () => setDoc(D('n5', 'users/n5'), hesap('n5', false, { birthDate: '2010-01-01' })));
await dene('doğum tarihsiz yetişkin kaydolamaz', false, () => setDoc(D('n5', 'users/n5'), { uid: 'n5', role: 'sporcu', isMinor: false }));
await dene('bozuk doğum tarihiyle yetişkin kaydolamaz', false, () => setDoc(D('n5', 'users/n5'), hesap('n5', false, { birthDate: 'x' })));
await dene('29 Şubat doğumlu yetişkin kaydolur', true, () => setDoc(D('n6', 'users/n6'), hesap('n6', false, { birthDate: '2000-02-29' })));
await dene('yaşı kayıtlı eski hesap profilini düzenler', true, () => setDoc(D('n1', 'users/n1'), { sehir: 'Samsun' }, m));
await dene('sporcu kendine lisans yazamaz', false, () => setDoc(D('n1', 'sporcular/n1'), { lisansNo: '123' }, m));
await dene('sporcu kendini onaylı gösteremez', false, () => setDoc(D('n1', 'sporcular/n1'), { onayDurumu: 'onaylandi' }, m));
await dene('video adresi dış siteye gidemez', false, () => setDoc(V('n1', 'k1'), vid('public', { url: 'https://kotu.example/x' })));
await dene('video adresi uygulama açamaz', false, () => setDoc(V('n1', 'k2'), vid('public', { url: 'intent://x' })));
await dene('kendi deposundaki video yüklenir', true, () => setDoc(V('n1', 'k3'), vid('public')));
await dene('yönetici reddedip videoyu kapatır', true, () => updateDoc(doc(kim('ad'), 'sporcular/n1/videolar/k3'), { reviewStatus: 'rejected', visibility: 'restricted' }));
await dene('reddedilen video izleyiciye kapanır', false, () => getDoc(D('z', 'sporcular/n1/videolar/k3')));
await dene('sporcu reddedilen videoyu yeniden açamaz', false, () => updateDoc(V('n1', 'k3'), { visibility: 'public' }));
await dene('yönetici gizli videoyu açamaz', false, () => updateDoc(doc(kim('ad'), 'sporcular/n2/videolar/v1'), { reviewStatus: 'approved', visibility: 'public' }));
await dene('yabancı videoyu silemez', false, () => deleteDoc(D('z', 'sporcular/n1/videolar/k3')));
await dene('yabancı video bildirimini silemez', false, () => deleteDoc(D('z', 'bildirimler/v1')));
await dene('sporcu kendi bildirimlerini listeler (video silme)', true, () => getDocs(query(collection(kim('n1'), 'bildirimler'), where('sporcuUid', '==', 'n1'))));
await dene('sporcu video bildirimini siler', true, () => deleteDoc(D('n1', 'bildirimler/v1')));
await dene('sporcu reddedilen videosunu siler', true, () => deleteDoc(V('n1', 'k3')));
await dene('çocuk kendi gizli videosunu siler', true, async () => { await setDoc(V('n2', 'sil'), vid('restricted')); await deleteDoc(V('n2', 'sil')); });
await dene('gözlemci eşleşmeyi sporcu yerine kabul edemez', false, () => updateDoc(D('z', 'matches/e1'), { status: 'rejected' }));
await dene('gözlemci kabul edilmiş eşleşme uyduramaz', false, () => setDoc(D('z', 'matches/e5'), { ...es('z', 'n1'), status: 'accepted' }));
await dene('sporcu eşleşmedeki adı değiştiremez', false, () => updateDoc(D('n1', 'matches/e1'), { athleteName: 'X' }));
await dene('sıradan üye aday kuyruğuna yazamaz', false, () => setDoc(D('z', 'pendingAthletes/k1'), aday({ ekleyenKulup: 'z' })));
await dene('başka kulüp adına aday yazılamaz', false, () => setDoc(D('kB', 'pendingAthletes/k2'), aday()));
await dene('onaysız kulüp aday yazamaz', false, () => setDoc(D('kX', 'pendingAthletes/k3'), aday({ ekleyenKulup: 'kX' })));
await dene('aday onaylı doğamaz', false, () => setDoc(D('kA', 'pendingAthletes/k4'), aday({ durum: 'onaylandi' })));
const topluTeklif = (uid, id, spr) => () => {
  const b = writeBatch(kim(uid));
  b.set(T(uid, id), { ...tek(spr), kulupUid: uid });
  b.set(doc(kim(uid), `kulupler/${uid}/sponsorlar/${id}`), { sponsorAdi: 'ABC', miktar: '5000' });
  return b.commit();
};
await setDoc(doc(kim('sahip'), 'sporcular/ck1'), { isMinor: false }, m);
await dene('kulüp teklifi ve listesini birlikte yazar', true, topluTeklif('kA', 'tb1', 'ck1'));
await dene('toplu yazımla başka kulübün sporcusuna teklif yazılamaz', false, topluTeklif('kA', 'tb2', 'ck2'));
await dene('kulüp kendi adaylarını listeler (hesap silme)', true, () => getDocs(query(collection(kim('kA'), 'pendingAthletes'), where('ekleyenKulup', '==', 'kA'))));
await dene('üye kendini yönetici yapamaz', false, () => setDoc(D('z', 'admins/z'), { x: 1 }));
await dene('üye hesap listesi çekemez', false, () => getDocs(query(collection(kim('z'), 'users'), limit(1))));
await dene('üye gizli profilleri listeleyemez', false, () => getDocs(query(collection(kim('z'), 'sporcular'), limit(5))));
await dene('üye şikâyetleri okuyamaz', false, () => getDocs(query(collection(kim('z'), 'sikayetler'), limit(5))));
const skyt = (kisi, hedef) => ({ bildirenUid: kisi, hedefTur: 'video', hedefId: hedef, hedefSahipUid: 'n1', hedefBaslik: '', sebep: 'sahte', aciklama: '', durum: 'pending', createdAt: serverTimestamp() });
await dene('üye şikâyet yazar', true, () => setDoc(D('z', 'sikayetler/sk1'), skyt('z', 'v1')));
await dene('başkası adına şikâyet yazılamaz', false, () => setDoc(D('z', 'sikayetler/sk2'), skyt('n1', 'v1')));
await dene('yönetici bekleyen şikâyetleri listeler', true, () => getDocs(query(collection(kim('ad'), 'sikayetler'), where('durum', '==', 'pending'), limit(100))));
await dene('üye şikâyeti kapatamaz', false, () => updateDoc(D('z', 'sikayetler/sk1'), { durum: 'incelendi', karar: 'sorunsuz' }));
await dene('yönetici şikâyetin içeriğini değiştiremez', false, () => updateDoc(D('ad', 'sikayetler/sk1'), { sebep: 'diger' }));
await dene('yönetici şikâyeti karara bağlar', true, () => updateDoc(D('ad', 'sikayetler/sk1'), { durum: 'incelendi', karar: 'sorunsuz', inceleyen: 'ad', incelendiAt: serverTimestamp() }));
await dene('üye rolünü değiştiremez', false, () => setDoc(D('n1', 'users/n1'), { role: 'kulup' }, m));
await dene('kart fotoğrafı dış siteden olamaz', false, () => setDoc(D('n1', 'sporcular/n1'), { fotoUrl: 'https://kotu.example/a.jpg' }, m));
await dene('kart fotoğrafı başkasının klasöründen olamaz', false, () => setDoc(D('n1', 'sporcular/n1'), { fotoUrl: VURL.replace('videos%2Fn1', 'profil%2Fn2') }, m));
await dene('kendi fotoğrafı yazılır', true, () => setDoc(D('n1', 'sporcular/n1'), { fotoUrl: VURL.replace('videos%2Fn1', 'profil%2Fn1') }, m));
await dene('fotoğraf kaldırılır', true, () => setDoc(D('n1', 'sporcular/n1'), { fotoUrl: null }, m));
const G = (url) => () => setDoc(D('n1', 'sporcular/n1/sosyalGonderiler/' + url.length), { url, platform: 'x', reviewStatus: 'pending' });
await dene('Instagram gönderisi bildirilir', true, G('https://www.instagram.com/p/abc'));
await dene('yöneticiye sahte bağlantı gönderilemez', false, G('https://instagram.com.kotu.example/p'));
// ─── KEŞİF (26 Ara 2026) ───
await dene('sporcu kesif özetini yazamaz (kendini hızlı gösteremez)', false, () => setDoc(D('n1', 'sporcular/n1'), { kesifOzet: { sprint_10: { deger: 1.2, onayli: true } } }, m));
await dene('kulüp sporcusunun kesif özetini yazamaz', false, () => updateDoc(D('kA', 'sporcular/s1'), { kesifOzet: { cmj: { deger: 80 } } }));
await dene('kulüp arama kriterini kaydeder', true, () => setDoc(D('kA', 'kulupler/kA/kesif/kriter'), { brans: 'Futbol', esik: { sprint_10: 1.9 } }));
await dene('kulüp kendi haftalık listesini okur', true, () => getDoc(D('kA', 'kulupler/kA/kesif/haftalik')));
await dene('başka kulüp listeyi okuyamaz', false, () => getDoc(D('kB', 'kulupler/kA/kesif/kriter')));
await dene('kulüp açık futbolcuları arar', true, () => getDocs(query(collection(kim('kA'), 'sporcular'), where('visibility', '==', 'public'), where('sporDali', '==', 'Futbol'), limit(100))));
await dene('kulüp süzgeçsiz arayamaz (gizli/çocuk profil sızmaz)', false, () => getDocs(query(collection(kim('kA'), 'sporcular'), where('sporDali', '==', 'Futbol'), limit(100))));
// ─── AJANLAR ───
await kur('ajanOnerileri/o1', { ajan: 'destek', baslik: 'x', metin: 'y', veri: { taslak: 't' }, durum: 'bekliyor' });
await kur('ajanOnerileri/o2', { ajan: 'muhasebe', baslik: 'x', metin: 'y', veri: {}, durum: 'bekliyor' });
await dene('üye ajan önerilerini okuyamaz', false, () => getDoc(D('z', 'ajanOnerileri/o1')));
await dene('kulüp ajan önerisini onaylayamaz', false, () => updateDoc(D('kA', 'ajanOnerileri/o1'), { durum: 'onaylandi' }));
await dene('yönetici öneri yazamaz (yalnız sunucu)', false, () => setDoc(D('ad', 'ajanOnerileri/o3'), { durum: 'onaylandi' }));
await dene('yönetici öneri içeriğini değiştiremez', false, () => updateDoc(D('ad', 'ajanOnerileri/o1'), { durum: 'onaylandi', veri: { taslak: 'başka' } }));
await dene('yönetici geçersiz durum yazamaz', false, () => updateDoc(D('ad', 'ajanOnerileri/o1'), { durum: 'gonderildi' }));
await dene('yönetici öneriyi okur', true, () => getDocs(query(collection(kim('ad'), 'ajanOnerileri'), where('durum', '==', 'bekliyor'), limit(100))));
await dene('yönetici onaylar', true, () => updateDoc(D('ad', 'ajanOnerileri/o1'), { durum: 'onaylandi', yoneticiNotu: 'tamam', kararTarihi: serverTimestamp() }));
await dene('karar ikinci kez değişmez', false, () => updateDoc(D('ad', 'ajanOnerileri/o1'), { durum: 'reddedildi' }));
await dene('yönetici reddeder', true, () => updateDoc(D('ad', 'ajanOnerileri/o2'), { durum: 'reddedildi' }));
await dene('yönetici öneri silemez', false, () => deleteDoc(D('ad', 'ajanOnerileri/o2')));
await dene('üye destek sorusu yazar', true, () => setDoc(D('z', 'destekSorulari/q1'), { uid: 'z', soru: 'Veli onayı?', createdAt: serverTimestamp() }));
await dene('başkası adına soru yazılamaz', false, () => setDoc(D('z', 'destekSorulari/q2'), { uid: 'n1', soru: 'x' }));
await dene('soruya cevap uydurulamaz', false, () => setDoc(D('z', 'destekSorulari/q3'), { uid: 'z', soru: 'x', cevap: 'kendi cevabım' }));
await dene('üye kendi sorusunu okur', true, () => getDoc(D('z', 'destekSorulari/q1')));
await dene('başkasının sorusu okunamaz', false, () => getDoc(D('n1', 'destekSorulari/q1')));
await dene('soru sonradan değiştirilemez', false, () => updateDoc(D('z', 'destekSorulari/q1'), { soru: 'y' }));
await dene('tarihsiz soru yazılamaz (yönetici listesinde görünmezdi)', false, () => setDoc(D('z', 'destekSorulari/q4'), { uid: 'z', soru: 'x' }));
const cvp = (ek = {}) => ({ cevap: 'Cevap', cevaplandi: true, cevapTarihi: serverTimestamp(), ...ek });
await dene('üye kendi sorusunu cevaplayamaz', false, () => updateDoc(D('z', 'destekSorulari/q1'), cvp()));
await dene('kulüp soru cevaplayamaz', false, () => updateDoc(D('kA', 'destekSorulari/q1'), cvp()));
await dene('kulüp soruları listeleyemez', false, () => getDocs(query(collection(kim('kA'), 'destekSorulari'), orderBy('createdAt', 'desc'), limit(200))));
await dene('yönetici soruları listeler', true, () => getDocs(query(collection(kim('ad'), 'destekSorulari'), orderBy('createdAt', 'desc'), limit(200))));
await dene('yönetici soruyu değiştiremez', false, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp({ soru: 'başka' })));
await dene('yönetici soru sahibini değiştiremez', false, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp({ uid: 'n1' })));
await dene('boş cevap yazılamaz', false, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp({ cevap: '' })));
await dene('çok uzun cevap yazılamaz', false, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp({ cevap: 'a'.repeat(2001) })));
await dene('yönetici cevap yazar', true, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp()));
await dene('yönetici cevabı düzeltir', true, () => updateDoc(D('ad', 'destekSorulari/q1'), cvp({ cevap: 'Düzeltilmiş' })));
await dene('üye cevabı okur', true, () => getDoc(D('z', 'destekSorulari/q1')));
// Cevap ajanı ve il temsilcisi koçu
await dene('soruda rol yazılır', true, () => setDoc(D('z', 'destekSorulari/q5'), { uid: 'z', soru: 'x', rol: 'kulup', createdAt: serverTimestamp() }));
await dene('soruda uydurma rol yazılamaz', false, () => setDoc(D('z', 'destekSorulari/q6'), { uid: 'z', soru: 'x', rol: 'admin', createdAt: serverTimestamp() }));
const blg = (uid, ek) => ({ soru: 'Logo formaya konur mu?', cevap: 'Pakette yazıyorsa konur.', roller: ['sponsor'], durum: 'acik', giren: uid, at: serverTimestamp(), ...ek });
await dene('yönetici ajana öğretir', true, () => setDoc(D('ad', 'ajanBilgi/b1'), blg('ad')));
await dene('üye ajana öğretemez', false, () => setDoc(D('kA', 'ajanBilgi/b2'), blg('kA')));
await dene('üye öğretileni okur', true, () => getDocs(collection(kim('z'), 'ajanBilgi')));
for (const ek of [{ roller: ['admin'] }, { roller: [] }, { durum: 'x' }, { cevap: 'kısa' }, { giren: 'z' }, { telefon: '1' }]) await dene(`öğretim bozuk olamaz ${JSON.stringify(ek)}`, false, () => setDoc(D('ad', 'ajanBilgi/b3'), blg('ad', ek)));
await dene('yönetici cevabı durdurur', true, () => setDoc(D('ad', 'ajanBilgi/b1'), blg('ad', { durum: 'kapali' })));
await dene('öğretilen silinemez', false, () => deleteDoc(D('ad', 'ajanBilgi/b1')));
const oyu = (uid, ek) => ({ uid, bilgi: 'b1', iyi: false, at: serverTimestamp(), ...ek });
await dene('üye oy verir', true, () => setDoc(D('z', 'ajanGeri/z_b1'), oyu('z')));
await dene('üye oyunu değiştirir', true, () => setDoc(D('z', 'ajanGeri/z_b1'), oyu('z', { iyi: true })));
await dene('ikinci oy verilemez', false, () => setDoc(D('z', 'ajanGeri/z_b1x'), oyu('z')));
await dene('başkası adına oy verilemez', false, () => setDoc(D('z', 'ajanGeri/kA_b1'), oyu('kA')));
await dene('oya soru metni eklenemez', false, () => setDoc(D('z', 'ajanGeri/z_b1'), oyu('z', { soru: 'x' })));
await dene('başkasının oyu okunamaz', false, () => getDoc(D('kA', 'ajanGeri/z_b1')));
await dene('yönetici oyları listeler', true, () => getDocs(collection(kim('ad'), 'ajanGeri')));
await dene('kişi oylarını bulup siler', true, async () => { for (const d of (await getDocs(query(collection(kim('z'), 'ajanGeri'), where('uid', '==', 'z')))).docs) await deleteDoc(d.ref); });
const koc = (ek) => ({ il: 'Samsun', hafta: '2026-12-28', hedefler: [{ tip: 'aday', hedef: 2, bas: 0, biten: 0 }], gecmis: [], ogrenme: {}, sayilar: { sporcu: 1 }, etkinlikler: [], at: serverTimestamp(), ...ek });
await dene('temsilci planını yazar', true, () => setDoc(D('tS', 'kocOzet/tS'), koc()));
await dene('temsilci planını okur', true, () => getDoc(D('tS', 'kocOzet/tS')));
await dene('temsilci başka il adına yazamaz', false, () => setDoc(D('tS', 'kocOzet/tS'), koc({ il: 'Ordu' })));
await dene('başkasının planı yazılamaz', false, () => setDoc(D('kA', 'kocOzet/tS'), koc()));
await dene('onaysız kişi plan yazamaz', false, () => setDoc(D('z', 'kocOzet/z'), koc()));
await dene('plana sporcu listesi eklenemez', false, () => setDoc(D('tS', 'kocOzet/tS'), koc({ sporcular: ['Ali'] })));
await dene('denetçinin bulduğu sayılar yazılır', true, () => setDoc(D('tS', 'kocOzet/tS'), koc({ denetim: { ADAY_GECIKTI: 2 } })));
await dene('denetime ad yazılamaz', false, () => setDoc(D('tS', 'kocOzet/tS'), koc({ denetim: { ad: 'Ali' } })));
await dene('sayılara ad eklenemez', false, () => setDoc(D('tS', 'kocOzet/tS'), koc({ sayilar: { ad: 'Ali' } })));
await dene('kulüp temsilci planını okuyamaz', false, () => getDoc(D('kA', 'kocOzet/tS')));
await dene('yönetici planları listeler', true, () => getDocs(collection(kim('ad'), 'kocOzet')));
await dene('yönetici plan değiştiremez', false, () => setDoc(D('ad', 'kocOzet/tS'), koc()));
await dene('temsilci planını siler', true, () => deleteDoc(D('tS', 'kocOzet/tS')));
await dene('olmayan planı silmek hata vermez', true, () => deleteDoc(D('z', 'kocOzet/z')));
// Sponsor tercihi ve büyüme sayıları
await kur('users/spT', { role: 'sponsor' });
const ter = (ek) => ({ firmaAdi: 'Firma', branslar: ['Futbol'], iller: ['Ordu'], istenmeyenBranslar: [], at: serverTimestamp(), ...ek });
await dene('sponsor tercihini yazar', true, () => setDoc(D('spT', 'sponsorTercihleri/spT'), ter()));
await dene('sponsor tercihini değiştirir ve okur', true, async () => { await setDoc(D('spT', 'sponsorTercihleri/spT'), ter({ iller: [] })); await getDoc(D('spT', 'sponsorTercihleri/spT')); });
await dene('başkası adına tercih yazılamaz', false, () => setDoc(D('spT', 'sponsorTercihleri/z'), ter()));
await dene('sponsor olmayan tercih yazamaz', false, () => setDoc(D('z', 'sponsorTercihleri/z'), ter()));
await dene('firma adı boş olamaz', false, () => setDoc(D('spT', 'sponsorTercihleri/spT'), ter({ firmaAdi: '' })));
await dene('tercihe fazla alan eklenemez', false, () => setDoc(D('spT', 'sponsorTercihleri/spT'), ter({ telefon: '1' })));
await dene('tercih listesi 30u aşamaz', false, () => setDoc(D('spT', 'sponsorTercihleri/spT'), ter({ iller: Array(31).fill('Ordu') })));
await dene('başka üye tercihi okuyamaz', false, () => getDoc(D('kA', 'sponsorTercihleri/spT')));
await dene('yönetici tercihleri listeler', true, () => getDocs(collection(kim('ad'), 'sponsorTercihleri')));
await dene('yönetici tercihi değiştiremez', false, () => setDoc(D('ad', 'sponsorTercihleri/spT'), ter()));
await dene('sponsor tercihini siler', true, () => deleteDoc(D('spT', 'sponsorTercihleri/spT')));
const bh = (u, ek) => ({ sporcu: 3, veli: 1, gorunur: 2, hazir: 1, sponsor: 1, tercihli: 1, giren: u, at: serverTimestamp(), ...ek });
await dene('yönetici haftalık sayıyı yazar', true, () => setDoc(D('ad', 'buyumeHafta/2026-12-28'), bh('ad')));
await dene('yönetici haftalık sayıyı günceller ve listeler', true, async () => { await setDoc(D('ad', 'buyumeHafta/2026-12-28'), bh('ad', { hazir: 2 })); await getDocs(collection(kim('ad'), 'buyumeHafta')); });
await dene('hafta adı tarih olmalı', false, () => setDoc(D('ad', 'buyumeHafta/x'), bh('ad')));
await dene('haftaya ad yazılamaz', false, () => setDoc(D('ad', 'buyumeHafta/2026-12-28'), bh('ad', { adlar: ['Ali'] })));
await dene('haftaya eksi sayı yazılamaz', false, () => setDoc(D('ad', 'buyumeHafta/2026-12-28'), bh('ad', { veli: -1 })));
await dene('kulüp haftalık sayıyı yazamaz', false, () => setDoc(D('kA', 'buyumeHafta/2026-12-28'), bh('kA')));
await dene('kulüp haftalık sayıyı okuyamaz', false, () => getDoc(D('kA', 'buyumeHafta/2026-12-28')));
// Muhasebe defteri
const fisi = (uid, ek) => ({ anahtar: 'gider_a_1', tarih: '2026-12-28', belgeNo: '1', aciklama: 'Gider: a', giren: uid, at: serverTimestamp(),
  satirlar: [{ hesap: '770', borc: 1000, alacak: 0 }, { hesap: '191', borc: 200, alacak: 0 }, { hesap: '320', borc: 0, alacak: 1200 }], ...ek });
const sat = (...l) => ({ satirlar: l.map(([hesap, borc, alacak]) => ({ hesap, borc, alacak })) });
await dene('yönetici gider yazar', true, () => setDoc(D('ad', 'defter/g1'), fisi('ad')));
await dene('yönetici iki satırlı fiş yazar', true, () => setDoc(D('ad', 'defter/g2'), fisi('ad', sat(['770', 5, 0], ['320', 0, 5]))));
await dene('aynı fişin üstüne yazılamaz', false, () => setDoc(D('ad', 'defter/g1'), fisi('ad')));
await dene('fiş değiştirilemez', false, () => updateDoc(D('ad', 'defter/g1'), { belgeNo: '9' }));
await dene('fiş silinemez', false, () => deleteDoc(D('ad', 'defter/g1')));
await dene('yönetici defteri listeler', true, () => getDocs(collection(kim('ad'), 'defter')));
for (const u of ['z', 'kA', 'tS']) {
  await dene(`${u} deftere yazamaz`, false, () => setDoc(D(u, 'defter/x'), fisi(u)));
  await dene(`${u} defteri okuyamaz`, false, () => getDoc(D(u, 'defter/g1')));
}
await dene('dengesiz fiş yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', 5, 0], ['320', 0, 4]))));
await dene('dengesiz üç satır yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', 5, 0], ['191', 1, 0], ['320', 0, 5]))));
await dene('sıfır fiş yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', 0, 0], ['320', 0, 0]))));
await dene('eksi tutar yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', -5, 0], ['320', 0, -5]))));
await dene('ondalık kuruş yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', 1.5, 0], ['320', 0, 1.5]))));
await dene('tanımsız hesap yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['999', 5, 0], ['320', 0, 5]))));
await dene('dört satır yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', sat(['770', 5, 0], ['320', 0, 5], ['770', 5, 0], ['320', 0, 4]))));
await dene('başkası adına fiş yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('z')));
await dene('geçmiş kayıt saati yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', { at: new Date(0) })));
await dene('bozuk tarih yazılamaz', false, () => setDoc(D('ad', 'defter/x'), fisi('ad', { tarih: '28.12.2026' })));

// Banka dökümü
const dkm = (uid, ek) => ({ bas: '2026-12-01', son: '2026-12-02', acilis: -5, kapanis: 0, satirlar: [{ tarih: '2026-12-01', no: '', kurus: 5, bakiye: 0, aciklama: '' }], giren: uid, at: serverTimestamp(), ...ek });
const esl = (uid, ek) => ({ satir: 's|1', anahtar: 'banka_1', giren: uid, at: serverTimestamp(), ...ek });
await dene('yönetici vergi ödemesi yazar', true, () => setDoc(D('ad', 'defter/v1'), fisi('ad', sat(['360', 5, 0], ['102', 0, 5]))));
await dene('yönetici ortak hareketi yazar', true, () => setDoc(D('ad', 'defter/o1'), fisi('ad', sat(['102', 5, 0], ['331', 0, 5]))));
await dene('yönetici döküm yükler', true, () => setDoc(D('ad', 'bankaDokumleri/d1'), dkm('ad')));
await dene('döküm değiştirilemez', false, () => updateDoc(D('ad', 'bankaDokumleri/d1'), { kapanis: 1 }));
await dene('satırsız döküm olmaz', false, () => setDoc(D('ad', 'bankaDokumleri/x'), dkm('ad', { satirlar: [] })));
await dene('501 satırlık döküm olmaz', false, () => setDoc(D('ad', 'bankaDokumleri/x'), dkm('ad', { satirlar: Array(501).fill(1) })));
await dene('ters tarihli döküm olmaz', false, () => setDoc(D('ad', 'bankaDokumleri/x'), dkm('ad', { son: '2026-11-01' })));
await dene('ondalıklı bakiye olmaz', false, () => setDoc(D('ad', 'bankaDokumleri/x'), dkm('ad', { kapanis: 1.5 })));
await dene('yönetici satır eşleştirir', true, () => setDoc(D('ad', 'bankaEslesme/e1'), esl('ad')));
await dene('yönetici eşleşmeyi değiştirir', true, () => setDoc(D('ad', 'bankaEslesme/e1'), esl('ad', { anahtar: 'banka_1~2' })));
await dene('eşleşmeye fazla alan yazılamaz', false, () => setDoc(D('ad', 'bankaEslesme/e2'), esl('ad', { kurus: 5 })));
for (const u of ['z', 'kA', 'tS']) {
  await dene(`${u} döküm okuyamaz`, false, () => getDoc(D(u, 'bankaDokumleri/d1')));
  await dene(`${u} döküm yükleyemez`, false, () => setDoc(D(u, 'bankaDokumleri/x'), dkm(u)));
  await dene(`${u} döküm silemez`, false, () => deleteDoc(D(u, 'bankaDokumleri/d1')));
  await dene(`${u} eşleşme okuyamaz`, false, () => getDoc(D(u, 'bankaEslesme/e1')));
  await dene(`${u} eşleşme yazamaz`, false, () => setDoc(D(u, 'bankaEslesme/x'), esl(u)));
}
await dene('yönetici yanlış dökümü siler', true, () => deleteDoc(D('ad', 'bankaDokumleri/d1')));

// Ay kapanışı
const kg = (uid, tur, neden = '') => ({ tur, gun: '2026-10-03', giren: uid, neden });
const kpn = (uid, ek) => ({ ay: '2026-09', durum: 'kapali', karne: { gelir: 0, gider: 5, odenecekKdv: 0, devredenKdv: 0 }, bankaKurus: -5, gecmis: [kg(uid, 'kapat')], giren: uid, at: serverTimestamp(), ...ek });
await dene('döküm eylülde yüklenir', true, () => setDoc(D('ad', 'bankaDokumleri/e9'), dkm('ad', { bas: '2026-09-01', son: '2026-09-30' })));
await dene('açık aya fiş yazılır', true, () => setDoc(D('ad', 'defter/e9'), fisi('ad', { tarih: '2026-09-05' })));
await dene('ay açık olarak başlatılamaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { durum: 'acik', gecmis: [kg('ad', 'ac', 'nedeni var')] })));
await dene('belge adı ile ay aynı olmalı', false, () => setDoc(D('ad', 'ayKapanis/2026-08'), kpn('ad')));
await dene('geçmişsiz kapanış olmaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { gecmis: [] })));
await dene('başkası adına kapanış olmaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { gecmis: [kg('z', 'kapat')] })));
await dene('eksik karneli kapanış olmaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { karne: { gelir: 0 } })));
await dene('yönetici ayı kapatır', true, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad')));
await dene('kapalı aya fiş yazılamaz', false, () => setDoc(D('ad', 'defter/e9b'), fisi('ad', { tarih: '2026-09-30' })));
await dene('sonraki aya fiş yazılır', true, () => setDoc(D('ad', 'defter/e10'), fisi('ad', { tarih: '2026-10-01' })));
await dene('kapalı ayın dökümü silinemez', false, () => deleteDoc(D('ad', 'bankaDokumleri/e9')));
await dene('kapanış silinemez', false, () => deleteDoc(D('ad', 'ayKapanis/2026-09')));
await dene('kapalı ayın sonucu değiştirilemez', false, () => updateDoc(D('ad', 'ayKapanis/2026-09'), { bankaKurus: 9 }));
await dene('nedensiz açılamaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { durum: 'acik', gecmis: [kg('ad', 'kapat'), kg('ad', 'ac')] })));
await dene('geçmiş değiştirilerek açılamaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { durum: 'acik', gecmis: [{ ...kg('ad', 'kapat'), gun: '2026-10-09' }, kg('ad', 'ac', 'eksik fatura')] })));
await dene('geçmiş silinerek açılamaz', false, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { durum: 'acik', gecmis: [kg('ad', 'ac', 'eksik fatura')] })));
await dene('nedeniyle açılır', true, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { durum: 'acik', gecmis: [kg('ad', 'kapat'), kg('ad', 'ac', 'eksik fatura')] })));
await dene('açılan aya fiş yazılır', true, () => setDoc(D('ad', 'defter/e9b'), fisi('ad', { tarih: '2026-09-30' })));
await dene('yeniden kapatılır', true, () => setDoc(D('ad', 'ayKapanis/2026-09'), kpn('ad', { gecmis: [kg('ad', 'kapat'), kg('ad', 'ac', 'eksik fatura'), kg('ad', 'kapat')] })));
for (const u of ['z', 'kA', 'tS']) {
  await dene(`${u} kapanış okuyamaz`, false, () => getDoc(D(u, 'ayKapanis/2026-09')));
  await dene(`${u} ay kapatamaz`, false, () => setDoc(D(u, 'ayKapanis/2026-07'), kpn(u, { ay: '2026-07' })));
}

// Hukuk kayıtları
const hk = (u, ek) => ({ tur: 'basvuru', tarih: '2026-12-28', konu: 'silme', not: 'silme istedi', giren: u, at: serverTimestamp(), ...ek });
const hkz = (u, id, v) => () => setDoc(D(u, `hukukKayitlari/${id}`), v);
const { konu: _k, not: _n, ...bosHk } = hk('ad');
await dene('yönetici başvuru kaydeder', true, hkz('ad', 'h1', hk('ad')));
await dene('tanınmayan konu olmaz', false, hkz('ad', 'h2', hk('ad', { konu: 'x' })));
await dene('başka alan yazılamaz', false, hkz('ad', 'h2', hk('ad', { eposta: 'a@b.c' })));
await dene('başkası adına yazılamaz', false, hkz('ad', 'h2', hk('z')));
await dene('sonuç var olan başvuruya yazılır', true, hkz('ad', 'h2', { ...bosHk, tur: 'sonuc', hedef: 'h1', not: 'silindi' }));
await dene('olmayan başvuruya sonuç olmaz', false, hkz('ad', 'h3', { ...bosHk, tur: 'sonuc', hedef: 'yok', not: 'silindi' }));
await dene('sonuca sonuç olmaz', false, hkz('ad', 'h3', { ...bosHk, tur: 'sonuc', hedef: 'h2', not: 'silindi' }));
await dene('cevap yazılır', true, hkz('ad', 'h3', { ...bosHk, tur: 'cevap', soru: 'a1', kim: 'Avukat', not: 'evet' }));
await dene('kimin verdiği belli olmayan cevap olmaz', false, hkz('ad', 'h4', { ...bosHk, tur: 'cevap', soru: 'a1', not: 'evet' }));
await dene('metin onayı yazılır', true, hkz('ad', 'h4', { ...bosHk, tur: 'metinOnayi', belge: 'sporcu', surum: 'abc', kim: 'Avukat' }));
await dene('iptal yazılır', true, hkz('ad', 'h5', { ...bosHk, tur: 'iptal', hedef: 'h4' }));
await dene('iptal iptal edilemez', false, hkz('ad', 'h6', { ...bosHk, tur: 'iptal', hedef: 'h5' }));
await dene('hukuk kaydı değişmez', false, () => updateDoc(D('ad', 'hukukKayitlari/h1'), { not: 'başka' }));
await dene('hukuk kaydı silinmez', false, () => deleteDoc(D('ad', 'hukukKayitlari/h1')));
for (const u of ['z', 'kA', 'tS']) {
  await dene(`${u} hukuk kaydı okuyamaz`, false, () => getDoc(D(u, 'hukukKayitlari/h1')));
  await dene(`${u} hukuk kaydı yazamaz`, false, hkz(u, 'h9', hk(u)));
}
// Onay özeti: users kaydıyla aynı olmak zorunda
await kur('users/oz', { role: 'sporcu', isMinor: true, consentStatus: 'pending', birthDate: '2010-03-04', email: 'oz@x.com', consents: { sozlesme: { surum: 's1' } } });
const oz = (ek) => () => setDoc(D('oz', 'hukukOzet/oz'), { rol: 'sporcu', cocuk: true, onay: 'pending', dogum: '2010-03', sozlesme: 's1', aydinlatma: '', at: serverTimestamp(), ...ek });
await dene('kişi kendi özetini yazar', true, oz());
for (const ek of [{ rol: 'kulup' }, { cocuk: false }, { onay: 'approved' }, { dogum: '2000-03' }, { dogum: '' }, { sozlesme: 's2' }, { aydinlatma: 'x' }, { email: 'oz@x.com' }]) await dene(`özet uydurulamaz ${Object.keys(ek)}`, false, oz(ek));
await kur('users/oz2', { role: 'izleyici' });
await dene('doğum tarihi olmayan eski hesap özet yazar', true, () => setDoc(D('oz2', 'hukukOzet/oz2'), { rol: 'izleyici', cocuk: true, onay: '', dogum: '', sozlesme: '', aydinlatma: '', at: serverTimestamp() }));
await dene('başkasının özeti yazılamaz', false, () => setDoc(D('z', 'hukukOzet/oz'), { rol: 'sporcu' }));
await dene('başkası özet okuyamaz', false, () => getDoc(D('kA', 'hukukOzet/oz')));
await dene('yönetici özetleri listeler', true, () => getDocs(collection(kim('ad'), 'hukukOzet')));
await dene('yönetici users okuyamaz', false, () => getDoc(D('ad', 'users/oz')));
await dene('kişi özetini siler', true, () => deleteDoc(D('oz', 'hukukOzet/oz')));

// Ödeme takibi
const anl = (uid, ek) => ({ sporcu: 'Ali', sponsor: 'M', federasyon: 'TFF', kulup: '', temsilci: '', brutKurus: 1000, imza: '2026-12-01', kucuk: false, veliOnay: '', giren: uid, at: serverTimestamp(), ...ek });
const oly = (uid, ek) => ({ anlasmaId: 'an1', tur: 'bildirim', tarih: '2026-12-02', giren: uid, at: serverTimestamp(), ...ek });
const odm = { tur: 'odeme', alici: 'sporcu', belgeNo: 'D1', kurus: 5, kesintiKurus: 0, kdvKurus: 0 };
await dene('yönetici anlaşma ekler', true, () => setDoc(D('ad', 'anlasmalar/an1'), anl('ad')));
await dene('veli onaylı küçük sporcu anlaşması', true, () => setDoc(D('ad', 'anlasmalar/an2'), anl('ad', { kucuk: true, veliOnay: '2026-11-30' })));
await dene('veli onaysız küçük sporcu anlaşması olmaz', false, () => setDoc(D('ad', 'anlasmalar/an3'), anl('ad', { kucuk: true })));
await dene('veli onayı imzadan sonra olamaz', false, () => setDoc(D('ad', 'anlasmalar/an3'), anl('ad', { kucuk: true, veliOnay: '2026-12-02' })));
await dene('yaş durumu boş bırakılamaz', false, () => setDoc(D('ad', 'anlasmalar/an3'), anl('ad', { kucuk: null })));
await dene('anlaşma değiştirilemez', false, () => updateDoc(D('ad', 'anlasmalar/an1'), { brutKurus: 1 }));
await dene('anlaşma silinemez', false, () => deleteDoc(D('ad', 'anlasmalar/an1')));
await dene('yönetici olay ekler', true, () => setDoc(D('ad', 'anlasmaOlaylari/o1'), oly('ad')));
await dene('yönetici ödeme ekler', true, () => setDoc(D('ad', 'anlasmaOlaylari/o2'), oly('ad', odm)));
await dene('yönetici fatura ekler', true, () => setDoc(D('ad', 'anlasmaOlaylari/o3'), oly('ad', { tur: 'fatura', belgeNo: 'F', kurus: 1, kdvKurus: 0 })));
await dene('yönetici olayı iptal eder', true, () => setDoc(D('ad', 'anlasmaOlaylari/o4'), oly('ad', { tur: 'iptal', hedef: 'o2' })));
await dene('başka anlaşmanın olayı iptal edilemez', false, () => setDoc(D('ad', 'anlasmaOlaylari/x'), oly('ad', { anlasmaId: 'an2', tur: 'iptal', hedef: 'o1' })));
await dene('olmayan anlaşmaya olay eklenemez', false, () => setDoc(D('ad', 'anlasmaOlaylari/x'), oly('ad', { anlasmaId: 'yok' })));
await dene('tanımsız alıcıya ödeme yazılamaz', false, () => setDoc(D('ad', 'anlasmaOlaylari/x'), oly('ad', { ...odm, alici: 'menajer' })));
await dene('dekontsuz ödeme yazılamaz', false, () => setDoc(D('ad', 'anlasmaOlaylari/x'), oly('ad', { ...odm, belgeNo: '' })));
await dene('sıfır ödeme yazılamaz', false, () => setDoc(D('ad', 'anlasmaOlaylari/x'), oly('ad', { ...odm, kurus: 0 })));
await dene('olay değiştirilemez', false, () => updateDoc(D('ad', 'anlasmaOlaylari/o2'), { kurus: 1 }));
await dene('olay silinemez', false, () => deleteDoc(D('ad', 'anlasmaOlaylari/o2')));
for (const u of ['z', 'kA', 'tS']) {
  await dene(`${u} anlaşma okuyamaz`, false, () => getDoc(D(u, 'anlasmalar/an1')));
  await dene(`${u} anlaşma yazamaz`, false, () => setDoc(D(u, 'anlasmalar/x'), anl(u)));
  await dene(`${u} olay okuyamaz`, false, () => getDoc(D(u, 'anlasmaOlaylari/o1')));
  await dene(`${u} olay yazamaz`, false, () => setDoc(D(u, 'anlasmaOlaylari/x'), oly(u)));
}

await dene('yönetici soruyu silemez', false, () => deleteDoc(D('ad', 'destekSorulari/q1')));
await dene('başkası soruyu silemez', false, () => deleteDoc(D('n1', 'destekSorulari/q1')));
await dene('üye kendi sorusunu siler (hesap silme)', true, () => deleteDoc(D('z', 'destekSorulari/q1')));
await dene('tanımsız koleksiyon kapalı', false, () => setDoc(D('z', 'baska/x'), { x: 1 }));
// ─── HUKUK KAPISI ve DİJİTAL İMZA (28 Ara 2026) ───
{
  const { imzaKaydi, imzaKimligi } = await import('../src/services/dijitalImza.js');
  const { SOZLESMELER } = await import('../src/data/legalTexts.js');
  const { hukukKontrol, ISLEMLER } = await import('../src/services/hukukKapisi.js');
  const gunOnce = (yil, gun) => { const t = new Date(); t.setUTCFullYear(t.getUTCFullYear() - yil); t.setUTCDate(t.getUTCDate() + gun); return t.toISOString().slice(0, 10); };
  await dene('14 yaşında yeni hesap açılamaz', false, () => setDoc(D('g14', 'users/g14'), hesap('g14', true, { birthDate: gunOnce(15, 5) })));
  await dene('15 yaşında yeni hesap açılır', true, () => setDoc(D('g15', 'users/g15'), hesap('g15', true, { birthDate: gunOnce(15, -1) })));
  await kur('users/gg', { role: 'sporcu', email: 'gg@x.com' });
  await dene('Google hesabına 14 yaş yazılamaz', false, () => setDoc(D('gg', 'users/gg'), hesap('gg', true, { birthDate: gunOnce(14, 0) }), m));
  await kur('users/eski14', hesap('eski14', true, { birthDate: gunOnce(14, 0) }));
  await dene('eski 14 yaş hesabı çalışmaya devam eder', true, () => updateDoc(D('eski14', 'users/eski14'), { fullName: 'Ali' }));

  const S = SOZLESMELER.sporcu, belge = { anahtar: 'sporcu', surum: S.surum };
  await kur('users/im', { role: 'sporcu', isMinor: false }); await kur('users/ic', { role: 'sporcu', isMinor: true, consentStatus: 'pending' }); await kur('users/io', { role: 'sporcu', isMinor: true, consentStatus: 'approved' });
  const K = (uid, ek = {}, yaz = {}) => ({ ...imzaKaydi({ uid, rol: 'sporcu', belge, metin: S.metin, ad: 'Ayşe Güneş Işık', imza: 'M 1 1 L 2 2', cihaz: 'android 34', kucuk: false, ...ek }), at: serverTimestamp(), ...yaz });
  const I = (uid, kim2 = uid) => D(kim2, `imzalar/${imzaKimligi(uid, 'sporcu', S.surum)}`);
  await dene('özeti tutmayan imza yazılamaz', false, () => setDoc(I('im'), K('im', {}, { ad: 'Başka Biri' })));
  await dene('kodu uydurma imza yazılamaz', false, () => setDoc(I('im'), K('im', {}, { kod: 'AAAA-BBBB-CCCC' })));
  await dene('başkası adına imza yazılamaz', false, () => setDoc(I('im', 'y1'), K('im')));
  await dene('geçmiş tarihli imza yazılamaz', false, () => setDoc(I('im'), K('im', {}, { at: new Date(0) })));
  await dene('yetişkin imzalar', true, () => setDoc(I('im'), K('im')));
  await dene('imza değiştirilemez', false, () => setDoc(I('im'), K('im', { ad: 'Yeni Ad' })));
  await dene('imza silinemez', false, () => deleteDoc(I('im')));
  await dene('sahibi imzasını okur', true, () => getDoc(I('im')));
  await dene('başkası imzayı okuyamaz', false, () => getDoc(I('im', 'y1')));
  await dene('yönetici yetişkin imzasını koddan bulur', true, () => getDocs(query(collection(kim('ad'), 'imzalar'), where('cocuk', '==', false), where('kod', '==', K('im').kod), limit(1))));
  await dene('veli onayı olmayan çocuk imzalayamaz', false, () => setDoc(I('ic'), K('ic', { kucuk: true })));
  await dene('çocuk yetişkin gibi imzalayamaz', false, () => setDoc(I('io'), K('io', { kucuk: false })));
  await dene('onaylı çocuk imzalar', true, () => setDoc(I('io'), K('io', { kucuk: true })));
  await dene('yönetici çocuğun imzasını göremez', false, () => getDoc(I('io', 'ad')));
  await dene('yönetici bütün imzaları listeleyemez', false, () => getDocs(collection(kim('ad'), 'imzalar')));

  const V = (uid) => () => setDoc(D(uid, `sporcular/${uid}/videolar/hv`), { title: 'x', url: `https://firebasestorage.googleapis.com/v0/b/ysports-31e37.firebasestorage.app/o/videos%2F${uid}%2Fa.mp4?alt=media`, visibility: 'restricted', reviewStatus: 'pending' });
  for (const [u, izin, onay] of [['v1', true, 'approved'], ['v2', false, 'approved'], ['v3', true, 'pending']]) {
    const jeton = `JETON${u.toUpperCase()}X`;
    await kur(`users/${u}`, { role: 'sporcu', isMinor: true, consentStatus: onay, consentToken: jeton }); await kur(`parentalConsents/${jeton}`, { uid: u, status: onay, permissions: { videoYukleme: izin } });
  }
  await dene('velisi izin veren çocuk video ekler', true, V('v1'));
  await dene('velisi görüntüye izin vermeyen çocuk video ekleyemez', false, V('v2'));
  await dene('veli onayı bekleyen çocuk video ekleyemez', false, V('v3'));

  await kur('sporcular/tCocuk', { kulup: 'A Kulübü', isMinor: true }); await kur('sporcular/tYetiskin', { kulup: 'A Kulübü', isMinor: false });
  const teklifYaz = (a) => () => setDoc(T('kA', `h_${a}`), { sponsorAdi: 'X', miktar: '1', kulupUid: 'kA', athleteId: a });
  await dene('kulüp çocuğa sponsorluk teklifi yazamaz', false, teklifYaz('tCocuk'));
  await dene('kulüp yetişkine teklif yazar', true, teklifYaz('tYetiskin'));

  for (const islem of Object.keys(ISLEMLER)) { const { sonuc, kodlar } = hukukKontrol(islem); await dene(`hukuk izi: ${islem}`, true, () => setDoc(D('y1', `hukukIzleri/${islem}`), { uid: 'y1', islem, sonuc, kodlar, at: serverTimestamp() })); }
  const Z = (uid, ek) => () => setDoc(D(uid, 'hukukIzleri/z' + Math.random()), { uid, islem: 'video', sonuc: 'uygun', kodlar: [], at: serverTimestamp(), ...ek });
  await dene('hukuk izi başkası adına yazılamaz', false, Z('y1', { uid: 'im' }));
  await dene('hukuk izine ad yazılamaz', false, Z('y1', { ad: 'Ali' }));
  await dene('hukuk izi değiştirilemez', false, () => updateDoc(D('y1', 'hukukIzleri/video'), { sonuc: 'uygun' }));
  await dene('yönetici hukuk izlerini okur', true, () => getDocs(collection(kim('ad'), 'hukukIzleri')));
  await dene('başkası hukuk izini okuyamaz', false, () => getDoc(D('im', 'hukukIzleri/video')));
  await dene('hesabını silen izlerini de siler', true, async () => { for (const d of (await getDocs(query(collection(kim('y1'), 'hukukIzleri'), where('uid', '==', 'y1')))).docs) await deleteDoc(d.ref); });
}

// ── Sponsor yalnız sponsor kartını okur (Sponsor Aracılık Sözleşmesi m.8.2) ──
{
  await kur('users/spK', { role: 'sponsor' }); await kur('users/skA', { role: 'sporcu', isMinor: false }); await kur('users/skC', { role: 'sporcu', isMinor: true });
  await kur('sporcular/skA', { fullName: 'Ali Can', ad: 'Ali', soyad: 'Can', sporDali: 'Judo', sehir: 'Ordu', visibility: 'public', isMinor: false, sgdScore: 70, kulup: 'K', sosyal: { instagram: 'ali', facebook: 'ali.can', x: 'ali2' }, sosyalDogrulama: { instagram: true, facebook: true } });
  await kur('sporcular/skC', { fullName: 'Ece', sporDali: 'Judo', sehir: 'Ordu', visibility: 'restricted', isMinor: true, consentStatus: 'approved' });
  const kart = (ek) => ({ fullName: 'Ali Can', sporDali: 'Judo', sehir: 'Ordu', fotoUrl: null, sporcuNotu: '', sosyal: { instagram: 'ali' }, sosyalDogrulama: { instagram: true }, visibility: 'public', isMinor: false, updatedAt: serverTimestamp(), ...ek });
  const kyaz = (u, ek, id = u) => () => setDoc(doc(kim(u), `sponsorKartlari/${id}`), kart(ek));
  await dene('sporcu sponsor kartını yazar', true, kyaz('skA'));
  await dene('doğrulanmış Facebook sponsor kartına yazılır', true, kyaz('skA', { sosyal: { instagram: 'ali', facebook: 'ali.can' }, sosyalDogrulama: { instagram: true, facebook: true } }));
  await dene('başka Facebook hesabı yazılamaz', false, kyaz('skA', { sosyal: { facebook: 'unlu.kisi' }, sosyalDogrulama: { facebook: true } }));
  for (const [ad, ek] of [['puan', { sgdScore: 70 }], ['başka ad', { fullName: 'Ünlü' }], ['başka il', { sehir: 'Rize' }], ['başka not', { sporcuNotu: 'ara: 0555' }], ['doğrulanmamış sosyal', { sosyal: { instagram: 'ali', x: 'ali2' } }], ['başka sosyal', { sosyal: { instagram: 'veli' } }], ['başka fotoğraf', { fotoUrl: 'https://x.com/a.png' }]]) await dene(`sponsor kartına ${ad} yazılamaz`, false, kyaz('skA', ek));
  await dene('çocuğa sponsor kartı açılamaz', false, kyaz('skC', { fullName: 'Ece', sosyal: {}, sosyalDogrulama: {} }));
  await dene('başkasının sponsor kartı yazılamaz', false, kyaz('skC', {}, 'skA'));
  await dene('sponsor kartı okur', true, () => getDoc(doc(kim('spK'), 'sponsorKartlari/skA')));
  await dene('sponsor kartları listeler', true, () => getDocs(query(collection(kim('spK'), 'sponsorKartlari'), limit(100))));
  await dene('sponsor sporcu kaydını okuyamaz', false, () => getDoc(doc(kim('spK'), 'sporcular/skA')));
  await dene('sponsor sporcu kayıtlarını listeleyemez', false, () => getDocs(query(collection(kim('spK'), 'sporcular'), where('visibility', '==', 'public'), limit(50))));
  await dene('başka sporcu açık kaydı okur', true, () => getDoc(doc(kim('skC'), 'sporcular/skA')));
  // Sosyal hesap onayı: temsilci onaylar, sporcu kendi onayını açamaz, onaylı adı değiştirince onay düşer.
  const sk = (u, v) => () => setDoc(D(u, 'sporcular/skA'), v, m);
  await kur('ilTemsilcileri/tSos', { il: 'Ordu', onayli: true }); await kur('ilTemsilcileri/tSos2', { il: 'Rize', onayli: true });
  await dene('sporcu kendi hesabını onaylayamaz', false, sk('skA', { sosyalDogrulama: { x: true } }));
  await dene('başka ilin temsilcisi hesap onaylayamaz', false, sk('tSos2', { sosyalDogrulama: { x: true } }));
  await dene('ilinin temsilcisi hesabı onaylar', true, sk('tSos', { sosyalDogrulama: { x: true } }));
  await dene('temsilci hesap adını değiştiremez', false, sk('tSos', { sosyal: { x: 'baska' } }));
  await dene('onaylı hesabın adı onay dururken değiştirilemez', false, sk('skA', { sosyal: { x: 'unlu' } }));
  await dene('onaylı hesap silinip onay bırakılamaz', false, sk('skA', { sosyal: { x: deleteField() } }));
  await dene('onay düşürülerek ad değiştirilir', true, sk('skA', { sosyal: { x: 'yeni' }, sosyalDogrulama: { x: deleteField() } }));
  await dene('düşen onay sporcu tarafından geri açılamaz', false, sk('skA', { sosyalDogrulama: { x: true } }));
  await dene('bilinmeyen ağa onay yazılamaz', false, sk('skA', { sosyalDogrulama: { baska: true } }));
  await dene('onaysız hesap adı serbestçe değişir', true, sk('skA', { sosyal: { x: 'yeni2', tiktok: 'a1' } }));
  await dene('onay varken başka alan değişir', true, sk('skA', { sporcuNotu: 'merhaba' }));
  await dene('sporcu puanını hâlâ yazamaz', false, sk('skA', { sgdScore: 99, sosyalDogrulama: { x: deleteField() } }));
  await dene('sporcu kartını kaldırır', true, () => deleteDoc(doc(kim('skA'), 'sponsorKartlari/skA')));
}
// ── Sporcunun yolu, hedefler, sponsor bulma ekibi ──
{
  await kur('users/h1', { role: 'sporcu' }); await kur('sporcular/h1', { kulup: 'A Kulübü', sehir: 'Samsun', sporDali: 'Judo', visibility: 'restricted', isMinor: true, consentStatus: 'approved' });
  await kur('sporcular/h2', { kulup: 'A Kulübü', visibility: 'restricted', isMinor: true, consentStatus: 'pending' });
  const H2 = (konu) => () => setDoc(D('kA', `sporcular/h2/yonlendirme/${konu}`), { konu, kimden: 'kulup', veren: 'kA', durum: 'acik', at: serverTimestamp() });
  await dene('onaysız çocuğa çalışma hedefi verilemez', false, H2('surat'));
  await dene('onaysız çocuğa veli hedefi verilir', true, H2('veli'));
  await kur('federasyonlar/fJ', { sporDali: 'Judo', onayli: true }); await kur('federasyonlar/fY', { sporDali: 'Yüzme', onayli: true });
  const H = (uid, id, ek) => () => setDoc(D(uid, `sporcular/h1/yonlendirme/${id}`), { konu: 'olcum', kimden: 'kulup', veren: uid, durum: 'acik', at: serverTimestamp(), ...ek });
  await dene('kulüp kendi sporcusuna hedef verir', true, H('kA', 'a'));
  await dene('temsilci ilindeki sporcuya hedef verir', true, H('tS', 'b', { kimden: 'temsilci', konu: 'secme' }));
  await dene('federasyon dalındaki sporcuya hedef verir', true, H('fJ', 'c', { kimden: 'federasyon', konu: 'kural' }));
  await dene('başka kulüp hedef veremez', false, H('kB', 'd'));
  await dene('onaysız kulüp hedef veremez', false, H('kX', 'd'));
  await dene('başka ilin temsilcisi hedef veremez', false, H('tI', 'd', { kimden: 'temsilci' }));
  await dene('başka dalın federasyonu hedef veremez', false, H('fY', 'd', { kimden: 'federasyon' }));
  await dene('kulüp temsilci gibi yazamaz', false, H('kA', 'd', { kimden: 'temsilci' }));
  await dene('kulüp federasyon konusunu veremez', false, H('kA', 'd', { konu: 'kural' }));
  await dene('hedefe serbest yazı eklenemez', false, H('kA', 'd', { not: 'beni ara' }));
  await dene('konu yerine yazı yazılamaz', false, H('kA', 'd', { konu: 'beni ara' }));
  await dene('hedef başkası adına verilemez', false, H('kA', 'd', { veren: 'kB' }));
  await dene('sporcu kendine hedef uyduramaz', false, H('h1', 'd'));
  await dene('kulüp hedefi yapılmış gösteremez', false, () => updateDoc(D('kA', 'sporcular/h1/yonlendirme/a'), { durum: 'yapildi', yapildiAt: serverTimestamp() }));
  await dene('sporcu hedefin konusunu değiştiremez', false, () => updateDoc(D('h1', 'sporcular/h1/yonlendirme/a'), { konu: 'mac' }));
  await dene('sporcu yaptım der', true, () => updateDoc(D('h1', 'sporcular/h1/yonlendirme/a'), { durum: 'yapildi', yapildiAt: serverTimestamp() }));
  await dene('temsilci kulübün hedefini görür', true, () => getDocs(query(collection(kim('tS'), 'sporcular/h1/yonlendirme'), orderBy('at', 'desc'), limit(20))));
  await dene('yabancı hedefleri göremez', false, () => getDocs(collection(kim('kB'), 'sporcular/h1/yonlendirme')));
  await dene('sporcu yolunun özetini yazar', true, () => setDoc(D('h1', 'sporcular/h1/yol/durum'), { olcum: 4, imzali: true, teklif: 'yok', at: serverTimestamp() }));
  await dene('temsilci yol özetini okur', true, () => getDoc(D('tS', 'sporcular/h1/yol/durum')));
  await dene('temsilci yol özetini değiştiremez', false, () => setDoc(D('tS', 'sporcular/h1/yol/durum'), { teklif: 'odendi' }));
  await dene('yabancı yol özetini okuyamaz', false, () => getDoc(D('kB', 'sporcular/h1/yol/durum')));
  await dene('sporcu hedefleri siler (hesap silme)', true, async () => { for (const d of (await getDocs(collection(kim('h1'), 'sporcular/h1/yonlendirme'))).docs) await deleteDoc(d.ref); });
  await dene('federasyon lisans numarası yazar', true, () => updateDoc(D('fJ', 'sporcular/h1'), { lisansNo: '12', updatedAt: serverTimestamp() }));
  await dene('kulüp yoklama yazar', true, () => setDoc(D('kA', 'kulupler/kA/egitim/durum'), { yoklama: [{ gun: '2026-12-28', gelen: ['h1'], liste: ['h1'] }] }));
  await dene('başkası yoklamayı okuyamaz', false, () => getDoc(D('tS', 'kulupler/kA/egitim/durum')));

  const g0 = [{ d: 'yeni', gun: '2026-12-01' }], F = (uid, ek, id = 'f') => () => setDoc(D(uid, `sponsorAdaylari/${id}`), { ad: 'ABC', sektor: 'gida', il: 'Ordu', iletisim: '', durum: 'yeni', gecmis: g0, giren: uid, at: serverTimestamp(), ...ek });
  const g1 = [...g0, { d: 'yazildi', gun: '2026-12-02' }], g2 = [...g1, { d: 'istemiyor', gun: '2026-12-03' }];
  await dene('yönetici firma ekler', true, F('ad'));
  await dene('kulüp firma ekleyemez', false, F('kA', {}, 'g'));
  await dene('kulüp firmaları göremez', false, () => getDocs(collection(kim('kA'), 'sponsorAdaylari')));
  await dene('firma yazılmış olarak doğamaz', false, F('ad', { durum: 'yazildi', gecmis: g1 }, 'g'));
  await dene('iletişim sonradan yazılır', true, F('ad', { iletisim: 'info@abc.com' }));
  await dene('adım geçmişe eklenir', true, F('ad', { durum: 'yazildi', gecmis: g1 }));
  await dene('geçmiş silinemez', false, F('ad', { durum: 'gorusme', gecmis: [{ d: 'gorusme', gun: '2026-12-05' }] }));
  await dene('durum geçmişle aynı olmalı', false, F('ad', { durum: 'gorusme', gecmis: g2 }));
  await dene('firma istemiyor diye işaretlenir', true, F('ad', { durum: 'istemiyor', gecmis: g2 }));
  await dene('istemeyen firmaya dönülemez', false, F('ad', { durum: 'yazildi', gecmis: [...g2, { d: 'yazildi', gun: '2026-12-06' }] }));
  await dene('istemeyen firma silinemez', false, () => deleteDoc(D('ad', 'sponsorAdaylari/f')));

  const y0 = [{ d: 'yazildi', gun: '2026-12-01' }], y1 = [...y0, { d: 'istemiyor', gun: '2026-12-02' }];
  const Fe = (uid, ek, id = 'turkiye_judo') => () => setDoc(D(uid, `federasyonIliskileri/${id}`), { durum: 'yazilmadi', gecmis: [], iletisim: 'a@b.tr', cevaplar: {}, giren: uid, at: serverTimestamp(), ...ek });
  await dene('yönetici federasyon kaydı açar', true, Fe('ad'));
  await dene('kulüp federasyon kaydı açamaz', false, Fe('kA', {}, 'baska'));
  await dene('kulüp federasyon kayıtlarını göremez', false, () => getDocs(collection(kim('kA'), 'federasyonIliskileri')));
  await dene('federasyona yazıldı', true, Fe('ad', { durum: 'yazildi', gecmis: y0 }));
  await dene('durum geçmişle aynı olmalı (federasyon)', false, Fe('ad', { durum: 'isbirligi', gecmis: y0 }));
  await dene('tanımsız konu yazılamaz', false, Fe('ad', { durum: 'yazildi', gecmis: y0, cevaplar: { pay: 'x' } }));
  await dene('federasyon istemiyor', true, Fe('ad', { durum: 'istemiyor', gecmis: y1 }));
  await dene('istemeyen federasyona yazılamaz', false, Fe('ad', { durum: 'yazildi', gecmis: [...y1, { d: 'yazildi', gun: '2026-12-03' }] }));
  await dene('istemeyenin kuralı yine yazılır', true, Fe('ad', { durum: 'istemiyor', gecmis: y1, cevaplar: { reklam: 'izin gerekir' } }));
  await dene('federasyon kaydı silinemez', false, () => deleteDoc(D('ad', 'federasyonIliskileri/turkiye_judo')));

  const Td = (uid, ek) => () => setDoc(D(uid, 'temsilciDestek/tS'), { mesaj: 'Merhaba, eline sağlık', gecmis: [{ tur: 'moral', gun: '2026-12-01' }], giren: uid, at: serverTimestamp(), ...ek });
  await dene('yönetici temsilciye yazar', true, Td('ad'));
  await dene('temsilci kendi mesajını okur', true, () => getDoc(D('tS', 'temsilciDestek/tS')));
  await dene('temsilci kendine mesaj yazamaz', false, Td('tS'));
  await dene('kulüp temsilcinin mesajını okuyamaz', false, () => getDoc(D('kA', 'temsilciDestek/tS')));
  await dene('boş mesaj gitmez', false, Td('ad', { mesaj: '' }));
}

// Her kapıdan kayıt (AuthService.hesapProfiliniAc'ın yazdığı alanlar): rol kaydı açılır, kurum onaysız başlar, rol sonradan değişmez.
for (const [rol, kol] of [['izleyici'], ['sponsor'], ['kulup', 'kulupler'], ['federasyon', 'federasyonlar'], ['temsilci', 'ilTemsilcileri'], ['sporcu', 'sporcular']]) {
  const u = `kapi_${rol}`, zaman = { createdAt: serverTimestamp(), updatedAt: serverTimestamp() }, d = (y) => doc(kim(u), y);
  await dene(`${rol} kapısından hesap açılır`, true, () => setDoc(d(`users/${u}`), { uid: u, email: `${u}@x.com`, fullName: 'Deneme Kişi', role: rol, birthDate: '1990-01-01', ulke: 'TR',
    isMinor: false, consentStatus: 'not_required', parentEmail: null, consentToken: null, visibility: 'public', ...zaman }, { merge: true }));
  if (kol) await dene(`${rol} rol kaydı açılır`, true, () => setDoc(d(`${kol}/${u}`), { uid: u, fullName: 'Deneme Kişi', isMinor: false, visibility: 'public', ...zaman,
    ...(rol === 'sporcu' ? { dogumYili: '1990' } : { onayli: false }), ...(rol === 'temsilci' ? { ad: 'Deneme', soyad: 'Kişi' } : {}) }, { merge: true }));
  if (rol !== 'sporcu') await dene(`${rol} sporcuya dönemez`, false, () => setDoc(d(`users/${u}`), { role: 'sporcu' }, { merge: true }));
  if (kol && rol !== 'sporcu') await dene(`${rol} kendini onaylayamaz`, false, () => setDoc(d(`${kol}/${u}`), { onayli: true }, { merge: true }));
}

console.log(`${n - kaldi}/${n} geçti`);
process.exit(kaldi ? 1 : 0);
