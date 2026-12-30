// OTOMASYON SINAVI — functions/index.js'teki 6 otomatik görevi yerel veritabanında GERÇEKTEN çalıştırır; canlıya dokunmaz, internete çıkmaz.
//   firebase emulators:exec --only firestore --project demo-ysports "node --no-warnings ysports-mobile/scripts/otomasyonSinama.mjs"
process.env.TZ = 'UTC';   // Cloud Functions saati
import { registerHooks } from 'node:module';
const TAKLIT = new URL('./sunucuTaklit.mjs', import.meta.url).href;
registerHooks({ resolve: (ad, b, s) => (/^firebase-(admin|functions)(\/|$)/.test(ad) ? { url: TAKLIT, shortCircuit: true } : s(ad, b)) });
const { getFirestore } = await import('./sunucuTaklit.mjs');
const G = await import('../../functions/index.js');
const { dogrulamaKodu } = await import('../src/services/kartKurallari.js');
const db = getFirestore(), GUN = 864e5, once = (g) => new Date(Date.now() - g * GUN);
let n = 0; const kaldi = []; const ok = (ad, x, ne = '') => { n++; if (!x) kaldi.push(`${ad} ${typeof ne === 'string' ? ne : JSON.stringify(ne).slice(0, 300)}`); };
const oku = async (y) => (await db.doc(y).get()).data(), kur = (y, v) => db.doc(y).set(v);
const liste = async (y) => Object.fromEntries((await db.collection(y).get()).docs.map((d) => [d.id, d.data()]));
console.log = ((l) => (...a) => (/^(ajanlar|kesif|sosyal)/.test(a[0]) ? 0 : l(...a)))(console.log);

const S = (ek) => ({ ad: 'Örnek', soyad: 'S', sehir: 'İstanbul', sporDali: 'Judo', dogumYili: '2001', isMinor: false, visibility: 'public', createdAt: once(40), ...ek });
await kur('sporcular/buyuk', S({ fullName: 'Büyük Sporcu', telefon: '05320000000', kilo: 70 }));
await kur('sporcular/bekleyen', S({ fullName: 'Bekleyen Çocuk', isMinor: true, dogumYili: '2012', visibility: 'restricted', consentStatus: 'pending', createdAt: once(5) }));
await kur('sporcular/reddedilen', S({ fullName: 'Reddedilen Çocuk', isMinor: true, dogumYili: '2012', visibility: 'restricted', consentStatus: 'rejected', createdAt: once(9) }));
await kur('sporcular/sizan', S({ fullName: 'Onaysız Açık Çocuk', isMinor: true, dogumYili: '2012', visibility: 'public', consentStatus: 'pending', createdAt: once(1) }));
await kur('sporcular/eksik', S({ fullName: 'Eksik Profil', sporDali: '', sehir: '' }));
await kur('kulupler/k1', { kulupAdi: 'K', onayli: true }); await kur('kulupler/k2', { kulupAdi: 'Onaysız', onayli: false });
for (const k of ['k1', 'k2']) await kur(`kulupler/${k}/kesif/kriter`, { brans: 'Judo', il: 'İstanbul', esik: { sprint_10: '2,5' } });
await kur('ilTemsilcileri/t1', { il: 'İstanbul', fullName: 'Temsilci', onayli: true }); await kur('ilTemsilcileri/t2', { il: 'İstanbul', onayli: false });
await kur('pendingAthletes/p1', { fullName: 'Aday', il: 'İstanbul', createdAt: once(2) });
await kur('users/sp', { role: 'sponsor', fullName: 'Firma', sponsorTercih: { branslar: ['Judo'], iller: ['İstanbul'] } }); await kur('users/sp2', { role: 'sponsor', fullName: 'Tercihsiz' });
await kur('destekSorulari/q1', { uid: 'buyuk', soru: 'Şifremi unuttum, nasıl giriş yaparım?', createdAt: once(1) });
await kur('destekSorulari/q2', { uid: 'buyuk', soru: 'Sponsor paramı ne zaman alırım?', createdAt: once(1) });
await kur('defter/bozuk', { anahtar: 'bozuk', tarih: '2026-12-01', aciklama: 'x', satirlar: [{ hesap: '102', borc: 5, alacak: 0 }], at: once(1) });

