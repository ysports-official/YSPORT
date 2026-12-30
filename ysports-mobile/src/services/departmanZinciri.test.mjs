// node src/services/departmanZinciri.test.mjs
// UÇTAN UCA: her kapıdan GERÇEK kayıt kodu (AuthService, GoogleAuth) bellekteki sahte veritabanıyla çalışır;
// çıkan kayıtlar sırayla otomasyon ajanlarından, bölüm denetçisinden ve baş denetçiden geçer. İnternete çıkmaz.
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const sahte = {
  'firebase/firestore': `const D = globalThis.DB;
    export const doc = (_, ...p) => p.join('/'), collection = doc, serverTimestamp = () => Date.now();
    export const getDoc = async (y) => ({ exists: () => D.has(y), data: () => D.get(y) });
    export const setDoc = async (y, v, o) => { D.set(y, { ...(o?.merge ? D.get(y) : {}), ...v }); };
    export const updateDoc = setDoc, query = 0, where = 0, getDocs = 0, limit = 0, writeBatch = 0, getFirestore = () => 0;`,
  'firebase/auth': `const O = globalThis.OTURUM;
    export const createUserWithEmailAndPassword = async (_, email) => ({ user: { uid: 'u_' + email, email } });
    export const signInWithEmailAndPassword = createUserWithEmailAndPassword, signInWithCredential = async () => ({ user: O.google });
    export const signOut = async () => {}, sendEmailVerification = signOut, sendPasswordResetEmail = signOut, updateProfile = signOut, reload = signOut;
    export const GoogleAuthProvider = { credential: () => 0 };`,
  './FirebaseConfig': 'export const auth = 0, db = 0, storage = 0; export default 0;',
  './HukukServisi': `import { hukukKontrol } from '${new URL('./hukukKapisi.js', import.meta.url)}'; export const hukukBak = (i, v) => { if (hukukKontrol(i, v).sonuc !== 'uygun') throw new Error('hukuk'); };`,
};
globalThis.DB = new Map(); globalThis.OTURUM = {};
registerHooks({
  resolve(ad, c, sonraki) {
    if (sahte[ad]) return { url: 'data:text/javascript,' + encodeURIComponent(sahte[ad]), shortCircuit: true };
    if (ad.startsWith('.') && !/\.(m?js|json)$/.test(ad)) { const u = new URL(ad + '.js', c.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, shortCircuit: true }; }
    return sonraki(ad, c);
  },
});
const { signUp, hesapProfiliniAc, isAccountActive, yasBilgisiVar } = await import('./AuthService.js');
const { ROL_ADI, acilacakRol, kapiSec } = await import('./girisRolu.js');
const { bolumDenetle, basDenetle } = await import('./bolumDenetimi.js');
const { kayitAjani, temsilciAjani, sponsorAjani, destekAjani } = await import('./ajanKurallari.js');
const { bugunIsleri } = await import('./bugunKurallari.js');
const { kapsamSuzgeci, KAPSAM } = await import('./kurumKapsami.js');

const KOL = { sporcu: 'sporcular', kulup: 'kulupler', federasyon: 'federasyonlar', temsilci: 'ilTemsilcileri' };
const kisi = (rol, ek) => signUp({ email: `${rol}@x.com`, password: '123456', fullName: 'Deneme Uzun Soyad', birthDate: '1990-01-01', role: rol, belgeOnayi: { consents: 'verildi' }, ...ek });

/* 1. Her kapı kendi hesabını açar; başka rolün kaydı oluşmaz. */
for (const rol of Object.keys(ROL_ADI)) {
  kapiSec(rol);
  assert.equal(acilacakRol(null), rol, 'kapıdan gelen rol unutuldu');
  const { uid } = await kisi(acilacakRol(null));
  const p = DB.get(`users/${uid}`);
  assert.equal(p.consents, 'verildi', 'kayıtta verilen KVKK onayı yazılmadı');
  assert.equal(p.role, rol); assert.ok(isAccountActive(p), `${rol} içeri giremiyor`);
  for (const [r, kol] of Object.entries(KOL)) assert.equal(DB.has(`${kol}/${uid}`), r === rol, `${rol} → ${kol}`);
  if (KOL[rol]) assert.ok(DB.get(`${KOL[rol]}/${uid}`).createdAt, `${rol}: kayıt tarihi yok, bekleme süresi ölçülemez`);
  if (KAPSAM[rol]) assert.equal(DB.get(`${KOL[rol]}/${uid}`).onayli, false, `${rol} yönetici onayı olmadan açıldı`);
}
assert.deepEqual([DB.get('ilTemsilcileri/u_temsilci@x.com').ad, DB.get('ilTemsilcileri/u_temsilci@x.com').soyad], ['Deneme Uzun', 'Soyad']);

