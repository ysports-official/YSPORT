/**
 * Hesaplanan SGD'yi sporcunun herkese açık kaydına yazar.
 *
 * NEDEN GEREKLİ: SGD cihazda hesaplanıyor. Spor dalı ekranı "bu daldaki
 * sporcuları SGD sırasıyla göster" diyorsa, puanın Firestore'da DURUYOR olması
 * gerekir — başkasının ölçümlerini okuyup onun adına hesaplayamayız
 * (kurallar da izin vermez, vermemeli).
 *
 * SgdService saf tutuluyor (node ile test edilebilsin diye), Firestore'a
 * dokunan kısım burada.
 */
import { doc, setDoc, getDoc, getDocs, collection, serverTimestamp } from 'firebase/firestore';
import { sgdHesapla } from './SgdService';
import { sporcuYasi } from './yasKurallari';
import { db } from './FirebaseConfig';

/**
 * @param uid    sporcu
 * @param sonuc  sgdHesapla() çıktısı
 * YALNIZCA onaylı kurum/yönetici çağırabilir (kurallar sporcuya kapalı).
 * Yetersiz ölçümde de yazılır (sgdScore: null) — böylece eski/yanlış bir puan
 * listede asılı kalmaz.
 */
export async function sgdKaydet(uid, sonuc, dogrulayanUid) {
  if (!uid) return;
  await setDoc(doc(db, 'sporcular', uid), {
    sgdScore: sonuc?.sgd ?? null,
    sgdTestSayisi: sonuc?.testSayisi ?? 0,
    sgdBant: sonuc?.bant ?? null,
    sgdGuncelleme: serverTimestamp(),
    // Girilmiş ölçüm yoksa doğrulanan bir şey de yok.
    sgdDogrulayan: sonuc?.girilenSayisi ? dogrulayanUid || null : null,
  }, { merge: true });
}

/** Performans kayıtlarından her test için EN GÜNCEL değer. */
export function guncelOlcumler(perfDocs) {
  const sirali = [...perfDocs].sort((a, b) => (a.createdAt?.toDate?.() ?? 0) - (b.createdAt?.toDate?.() ?? 0));
  const out = {};
  for (const d of sirali) {
    for (const [k, v] of Object.entries(d.olcumler || {})) {
      if (typeof v === 'number') out[k] = v;
    }
  }
  return out;
}

/**
 * İL TEMSİLCİSİ (KOÇ) DOĞRULAMASI — 7 Kas 2026.
 *
 * Eskiden puanı SPORCUNUN KENDİ cihazı yazıyordu; yani kendi piyasa değerini
 * elle yükseltebilirdi. Artık firestore.rules bu alanları sporcuya kapatıyor,
 * yazan onaylı temsilci/kurum. (FieldLevel deseni: koç sürecin içinde.)
 * Sporcu kendi ekranında puanını yine görür, ama "doğrulanmamış" etiketiyle.
 *
 * @returns sgdHesapla() sonucu
 */
export async function sgdDogrula(sporcuUid, dogrulayanUid) {
  const [perfSnap, spSnap] = await Promise.all([
    getDocs(collection(db, 'sporcular', sporcuUid, 'performans')),
    getDoc(doc(db, 'sporcular', sporcuUid)),
  ]);
  const p = spSnap.exists() ? spSnap.data() : {};
  const sonuc = sgdHesapla(guncelOlcumler(perfSnap.docs.map((d) => d.data())), {
    yas: sporcuYasi(p) || 0,
    cinsiyet: p.cinsiyet,
    boyCm: Number(p.boyCm) || 0,
    tahminiEriskinBoyCm: Number(p.tahminiEriskinBoyCm) || 0,
  });
  await sgdKaydet(sporcuUid, sonuc, dogrulayanUid);
  return sonuc;
}

/** Koç değerlendirmesi (1–5) — piyasa değerinin %30'u. */
export async function kocPuaniKaydet(sporcuUid, puan, dogrulayanUid) {
  await setDoc(doc(db, 'sporcular', sporcuUid), {
    kocPuani: puan, kocDegerlendiren: dogrulayanUid, kocTarih: serverTimestamp(),
  }, { merge: true });
}
