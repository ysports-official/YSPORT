// ZİNCİR — her dalda: kulüp aday ekler → il temsilcisi onaylar → sporcu hesabını açar → üç kurum onu ilçe ilçe görür → duyuru ve hedef sporcuya ulaşır.
// tamSinama.mjs çağırır (yerel emülatör, sahte sporcular). Ekranların kullandığı gerçek servis ve kural dosyalarıyla.
import { addDoc, getDoc as tekOku, getDocsFromServer, limit, orderBy, query, serverTimestamp, setDoc, updateDoc, where } from 'firebase/firestore';
import { ILCELER } from '../src/data/ilceler.js';
import { ILCE_YOK, ilcelereBol } from '../src/services/ilceListesi.js';
import { kapsamSuzgeci } from '../src/services/kurumKapsami.js';
import { federasyonIsleri, hesapAcmayan, kulupIsleri } from '../src/services/kurumAjani.js';
import { ilKulupleri } from '../src/services/ilKulupleri.js';
import { adayBekliyor } from '../src/services/bugunKurallari.js';
import { duyuruBildirimleri } from '../src/services/bildirimKurallari.js';
import { duyurulariOku } from '../src/services/DuyuruServisi.js';
import { hedefGonder, hedefYapildi, hedefleriOku } from '../src/services/YolServisi.js';
import { hukukKontrol } from '../src/services/hukukKapisi.js';