/* 2. Yanlış kapı kayıttaki rolü değiştirmez; bilinmeyen rol tahmin edilmez. */
kapiSec('sporcu'); assert.equal(acilacakRol({ role: 'kulup' }, 'sponsor'), 'kulup');
for (const k of [null, 'admin', 'constructor']) { kapiSec(k); assert.equal(acilacakRol(null), null); }
await assert.rejects(hesapProfiliniAc({ uid: 'z', email: 'z@x.com', fullName: 'Z', birthDate: '1990-01-01' }), /Hesap türünü seç/);
assert.ok(!DB.has('users/z'));

/* 3. Çocuk veli onayı olmadan hiçbir rolde içeri giremez. */
const yil = new Date().getFullYear() - 16;
for (const rol of Object.keys(ROL_ADI)) {
  const { uid, consentToken } = await kisi(rol, { email: `c${rol}@x.com`, birthDate: `${yil}-01-01`, parentEmail: 'veli@x.com' });
  assert.equal(isAccountActive(DB.get(`users/${uid}`)), false, rol);
  assert.ok(!DB.get(`users/${uid}`).consents, 'çocuğun onayı velisinden önce yazıldı');
  assert.equal(DB.get(`parentalConsents/${consentToken}`).role, rol, 'veli yanlış sözleşmeyi görür');
}

/* 4. Google: daha önce veli olarak girmiş kişi de kayıtsızsa seçtiği rolle açılır; kayıtlının rolü ezilmez. */
const g = readFileSync(new URL('./GoogleAuth.js', import.meta.url), 'utf8');
assert.match(g, /const yeni = !\(await getDoc\(doc\(db, 'users', user\.uid\)\)\)\.exists\(\);/);
assert.match(g, /\.\.\.\(yeni \? \{ role: rol \} : \{\}\)/);

