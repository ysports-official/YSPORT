/**
 * Y SPORTS — günlük sosyal medya kontrolü (Cloud Functions v2, zamanlanmış)
 *
 * Her gün 04:00 (İstanbul) çalışır. Sosyal hesabı girilmiş her sporcu için:
 *   YouTube  → Data API v3 (anahtar: secret YOUTUBE_API_KEY) — şimdi çalışır
 *   Instagram/TikTok → sporcu OAuth ile bağlayınca `sosyalBaglanti/{ag}` altındaki
 *                      erişim anahtarıyla okunur (uygulama incelemesi gerekiyor)
 * Biyografide doğrulama kodu varsa sosyalDogrulama.<ag> = true, silinmişse false.
 * Takipçi sayısı `sosyalGecmis` alt koleksiyonuna günlük satır olarak eklenir.
 *
 * NOT: sosyalKontrol.js ve kartKurallari.js uygulamadakiyle AYNI dosyadır
 * (ysports-mobile/src/services). Eşitliği dizinler testi denetler.
 * Yayınlamak için Firebase Blaze planı gerekir: firebase deploy --only functions
 */
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { onDocumentWritten, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { gunlukSonuc, kontrolZamaniMi } from './sosyalKontrol.js';
import { dogrulamaKodu } from './kartKurallari.js';
import { kayitAjani, temsilciAjani, destekAjani, sponsorAjani, muhasebeAjani, oneri } from './ajanKurallari.js';
import { denetle } from './denetimAjani.js';
import { hukukDenetle } from './hukukAjani.js';
import { kesifOzeti, kesifSorgusu, haftalikListe, kriterTemizle } from './kesifKurallari.js';

initializeApp();
const db = getFirestore();
const YOUTUBE_API_KEY = defineSecret('YOUTUBE_API_KEY');

async function youtubeOku(kullanici, anahtar) {
  const u = `https://www.googleapis.com/youtube/v3/channels?part=snippet,statistics&forHandle=${encodeURIComponent('@' + kullanici)}&key=${anahtar}`;
  const j = await (await fetch(u)).json();
  const c = j.items?.[0];
  if (!c) return null;
  return { bio: c.snippet?.description ?? '', takipci: Number(c.statistics?.subscriberCount ?? NaN) };
}

async function instagramOku(token) {
  const j = await (await fetch(`https://graph.instagram.com/me?fields=biography,followers_count&access_token=${token}`)).json();
  return j.error ? null : { bio: j.biography ?? '', takipci: j.followers_count };
}

async function tiktokOku(token) {
  const r = await fetch('https://open.tiktokapis.com/v2/user/info/?fields=bio_description,follower_count', { headers: { Authorization: `Bearer ${token}` } });
  const d = (await r.json()).data?.user;
  return d ? { bio: d.bio_description ?? '', takipci: d.follower_count } : null;
}

export const sosyalGunluk = onSchedule(
  { schedule: '0 4 * * *', timeZone: 'Europe/Istanbul', secrets: [YOUTUBE_API_KEY], timeoutSeconds: 540 },
  async () => {
    const simdi = Date.now();
    const snap = await db.collection('sporcular').where('sosyalVar', '==', true).get();
    let n = 0;
    for (const s of snap.docs) {
      const k = s.data();
      if (!kontrolZamaniMi(k.sosyalKontrolMs, simdi)) continue;
      const kod = dogrulamaKodu(s.id);
      const baglanti = (await db.doc(`sporcular/${s.id}/ozel/sosyalBaglanti`).get()).data() || {};
      const guncelle = { sosyalKontrolMs: simdi };
      for (const ag of ['youtube', 'instagram', 'tiktok']) {
        const kullanici = k.sosyal?.[ag];
        if (!kullanici) continue;
        let veri = null;
        try {
          if (ag === 'youtube') veri = await youtubeOku(kullanici, YOUTUBE_API_KEY.value());
          if (ag === 'instagram' && baglanti.instagram) veri = await instagramOku(baglanti.instagram);
          if (ag === 'tiktok' && baglanti.tiktok) veri = await tiktokOku(baglanti.tiktok);
        } catch (_) { veri = null; }
        if (!veri) continue;   // okunamayan hesabın durumu DEĞİŞMEZ
        const r = gunlukSonuc({ ag, ...veri, oncekiTakipci: k.sosyalTakipci?.[ag], kod, simdiMs: simdi });
        guncelle[`sosyalDogrulama.${ag}`] = r.dogrulandi;
        if (r.takipci !== null) guncelle[`sosyalTakipci.${ag}`] = r.takipci;
        if (r.supheli) guncelle[`sosyalSupheli.${ag}`] = true;
        await db.collection(`sporcular/${s.id}/sosyalGecmis`).add({ ...r, at: FieldValue.serverTimestamp() });
      }
      await s.ref.update(guncelle);
      n++;
    }
    console.log(`sosyalGunluk: ${n} sporcu kontrol edildi`);
  },
);

/* ─── KEŞİF AJANI ───────────────────────────────────────────────
 * kesifOzet: sporcunun performans kayıtlarından en iyi sprint/CMJ değerleri. Sporcu bu alanı YAZAMAZ
 * (firestore.rules → korunanAlanlar); yalnız bu fonksiyon yazar.
 * kesifHaftalik: her pazartesi 07:00, kriter kaydetmiş her ONAYLI kulübe "uygun sporcular" listesi
 * (kulupler/{uid}/kesif/haftalik). Görünürlük ve 18 yaş altı veli onayı sponsor kuralının aynısı. */
export const kesifOzetGuncelle = onDocumentWritten('sporcular/{uid}/performans/{id}', async (e) => {
  const uid = e.params.uid;
  const snap = await db.collection(`sporcular/${uid}/performans`).limit(500).get();
  const ozet = kesifOzeti(snap.docs.map((d) => d.data()));
  const ref = db.doc(`sporcular/${uid}`);
  if ((await ref.get()).exists) await ref.update({ kesifOzet: ozet });
});

export const kesifHaftalik = onSchedule(
  { schedule: '0 7 * * 1', timeZone: 'Europe/Istanbul', timeoutSeconds: 540 },
  async () => {
    const kulupler = await db.collection('kulupler').where('onayli', '==', true).get();
    let n = 0;
    for (const k of kulupler.docs) {
      const kd = (await db.doc(`kulupler/${k.id}/kesif/kriter`).get()).data();
      if (!kd) continue;
      const kriter = kriterTemizle(kd);
      let q = db.collection('sporcular');
      for (const [a, op, v] of kesifSorgusu(kriter)) q = q.where(a, op, v);
      const kayit = (await q.limit(500).get()).docs.map((d) => [d.id, d.data()]);
      const onceki = (await db.doc(`kulupler/${k.id}/kesif/haftalik`).get()).data()?.liste?.map((c) => c.id) || [];
      const liste = haftalikListe(kayit, kriter, onceki);
      await db.doc(`kulupler/${k.id}/kesif/haftalik`).set({ liste, kriter, at: FieldValue.serverTimestamp() });
      n++;
    }
    console.log(`kesifHaftalik: ${n} kulübe liste yazıldı`);
  },
);

/* ─── OTOMASYON AJANLARI ────────────────────────────────────────
 * Her gün 06:00: öneriler ajanOnerileri/{anahtar} olarak "bekliyor" yazılır. Var olan öneri EZİLMEZ
 * (yöneticinin kararı korunur). Ayın 1'inde önceki ayın pay raporu. Para hareketi YOK. */
const yaz = async (l) => {
  let n = 0;
  for (const o of l) {
    try { await db.doc(`ajanOnerileri/${o.anahtar}`).create({ ...o, at: FieldValue.serverTimestamp() }); n++; }
    catch (e) { if (e.code !== 6) throw e; }   // 6 = ALREADY_EXISTS
  }
  return n;
};
const ikili = (snap) => snap.docs.map((d) => [d.id, d.data()]);

export const ajanlarGunluk = onSchedule(
  { schedule: '0 6 * * *', timeZone: 'Europe/Istanbul', timeoutSeconds: 540 },
  async () => {
    const simdi = Date.now();
    const sporcular = ikili(await db.collection('sporcular').limit(5000).get());
    const sonOlcum = {};
    for (const d of (await db.collectionGroup('performans').orderBy('createdAt', 'desc').limit(5000).get()).docs) {
      const uid = d.ref.parent.parent.id, t = d.data().createdAt?.toMillis?.() || 0;
      if (!(sonOlcum[uid] > t)) sonOlcum[uid] = t;
    }
    const temsilciler = ikili(await db.collection('ilTemsilcileri').where('onayli', '==', true).get());
    const adaylar = ikili(await db.collection('pendingAthletes').limit(2000).get());
    const sponsorlar = ikili(await db.collection('users').where('role', '==', 'sponsor').limit(500).get())
      .map(([id, u]) => [id, { firmaAdi: u.fullName, ...(u.sponsorTercih || {}) }]);
    const sorular = ikili(await db.collection('destekSorulari').where('cevaplandi', '==', false).limit(200).get());
    const l = [
      ...kayitAjani(sporcular, simdi),
      ...temsilciAjani(temsilciler, sporcular, sonOlcum, simdi, adaylar),
      ...sponsorAjani(sponsorlar, sporcular),
      ...sorular.map(([id, q]) => destekAjani(id, q.soru)),
    ];
    // Denetçi: hata ve uyarı varsa günde bir özet. Ayrıntısı Yönetici paneli → Muhasebe'de.
    const gunu = (d) => d.toLocaleDateString('sv-SE', { timeZone: 'Europe/Istanbul' });
    const [defter, anlasmalar, olaylar, dokumler, eslesmeler, kapanislar] = await Promise.all(['defter', 'anlasmalar', 'anlasmaOlaylari', 'bankaDokumleri', 'bankaEslesme', 'ayKapanis'].map(async (ad) =>
      (await db.collection(ad).get()).docs.map((d) => ({ ...d.data(), id: d.id, giris: gunu(d.data().at?.toDate?.() || new Date(simdi)) }))));
    const bulgu = denetle({ defter, anlasmalar, olaylar, dokumler, eslesmeler, kapanislar, bugun: gunu(new Date(simdi)) }).filter((b) => b.seviye !== 'bilgi');
    if (bulgu.length) l.push(oneri('denetim', gunu(new Date(simdi)), `Denetçi: ${bulgu.length} bulgu`, bulgu.slice(0, 20).map((b) => `• ${b.baslik} (${b.nerede})`).join('\n')));
    // Hukuk denetçisi: başvuru süreleri ve 18 yaş altı. Metin ve uzman soruları yalnız uygulamada denetlenir.
    const [hk, oz, ds] = await Promise.all(['hukukKayitlari', 'hukukOzet', 'destekSorulari'].map(async (ad) => ikili(await db.collection(ad).get())));
    const ozet = new Map(oz), g = (t) => gunu(t?.toDate?.() || new Date(simdi));
    const hukuk = hukukDenetle({
      kayitlar: hk.map(([id, k]) => ({ ...k, id })),
      destek: ds.map(([id, d]) => ({ id, soru: d.soru, cevaplandi: !!d.cevap, gun: g(d.createdAt), cevapGun: d.cevap ? g(d.cevapTarihi) : '' })),
      sporcular: sporcular.map(([id, s]) => { const o = ozet.get(id); return { id, ad: s.fullName || id, visibility: s.visibility, isMinor: o ? o.cocuk : s.isMinor, consentStatus: o ? o.onay : s.consentStatus, dogum: o?.dogum || s.dogumYili }; }),
      bugun: gunu(new Date(simdi)),
    });
    if (hukuk.length) l.push(oneri('hukuk', gunu(new Date(simdi)), `Hukuk denetçisi: ${hukuk.length} bulgu`, hukuk.slice(0, 20).map((b) => `• ${b.baslik} (${b.nerede})`).join('\n')));
    // Ay İstanbul saatine göre: sunucu UTC'dir, ayın ilk 3 saatindeki ödeme yoksa önceki aya kayar.
    const [yil, ay, gun] = gunu(new Date(simdi)).split('-').map(Number);
    if (gun === 1) {
      const donem = new Date(Date.UTC(yil, ay - 2, 1)).toISOString().slice(0, 7), ayBasi = (x) => new Date(`${x}-01T00:00:00+03:00`);
      const odemeler = ikili(await db.collection('odemeler').where('createdAt', '>=', ayBasi(donem)).where('createdAt', '<', ayBasi(gunu(new Date(simdi)).slice(0, 7))).get());
      l.push(...muhasebeAjani(odemeler, donem));
    }
    console.log(`ajanlarGunluk: ${l.length} öneri, ${await yaz(l)} yeni`);
  },
);

// Destek sorusu gelince "cevaplanmadı" işareti (istemci bu alanı yazamaz).
export const destekSorusuGeldi = onDocumentWritten('destekSorulari/{id}', async (e) => {
  const d = e.data?.after?.data();
  if (d && d.cevaplandi === undefined) await e.data.after.ref.update({ cevaplandi: false });
});

/* Yönetici onaylayınca yalnız GÜVENLİ ve geri alınabilir işler yürür:
 *  temsilci → görev listesi temsilcinin ekranına yazılır
 *  destek   → cevap (yöneticinin notu, yoksa taslak) soruya yazılır
 * Kayıt hatırlatması, sponsor teklifi ve pay raporu kendiliğinden GÖNDERİLMEZ: onay "taslak uygun" demektir,
 * gönderimi yönetici kendisi yapar. */
export const ajanOnayIsle = onDocumentUpdated('ajanOnerileri/{id}', async (e) => {
  const once = e.data.before.data(), o = e.data.after.data();
  if (once.durum !== 'bekliyor' || o.durum !== 'onaylandi') return;
  if (o.ajan === 'temsilci') {
    await db.doc(`ilTemsilcileri/${o.veri.temsilci}/gorevler/${e.params.id}`).set({ gorevler: o.veri.gorevler, not: o.yoneticiNotu || '', at: FieldValue.serverTimestamp(), bitti: false });
  }
  if (o.ajan === 'destek') {
    const cevap = o.yoneticiNotu || o.veri.taslak;
    if (cevap) await db.doc(`destekSorulari/${o.veri.soru}`).update({ cevap, cevaplandi: true, cevapTarihi: FieldValue.serverTimestamp() });
  }
});