export async function zincir({ DAL, D, K, izin, red, ok, hepsi, olarak, kur, bugun, agli, bolum }) {
  // FromServer: bağlantı yokken getDocs hata vermeden boş liste döndürür, test onu "kayıt yok" sanırdı.
  const getDocs = (q) => agli(() => getDocsFromServer(q)), getDoc = (r) => agli(() => tekOku(r));
  const komsu = (d, n = 1) => DAL[(d.i + n) % DAL.length];
  const veri = (s) => s.docs.map((x) => ({ id: x.id, ...x.data() }));
  const kayit = async (uid, d, ek) => {
    await izin(`${d.s.name} ${uid} hesap`, () => setDoc(D(uid, `users/${uid}`), { role: 'sporcu', isMinor: false, birthDate: '2001-05-05', visibility: 'public', consentStatus: 'not_required' }));
    await izin(`${d.s.name} ${uid} kart`, () => setDoc(D(uid, `sporcular/${uid}`), { fullName: `Zincir ${uid}`, sehir: d.il, sporDali: d.s.name, kulup: null, cinsiyet: 'Erkek', dogumYili: '2001', isMinor: false, visibility: 'public', createdAt: serverTimestamp(), ...ek }));
  };
  for (const d of DAL) Object.assign(d, { k2: `kk${d.i}`, kulup2: `${d.s.name} İkinci ${d.i}`, ilce: ILCELER[d.il][0], ilce2: ILCELER[d.il][1], aday: `z${d.i}`, yalniz: `y_${d.i}`, uzak: `u${d.i}` });

  bolum('Aday zinciri');
  await hepsi(DAL, async (d) => {
    await kur(`kulupler/${d.k2}`, { kulupAdi: d.kulup2, sehir: d.il, onayli: true });
    const isler = async () => kulupIsleri({ kulup: (await getDoc(D(d.k, `kulupler/${d.k}`))).data(), sporcular: [{}] }).map((x) => x.kod);
    ok(`${d.s.name}: kulübe ilçesi sorulur`, (await isler()).includes('ILCE'));
    for (const [u, ilce] of [[d.k, d.ilce], [d.k2, d.ilce2]]) await izin(`${d.s.name} kulüp ilçesini yazar`, () => setDoc(D(u, `kulupler/${u}`), { ilce }, { merge: true }));
    ok(`${d.s.name}: ilçe yazılınca iş kapanır, onay düşmez`, !(await isler()).includes('ILCE') && (await getDoc(D(d.k, `kulupler/${d.k}`))).data().onayli === true);
    await red(`${d.s.name}: kulüp başka kulübün ilçesini yazamaz`, () => setDoc(D(d.k2, `kulupler/${d.k}`), { ilce: d.ilce2 }, { merge: true }));

    ok('izinsiz aday hukuk kapısında durur', hukukKontrol('aday', { kurumOnayli: true, haberVar: false }).sonuc !== 'uygun' && hukukKontrol('aday', { kurumOnayli: true, haberVar: true }).sonuc === 'uygun');
    const a = await izin(`${d.s.name} kulüp aday ekler`, () => addDoc(K(d.k, 'pendingAthletes'), { ad: 'Zincir', soyad: d.aday, sporDali: d.s.name, dogumYili: '2001', kulup: d.kulup, il: d.il, ekleyenKulup: d.k, durum: 'bekliyor', createdAt: serverTimestamp() }));
    const kuyruk = async () => veri(await getDocs(query(K(d.t, 'pendingAthletes'), where('il', '==', d.il), orderBy('createdAt', 'desc'), limit(300)))).filter(adayBekliyor);
    ok(`${d.il}: aday temsilcinin kuyruğunda`, (await kuyruk()).map((x) => x.id).join() === a.id);
    await red(`${d.il}: başka ilin temsilcisi adayı göremez`, () => getDoc(D(komsu(d).t, `pendingAthletes/${a.id}`)));
    await red(`${d.il}: başka ilin temsilcisi onaylayamaz`, () => updateDoc(D(komsu(d).t, `pendingAthletes/${a.id}`), { durum: 'onaylandi', kararVeren: komsu(d).t }));
    await red(`${d.s.name}: kulüp kendi adayını onaylayamaz`, () => updateDoc(D(d.k, `pendingAthletes/${a.id}`), { durum: 'onaylandi', kararVeren: d.k }));
    await izin(`${d.il}: temsilci onaylar`, () => setDoc(D(d.t, `pendingAthletes/${a.id}`), { durum: 'onaylandi', kararVeren: d.t, kararTarihi: serverTimestamp() }, { merge: true }));
    ok(`${d.il}: kuyruk boşalır`, !(await kuyruk()).length);
    const benim = async () => hesapAcmayan(veri(await getDocs(query(K(d.k, 'pendingAthletes'), where('ekleyenKulup', '==', d.k), limit(300)))), veri(await getDocs(query(K(d.k, 'sporcular'), where('kulup', '==', d.kulup), limit(300))))).length;
    ok(`${d.s.name}: kulüp, hesabını açmayan adayı görür`, await benim() === 1);
    await kayit(d.aday, d, { kulup: d.kulup });
    ok(`${d.s.name}: sporcu hesabını açınca aday kapanır`, await benim() === 0);
    await kayit(`w${d.i}`, d, { kulup: d.kulup2 });
    await kayit(d.yalniz, d, {});
    await kayit(d.uzak, d, { sehir: komsu(d).il, kulup: komsu(d).kulup });   // aynı dal, başka il, oranın kulübü
  });

  bolum('İlçe ilçe liste');
  const oku = async (uid, rol, kol) => {
    const kurum = (await getDoc(D(uid, `${kol}/${uid}`))).data();
    const l = [...new Map((await Promise.all(kapsamSuzgeci(rol, kurum).map(([a, v]) => getDocs(query(K(uid, 'sporcular'), where(a, '==', v), limit(500)))))).flatMap(veri).map((s) => [s.id, s])).values()];
    const kulupler = rol === 'kulup' ? [kurum] : await agli(() => ilKulupleri(l));
    return ilcelereBol(l, kulupler).map((g) => [g.baslik, g.data.map((s) => s.id).sort().join()]);
  };
  const ayni = (ad, x, y) => ok(`${ad}: ${JSON.stringify(x)} beklenen ${JSON.stringify(y)}`, JSON.stringify(x) === JSON.stringify(y));
  const idler = (...l) => l.sort().join();
  for (const d of DAL) await olarak(d.f, async () => {
    const g = komsu(d, DAL.length - 1), o = komsu(d);   // g'nin uzak sporcusu d'nin ilinde
    ayni(`${d.il} temsilcisi`, await oku(d.t, 'temsilci', 'ilTemsilcileri'), [[d.ilce, idler(d.a, d.c, d.aday, g.uzak)], [d.ilce2, `w${d.i}`], [ILCE_YOK, d.yalniz]]);
    ayni(`${d.s.name} kulübü`, await oku(d.k, 'kulup', 'kulupler'), [[d.ilce, idler(d.a, d.c, d.aday, g.uzak)]]);
    ayni(`${d.s.name} ikinci kulüp`, await oku(d.k2, 'kulup', 'kulupler'), [[d.ilce2, `w${d.i}`]]);
    const kendi = [[`${d.il} · ${d.ilce}`, idler(d.a, d.c, d.aday)], [`${d.il} · ${d.ilce2}`, `w${d.i}`], [`${d.il} · ${ILCE_YOK}`, d.yalniz]], uzak = [[`${o.il} · ${o.ilce}`, d.uzak]];
    ayni(`${d.s.name} federasyonu`, await oku(d.f, 'federasyon', 'federasyonlar'), d.il.localeCompare(o.il, 'tr') < 0 ? [...kendi, ...uzak] : [...uzak, ...kendi]);
  });

  bolum('Bilgilendirme');
  await hepsi(DAL, async (d) => {   // kayıt biçimi panellerdekiyle aynı
    const at = serverTimestamp();
    await izin(`${d.s.name} kulüp duyurusu`, () => addDoc(K(d.k, 'duyurular'), { baslik: 'Antrenman', metin: `kulüp ${d.i}`, kulup: d.kulup, kulupUid: d.k, createdAt: at }));
    await izin(`${d.il} temsilci duyurusu`, () => addDoc(K(d.t, 'duyurular'), { text: `il ${d.i}`, scope: 'il', il: d.il, createdBy: d.t, createdAt: at }));
    await izin(`${d.s.name} federasyon duyurusu`, () => addDoc(K(d.f, 'duyurular'), { fedUid: d.f, federasyon: `${d.s.name} Federasyonu`, sporDali: d.s.name, metin: `dal ${d.i}`, createdAt: at }));
    await red(`${d.s.name}: sporcu duyuru yapamaz`, () => addDoc(K(d.a, 'duyurular'), { createdBy: d.a, scope: 'il', il: d.il, text: 'x' }));
  });
  for (const d of DAL) for (const [uid, bekle] of [[d.aday, [`kulüp ${d.i}`, `il ${d.i}`, `dal ${d.i}`]], [d.yalniz, [`il ${d.i}`, `dal ${d.i}`]], [d.uzak, [`kulüp ${komsu(d).i}`, `il ${komsu(d).i}`, `dal ${d.i}`]]]) await olarak(uid, async () => {
    const s = (await getDoc(D(uid, `sporcular/${uid}`))).data(), kim = { kulup: s.kulup, il: s.sehir, dal: s.sporDali };
    const l = duyuruBildirimleri(await agli(() => duyurulariOku(kim)), kim).map((x) => x.alt.split('\n').at(-1));
    ayni(`${d.s.name} ${uid} yalnız kendi duyuruları`, l.sort(), bekle.sort());
  });

  bolum('Hedef ve lisans');
  await hepsi(DAL, async (d) => {
    ok(`${d.s.name}: federasyona lisans işi çıkar`, federasyonIsleri({ sporcular: [{ sporDali: d.s.name }], duyurular: [] }).some((x) => x.kod === 'LISANS'));
    const r = await izin(`${d.s.name} lisans kaydı`, () => addDoc(K(d.f, 'lisanslar'), { fedUid: d.f, sporcuAdi: 'Zincir', lisansNo: `Z${d.i}`, createdAt: serverTimestamp() }));
    await red(`${d.s.name}: lisans kaydını başka federasyon göremez`, () => getDoc(D(komsu(d).f, `lisanslar/${r.id}`)));
    await red(`${d.s.name}: kulüp lisans veremez`, () => addDoc(K(d.k, 'lisanslar'), { fedUid: d.k, sporcuAdi: 'x', lisansNo: '1' }));
  });
  for (const d of DAL) {
    for (const [uid, rol, konu] of [[d.k, 'kulup', 'surat'], [d.t, 'temsilci', 'olcum'], [d.f, 'federasyon', 'lisans']]) await olarak(uid, async () => {
      const ilk = await hedefGonder([d.aday], konu, rol, uid, bugun), iki = await hedefGonder([d.aday], konu, rol, uid, bugun);
      ok(`${d.s.name}: ${rol} hedefi gider, ikinci kez gitmez`, ilk.giden === 1 && iki.once === 1 && !ilk.hata && !iki.hata);
    });
    await olarak(komsu(d).f, async () => ok(`${d.s.name}: başka federasyon hedef veremez`, (await hedefGonder([d.aday], 'lisans', 'federasyon', komsu(d).f, bugun)).giden === 0));
    await olarak(d.aday, async () => {
      const h = await hedefleriOku(d.aday);
      ok(`${d.s.name}: sporcu üç hedefi görür`, h.map((x) => x.kimden).sort().join() === 'federasyon,kulup,temsilci');
      for (const x of h) await izin(`${d.s.name}: sporcu hedefi yapar`, () => hedefYapildi(d.aday, x.id));
      ok(`${d.s.name}: hedefler kapanır`, (await hedefleriOku(d.aday)).every((x) => x.durum === 'yapildi'));
    });
  }

  /* 81 il temsilcisinin HEPSİ, 973 ilçenin HEPSİ: her ilçede bir kulüp ve bir sporcu, dallar sırayla. */
  bolum('81 il temsilcisi');
  const IL = Object.keys(ILCELER).map((il, j) => ({ il, t: `T${j}`, ilceler: ILCELER[il] })), yerler = [];
  IL.forEach((x, j) => x.ilceler.forEach((ilce, n) => yerler.push({ il: x.il, ilce, k: `ik${j}_${n}`, s: `is${j}_${n}`, ad: `${ilce} ${x.il} Spor`, dal: DAL[yerler.length % DAL.length] })));
  ok('81 il ve 973 ilçe', IL.length === 81 && yerler.length === 973);
  await hepsi(IL, (x) => kur(`ilTemsilcileri/${x.t}`, { il: x.il, onayli: true }), 40);
  await hepsi(yerler, (y) => Promise.all([kur(`kulupler/${y.k}`, { kulupAdi: y.ad, sehir: y.il, ilce: y.ilce, onayli: true }),
    kur(`sporcular/${y.s}`, { fullName: `Sporcu ${y.s}`, sehir: y.il, sporDali: y.dal.s.name, kulup: y.ad, isMinor: false, visibility: 'public', createdAt: serverTimestamp() })]), 40);
  const yeri = (l) => new Map(l.flatMap(([b, ids]) => ids.split(',').map((i) => [i, b])));
  await hepsi(IL, async (x) => {
    const j = IL.indexOf(x);
    await olarak(x.t, () => 0);
    const l = await oku(x.t, 'temsilci', 'ilTemsilcileri'), m = yeri(l), b = l.map((g) => g[0]).filter((a) => a !== ILCE_YOK);
    ayni(`${x.il}: bütün ilçeler başlık`, b, [...x.ilceler].sort((a, c) => a.localeCompare(c, 'tr')));
    ok(`${x.il}: her sporcu kendi ilçesinde`, x.ilceler.every((ilce, n) => m.get(`is${j}_${n}`) === ilce));
    ok(`${x.il}: başka ilin sporcusu yok`, ![...m.keys()].some((i) => /^is/.test(i) && !i.startsWith(`is${j}_`)));
    const o = IL[(j + 1) % 81];
    await red(`${x.il}: ${o.il} listesi kapalı`, () => getDocs(query(K(x.t, 'sporcular'), where('sehir', '==', o.il), limit(5))));
    const a = await izin(`${x.il}: aday eklenir`, () => addDoc(K(`ik${j}_0`, 'pendingAthletes'), { ad: 'İl', soyad: x.il, sporDali: 'Judo', kulup: 'x', il: x.il, ekleyenKulup: `ik${j}_0`, durum: 'bekliyor', createdAt: serverTimestamp() }));
    const kuyruk = async () => veri(await getDocs(query(K(x.t, 'pendingAthletes'), where('il', '==', x.il), orderBy('createdAt', 'desc'), limit(300)))).filter(adayBekliyor).map((y) => y.id).join();
    ok(`${x.il}: aday kuyrukta`, await kuyruk() === a.id);
    await red(`${x.il}: komşu temsilci onaylayamaz`, () => updateDoc(D(o.t, `pendingAthletes/${a.id}`), { durum: 'onaylandi', kararVeren: o.t }));
    await izin(`${x.il}: temsilci onaylar`, () => updateDoc(D(x.t, `pendingAthletes/${a.id}`), { durum: 'onaylandi', kararVeren: x.t, kararTarihi: serverTimestamp() }));
    ok(`${x.il}: kuyruk boşalır`, await kuyruk() === '');
    await izin(`${x.il}: duyuru`, () => addDoc(K(x.t, 'duyurular'), { text: `ilden ${x.il}`, scope: 'il', il: x.il, createdBy: x.t, createdAt: serverTimestamp() }));
  }, 1);
  for (const [j, x] of IL.entries()) await olarak(`is${j}_0`, async () => {
    const l = duyuruBildirimleri(await agli(() => duyurulariOku({ il: x.il })), { il: x.il }).map((y) => y.alt).filter((y) => y.startsWith('ilden'));
    ayni(`${x.il}: sporcu yalnız kendi ilinin duyurusunu alır`, l, [`ilden ${x.il}`]);
  });
  for (const d of DAL) await olarak(d.f, async () => {
    const m = yeri(await oku(d.f, 'federasyon', 'federasyonlar')), b = yerler.filter((y) => y.dal === d);
    ok(`${d.s.name} federasyonu: ülkedeki ${b.length} sporcusu doğru il ve ilçede`, b.length > 0 && b.every((y) => m.get(y.s) === `${y.il} · ${y.ilce}`) && [...m.keys()].filter((i) => /^is/.test(i)).length === b.length);
  });
}