/* 5. Ekranlar kapıyı unutmaz ve yönlendirmeyi yalnız App.js yapar. */
const ekran = (a) => readFileSync(new URL(`../screens/${a}.js`, import.meta.url), 'utf8');
assert.match(ekran('RoleSelectScreen'), /kapiSec\(role\.key\)/);
assert.match(ekran('RegisterScreen'), /acilacakRol\(null, route\?\.params\?\.role\)/);
assert.doesNotMatch(ekran('RegisterScreen'), /role: 'sporcu'/);
assert.doesNotMatch(ekran('ProfilTamamlaScreen'), /\|\| 'sporcu'/);
for (const a of ['LoginScreen', 'RegisterScreen']) assert.doesNotMatch(ekran(a), /navigation\.replace\(/, a);
const app = readFileSync(new URL('../../App.js', import.meta.url), 'utf8');
assert.match(app, /if \(snap\.exists\(\)\) \{[^\n]*return; \}\s*if \(snap\.metadata\.fromCache\) \{ setOkunamadi\(true\); return; \}/, 'internetsiz açılışta "hesap yok" sanılır');
assert.match(app, /sunucudanOku\(snap\.ref\)/, 'geç gelen eski "kayıt yok" cevabına inanılır, yeni kayıt doğum tarihi ekranında takılır');
assert.equal(yasBilgisiVar(null), false);

/* 6. Zincir: kayıt → kayıt ajanı → yönetici onayı → panel → temsilci ajanı → sponsor ajanı → destek → denetçiler. */
const GUN = 864e5, simdi = Date.now() + 5 * GUN;
const kol = (ad) => [...DB].filter(([y]) => y.startsWith(ad + '/')).map(([y, v]) => [y.split('/')[1], v]);
const sp = 'sporcular/u_sporcu@x.com', te = 'ilTemsilcileri/u_temsilci@x.com', ku = 'kulupler/u_kulup@x.com', fe = 'federasyonlar/u_federasyon@x.com';
assert.ok(kayitAjani(kol('sporcular'), simdi).some((o) => o.veri.sporcu === 'u_sporcu@x.com' && o.veri.eksik.length === 2), 'eksik profil hatırlatılmadı');
assert.ok(kayitAjani(kol('sporcular'), simdi).some((o) => o.anahtar.startsWith('kayit_veli_u_csporcu')), 'bekleyen veli hatırlatılmadı');
Object.assign(DB.get(sp), { sporDali: 'Judo', sehir: 'Samsun', kulup: 'Deneme SK', isMinor: false });
Object.assign(DB.get(te), { il: 'Samsun' }); Object.assign(DB.get(ku), { kulupAdi: 'Deneme SK', sehir: 'Samsun' }); Object.assign(DB.get(fe), { fedAdi: 'Deneme', sporDali: 'Judo' });

const denet = () => bolumDenetle({
  simdi, sporcular: kol('sporcular').filter(([, s]) => s.visibility === 'public').map(([id, s]) => ({ id, ...s })),
  ozetler: kol('users').map(([id, u]) => ({ id, cocuk: u.isMinor, onay: u.consentStatus })), videolar: [], gonderiler: [], sikayetler: [], teklifler: [],
  ...Object.fromEntries([['kulupler', 'kulupler', 'kulupAdi', 'sehir'], ['federasyonlar', 'federasyonlar', 'fedAdi', 'sporDali'], ['temsilciler', 'ilTemsilcileri', 'fullName', 'il']]
    .map(([a, k, ad, yer]) => [a, kol(k).filter(([id]) => !id.startsWith('u_c')).map(([id, v]) => ({ id, ad: v[ad], yer: v[yer], onayli: v.onayli, atMs: v.createdAt }))])),
});
const bekleyen = denet().filter((b) => b.kod === 'KURUM_BEKLIYOR');
assert.equal(bekleyen.length, 3, 'beş gündür bekleyen üç kurum yöneticiye görünmüyor');
assert.equal(temsilciAjani(kol('ilTemsilcileri'), kol('sporcular'), {}, simdi).length, 0, 'onaysız temsilciye görev yazıldı');
for (const [rol, y] of [['kulup', ku], ['federasyon', fe], ['temsilci', te]]) {
  assert.equal(kapsamSuzgeci(rol, DB.get(y)).length, 0, `${rol} onaysızken sporcu görüyor`);
  assert.ok(bugunIsleri({ role: rol, kurum: DB.get(y) }).some((i) => i.id === 'onay'));
  DB.get(y).onayli = true;                                   // yönetici onayladı
  assert.ok(kapsamSuzgeci(rol, DB.get(y)).some(([a, d]) => DB.get(sp)[a] === d), `${rol} onaylı ama sporcusunu göremiyor`);
  assert.ok(!bugunIsleri({ role: rol, kurum: DB.get(y) }).some((i) => ['onay', 'bilgi'].includes(i.id)));
}
const [gorev] = temsilciAjani(kol('ilTemsilcileri'), kol('sporcular'), {}, simdi);
assert.deepEqual(gorev.veri.gorevler.map((x) => x.sporcu), ['u_sporcu@x.com'], 'yalnız yetişkin, kendi ilindeki sporcu');
const ada = (ek) => temsilciAjani([['t', { il: 'Samsun', onayli: true }]], [], {}, simdi, [['a1', { ad: 'Aday', soyad: 'Bir', il: 'Samsun', ...ek }]]).length;
assert.deepEqual([ada({ durum: 'bekliyor' }), ada({}), ada({ durum: 'onaylandi' }), ada({ il: 'Ordu' })], [1, 1, 0, 0], 'kulübün eklediği aday temsilciye görev olmuyor');
assert.match(readFileSync(new URL('../../../functions/index.js', import.meta.url), 'utf8'), /collection\('pendingAthletes'\)[\s\S]*temsilciAjani\([^)]*adaylar\)/);
const [teklif] = sponsorAjani([['u_sponsor@x.com', { firmaAdi: 'Firma', branslar: ['Judo'] }]], kol('sporcular'));
assert.deepEqual(teklif.veri.sporcular.map((x) => x.id), ['u_sporcu@x.com'], 'sponsora çocuk ya da yanlış sporcu gitti');
assert.equal(destekAjani('s1', 'Param ne zaman yatar?').veri.yoneticiyeSor, true);
assert.deepEqual(denet().filter((b) => b.kod !== 'HESAP_BOZUK'), [], 'temiz zincirde denetçi yanlış alarm veriyor');

/* 7. Her bölümün sorunu baş denetçiye ulaşır; okunamayan bölüm varken "sorun yok" denmez. */
const bolumler = ['Muhasebe', 'Hukuk', 'Ajanlar', 'Büyüme', 'Sponsor bulma', 'Federasyon ilişkileri', 'İl temsilcisi desteği', 'Yazım'];
const bas = readFileSync(new URL('../components/BasDenetim.js', import.meta.url), 'utf8');
assert.doesNotMatch(bas, /\|\| Date\.now\(\)/, 'tarihsiz kayıt bugünkü sanılır, gecikme görünmez');
for (const ad of bolumler) {
  assert.ok(bas.includes(`ad: '${ad}'`), `${ad} baş denetçiye bağlı değil`);
  const l = (x) => bolumler.map((a) => ({ ad: a, bulgular: [], ...(a === ad && x) }));
  assert.equal(basDenetle(l({ bulgular: [{ kod: 'X', seviye: 'hata', baslik: 'x', nerede: 'y' }] })).isler[0].bolumAdi, ad);
  assert.notEqual(basDenetle(l({ okunamadi: true })).seviye, 'iyi');
}
assert.equal(basDenetle(bolumler.map((ad) => ({ ad, bulgular: [] }))).seviye, 'iyi');
console.log(`OK — ${Object.keys(ROL_ADI).length} kapı, kayıttan baş denetçiye zincir ve ${bolumler.length} bölüm bağlı`);