// 1. Ölçüm yazılınca keşif özeti
await kur('sporcular/buyuk/performans/o1', { test: 'sprint_10', deger: 2.1, createdAt: once(1) });
await kur('sporcular/buyuk/performans/o2', { test: 'sprint_10', deger: 0.2, createdAt: once(1) });
await G.kesifOzetGuncelle({ params: { uid: 'buyuk' } });
ok('ölçüm özeti yazılır, imkânsız değer sayılmaz', (await oku('sporcular/buyuk')).kesifOzet?.sprint_10?.deger === 2.1);
await G.kesifOzetGuncelle({ params: { uid: 'silinmis' } }); ok('silinen sporcuda belge doğmaz', !(await db.doc('sporcular/silinmis').get()).exists);

// 2. Haftalık keşif listesi
await G.kesifHaftalik(); let h = (await oku('kulupler/k1/kesif/haftalik'))?.liste || [];
ok('haftalık listede yalnız uygun yetişkin', h.length === 1 && h[0].id === 'buyuk' && h[0].yeni, h);
ok('listede telefon ve kilo yok', !/0532|kilo/.test(JSON.stringify(h)));
ok('onaysız kulübe liste yazılmaz', !(await oku('kulupler/k2/kesif/haftalik')));
await G.kesifHaftalik(); h = (await oku('kulupler/k1/kesif/haftalik')).liste; ok('ikinci hafta aynı sporcu yeni sayılmaz', h[0]?.yeni === false);

// 3. Destek sorusu işareti
for (const q of ['q1', 'q2']) { const s = await db.doc(`destekSorulari/${q}`).get(); await G.destekSorusuGeldi({ data: { after: s } }); }
ok('soru cevapsız diye işaretlenir', (await oku('destekSorulari/q1')).cevaplandi === false);
await G.destekSorusuGeldi({ data: { after: undefined } });   // silinen soru patlatmamalı

// 4. Günlük ajanlar
await G.ajanlarGunluk(); let o = await liste('ajanOnerileri'); const A = (x) => Object.entries(o).filter(([, v]) => v.ajan === x);
ok('veli hatırlatması yalnız bekleyen çocuğa', o.kayit_veli_bekleyen && !o.kayit_veli_reddedilen, Object.keys(o));
ok('eksik profil hatırlatması', !!o.kayit_eksik_eksik);
ok('yalnız onaylı temsilciye görev', A('temsilci').length === 1 && A('temsilci')[0][1].veri.temsilci === 't1', A('temsilci'));
ok('aday temsilcinin görevinde', JSON.stringify(A('temsilci')).includes('Aday kaydını'));
ok('sponsor taslağında yalnız yetişkin', A('sponsor').length === 1 && A('sponsor')[0][1].veri.sporcular.map((x) => x.id).join() === 'buyuk', A('sponsor'));
ok('şifre sorusuna taslak, para sorusu yöneticiye', !!o.destek_q1?.veri.taslak && o.destek_q2?.veri.yoneticiyeSor === true, [o.destek_q1, o.destek_q2]);
ok('bozuk defter kaydı bildirilir', A('denetim').length === 1, A('denetim'));
ok('onaysız açık çocuk hukuk denetçisinde', A('hukuk').length === 1, A('hukuk'));
ok('hiçbir öneri kendiliğinden onaylanmaz', Object.values(o).every((x) => x.durum === 'bekliyor'));

