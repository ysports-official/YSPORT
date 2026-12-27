/** BÖLÜM DENETÇİLERİNİN EĞİTİM VAKALARI. Yeni bir hata yaşanınca buraya ekle: girdi + beklenen kodlar. */
const simdi = 1e12, G = 864e5, once = (g) => simdi - g * G;
const S = (id, ek) => ({ id, fullName: `Ali ${id}`, sehir: 'Samsun', sporDali: 'Judo', isMinor: false, ...ek });
const url = 'https://firebasestorage.googleapis.com/v0/b/ysports-31e37.firebasestorage.app/o/videos%2Fa%2F1.mp4';
const V = (ek) => ({ id: 'v', uid: 'a', visibility: 'public', reviewStatus: 'approved', url, atMs: once(1), ...ek });
const T = (ek) => ({ id: 't', sponsorAdi: 'ABC Gıda', athleteId: 'a', atMs: once(1), ...ek });
const K = (ek) => ({ id: 'k', ad: 'A Kulübü', yer: 'Samsun', onayli: true, atMs: once(9), ...ek });
const a = S('a'), COCUK = [{ id: 'c', cocuk: true }];
export const VAKALAR = [
  { ad: 'boş', beklenen: [] },
  { ad: 'düzgün sporcu', sporcular: [a], ozetler: [{ id: 'a', cocuk: false }], beklenen: [] },
  { ad: 'dalı listede yok', sporcular: [S('a', { sporDali: 'Judoo' })], beklenen: ['DAL_TANINMIYOR'] },
  { ad: 'aynı kişi iki kez', sporcular: [a, S('b', { fullName: 'ALİ A' })], beklenen: ['AYNI_SPORCU'] },
  { ad: 'aynı ad başka il', sporcular: [a, S('b', { fullName: 'Ali a', sehir: 'Ordu' })], beklenen: [] },
  { ad: 'aynı ad başka doğum yılı', sporcular: [S('a', { dogumYili: 2000 }), S('b', { fullName: 'Ali a', dogumYili: 2001 })], beklenen: [] },
  { ad: 'çocuğun kartı açık', sporcular: [S('c')], ozetler: COCUK, beklenen: ['YAS_CELISKI'] },
  { ad: 'puan aralık dışı', sporcular: [S('a', { sgdScore: 140, sgdTestSayisi: 3 })], beklenen: ['PUAN_ARALIK'] },
  { ad: 'ölçümsüz puan', sporcular: [S('a', { sgdScore: 60 })], beklenen: ['PUAN_OLCUMSUZ'] },
  { ad: 'düzgün puan', sporcular: [S('a', { sgdScore: 0, sgdTestSayisi: 2 })], beklenen: [] },
  { ad: 'hesap bozulmuş', hesaplar: { seansYuku: () => 1, gelisimSkoru: () => 50 }, beklenen: ['HESAP_BOZUK'] },
  { ad: 'düzgün video', sporcular: [a], videolar: [V()], beklenen: [] },
  { ad: 'gizli sporcunun açık videosu', videolar: [V()], beklenen: ['VIDEO_COCUK_ACIK'] },
  { ad: 'çocuğun gizli videosu', ozetler: COCUK, videolar: [V({ uid: 'c', visibility: 'restricted' })], beklenen: [] },
  { ad: 'reddedilen açık video', sporcular: [a], videolar: [V({ reviewStatus: 'rejected' })], beklenen: ['VIDEO_RED_ACIK'] },
  { ad: 'yabancı adres', sporcular: [a], videolar: [V({ url: 'https://kotu.com/a.mp4' })], beklenen: ['VIDEO_ADRES'] },
  { ad: 'inceleme gecikti', sporcular: [a], videolar: [V({ reviewStatus: 'pending', atMs: once(4) })], beklenen: ['VIDEO_BEKLIYOR'] },
  { ad: 'inceleme yeni', sporcular: [a], videolar: [V({ reviewStatus: 'pending' })], beklenen: [] },
  { ad: 'gönderi incelemesi gecikti', gonderiler: [{ uid: 'a', reviewStatus: 'pending', atMs: once(5) }], beklenen: ['VIDEO_BEKLIYOR'] },
  { ad: 'şikâyet bekliyor', sikayetler: [{ durum: 'pending', hedefTur: 'video', atMs: once(0) }], beklenen: ['SIKAYET_BEKLIYOR'] },
  { ad: 'şikâyet bakıldı', sikayetler: [{ durum: 'incelendi', hedefTur: 'video' }], beklenen: [] },
  { ad: 'çocuğa teklif', ozetler: COCUK, teklifler: [T({ athleteId: 'c' })], beklenen: ['TEKLIF_COCUK'] },
  { ad: 'reddedilmiş çocuk teklifi', ozetler: COCUK, teklifler: [T({ athleteId: 'c', durum: 'red' })], beklenen: [] },
  { ad: 'bahis sponsoru', sporcular: [a], teklifler: [T({ sponsorAdi: 'Süper Bahis' })], beklenen: ['TEKLIF_SAKINCALI'] },
  { ad: 'yanıtsız teklif', sporcular: [a], teklifler: [T({ atMs: once(9) })], beklenen: ['TEKLIF_YANITSIZ'] },
  { ad: 'para gelmedi', sporcular: [a], teklifler: [T({ durum: 'kabul', atMs: once(30), yanitMs: once(20) })], beklenen: ['YATIRIM_GECIKTI'] },
  { ad: 'para geldi', sporcular: [a], teklifler: [T({ durum: 'kabul', yatirimGeldi: true, atMs: once(30), yanitMs: once(20) })], beklenen: [] },
  { ad: 'düzgün kurumlar', kulupler: [K()], federasyonlar: [K({ ad: 'F', yer: 'Judo' })], temsilciler: [K({ ad: 'T' })], beklenen: [] },
  { ad: 'kulüp onay bekliyor', kulupler: [K({ onayli: false })], beklenen: ['KURUM_BEKLIYOR'] },
  { ad: 'yeni kulüp', kulupler: [K({ onayli: false, atMs: once(1) })], beklenen: [] },
  { ad: 'aynı adlı iki kulüp', kulupler: [K(), K({ id: 'k2', ad: 'a kulubu', yer: 'Ordu' })], beklenen: ['KURUM_AYNI'] },
  { ad: 'dalı olmayan federasyon', federasyonlar: [K({ yer: '' })], beklenen: ['KURUM_EKSIK'] },
  { ad: 'aynı ilin iki temsilcisi', temsilciler: [K({ ad: 'T1' }), K({ id: 'k2', ad: 'T2' })], beklenen: ['KURUM_AYNI'] },
].map((v) => ({ simdi, ...v }));
