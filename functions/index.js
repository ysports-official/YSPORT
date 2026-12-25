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
import { defineSecret } from 'firebase-functions/params';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';
import { gunlukSonuc, kontrolZamaniMi } from './sosyalKontrol.js';
import { dogrulamaKodu } from './kartKurallari.js';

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