// 5. Yönetici kararı işlenir, ertesi çalışmada ezilmez
const karar = async (id, durum, not = '') => { const r = db.doc(`ajanOnerileri/${id}`), b = await r.get(); await r.update({ durum, yoneticiNotu: not }); await G.ajanOnayIsle({ params: { id }, data: { before: b, after: await r.get() } }); };
const tid = A('temsilci')[0][0], sid = A('sponsor')[0][0];
await karar(tid, 'onaylandi', 'Bugün'); await karar('destek_q1', 'onaylandi'); await karar('destek_q2', 'reddedildi'); await karar(sid, 'onaylandi');
ok('onaylanan görev temsilcide', (await oku(`ilTemsilcileri/t1/gorevler/${tid}`))?.gorevler.length > 0);
ok('onaylanan cevap soruda', /Şifremi unuttum/.test((await oku('destekSorulari/q1')).cevap || ''));
ok('reddedilen soru cevapsız kalır', !(await oku('destekSorulari/q2')).cevap);
ok('sponsor onayı kimseye teklif yazmaz', !Object.keys(await liste('sponsorTeklifleri')).length);
await G.ajanlarGunluk(); const o2 = await liste('ajanOnerileri');
ok('ikinci çalışma öneri çoğaltmaz', Object.keys(o2).length === Object.keys(o).length, [Object.keys(o).length, Object.keys(o2).length]);
ok('ikinci çalışma kararı ezmez', o2[tid].durum === 'onaylandi' && o2.destek_q2.durum === 'reddedildi');

// 6. Ay başı pay raporu: İstanbul saatine göre ay
const gercek = Date.now; await kur('odemeler/ilk', { tutarKurus: 100000, createdAt: new Date('2026-11-30T21:30:00Z') });   // İstanbul 1 Aralık 00.30
await kur('odemeler/son', { tutarKurus: 1, createdAt: new Date('2026-12-31T21:30:00Z') });   // İstanbul 1 Ocak: gelecek ayın
Date.now = () => Date.parse('2027-01-01T03:00:00Z'); await G.ajanlarGunluk(); Date.now = gercek;
const rapor = (await oku('ajanOnerileri/muhasebe_rapor_2026-12'))?.veri;
ok('ay raporu İstanbul ayını sayar', rapor?.toplamKurus === 100000, rapor || 'rapor yok');
ok('pay toplamı ödemeye eşit', rapor && Object.values(rapor.paylar).reduce((a, b) => a + b, 0) === rapor.toplamKurus);

// 7. Sosyal hesap kontrolü (internet yerine sahte cevap)
const asil = globalThis.fetch; let cevap = 'iyi';
globalThis.fetch = async (u, ...r) => { if (!/googleapis\.com\/youtube|instagram|tiktok/.test(String(u))) return asil(u, ...r); if (cevap === 'cok') throw new Error('kopuk'); return { json: async () => ({ items: [{ snippet: { description: cevap === 'iyi' ? `Judo ${dogrulamaKodu('buyuk')}` : 'boş' }, statistics: { subscriberCount: '1200' } }] }) }; };
await db.doc('sporcular/buyuk').update({ sosyalVar: true, sosyal: { youtube: 'ornek' } });
const kontrol = async (c) => { cevap = c; await db.doc('sporcular/buyuk').update({ sosyalKontrolMs: 0 }); await G.sosyalGunluk(); return oku('sporcular/buyuk'); };
let k = await kontrol('iyi'); ok('kodu olan hesap doğrulanır', k.sosyalDogrulama?.youtube === true && k.sosyalTakipci?.youtube === 1200, k.sosyalDogrulama);
k = await kontrol('cok'); ok('okunamayan hesabın onayı düşmez', k.sosyalDogrulama?.youtube === true);
k = await kontrol('kodsuz'); ok('kod silinince onay düşer', k.sosyalDogrulama?.youtube === false);

for (const x of kaldi) console.log('KALDI', x);
console.log(`${n - kaldi.length}/${n} geçti`); process.exit(kaldi.length ? 1 : 0);
