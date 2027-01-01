/**
 * Dal → kameradan ölçülen hareketler. Ölçüm türleri: src/ai/motor.js (TURLER).
 *
 * Her dalın KENDİ hareketi var; hiçbir dal başka dalın hareketini "ölçmüş" gibi göstermez.
 * Kaynak: docs/ai_analiz/01–04 (dal dal ölçülebilir / ölçülemez tabloları).
 * Maç/müsabaka değil TEK SPORCU antrenmanı ölçülür: kalabalık sahnede poz modeli kişileri karıştırır.
 */
const YAN = 'Telefonu sabitle, yandan ve tüm vücut görünecek şekilde çek.';
const ON = 'Telefonu sabitle, önden ve tüm vücut görünecek şekilde çek.';
const CAPRAZ = 'Telefonu sabitle, hafif çaprazdan ve tüm vücut görünecek şekilde çek.';
const dongu = (sinyal, genlik, ek = {}) => ({ tur: 'dongu', p: { sinyal, genlik, ...ek } });
const vurus = (uc, genlik, hiz, ek = {}) => ({ tur: 'vurus', p: { uc, genlik, hiz, ...ek } });
const el = (ek) => vurus('bilek', 0.5, 2.2, ek);
const ayak = (ek) => vurus('ayak', 0.6, 2.5, ek);

// Sayımında bilinen hata olan ya da telefonda henüz denenmemiş hareketler bu notu taşır; doğrulanınca not kalkar (docs/ai_analiz/08_youtube_dogrulama.md).
export const DENEME = 'Deneme aşamasında: sayıyı kendin de kontrol et.';

export const HAREKETLER = {
  // Vuruş, atış, raket
  yumruk:      { ad: 'Gölge boks', cekim: CAPRAZ, sinir: 'Hızlı serilerde bazı yumruklar sayılmayabilir.', ...el({ genlik: 0.28, hiz: 3, gard: true, sayac: 'Yumruk', birlikte: 0.12 }) },
  dirsek_kombo:{ ad: 'El kombinasyonu', cekim: CAPRAZ, ...el({ gard: true, birlikte: 0.12 }) },
  tekme:       { ad: 'Tekme', cekim: YAN, sinir: 'Dönerek atılan seri tekmeler fazla sayılabilir.', ...ayak({ sayac: 'Tekme', enAlt: -1 }) },
  diz_vurusu:  { ad: 'Diz vuruşu', cekim: YAN, ...dongu('kalca', 45, { yon: 'asagi', taraf: 'ayri', enAz: 0.4, sayac: 'Diz vuruşu', goster: 'alt' }) },
  kata:        { ad: 'Kata / form', cekim: ON, ...el({ sayac: 'El tekniği', birlikte: 0.25 }) },
  kilic:       { ad: 'Kılıç savuruşu', cekim: CAPRAZ, tekTaraf: true, ...el({ sayac: 'Savuruş' }) },
  smac:        { ad: 'Smaç kolu', cekim: YAN, tekTaraf: true, ...el({ ustte: true, sayac: 'Smaç', enAz: 0.8, anlik: ['dirsek'] }) },
  servis:      { ad: 'Servis', cekim: YAN, tekTaraf: true, ...el({ ustte: true, sayac: 'Servis', enAz: 1.2, birlikte: 2, anlik: ['dirsek'] }) },
  ust_atis:    { ad: 'Baş üstü atış', cekim: YAN, tekTaraf: true, ...el({ ustte: true, sayac: 'Atış', enAz: 0.8, birlikte: 0.6, hizOrani: 0.3, anlik: ['dirsek', 'govde'] }) },
  raket:       { ad: 'Raket vuruşu', cekim: CAPRAZ + ' Ağır çekim kullanma.', tekTaraf: true, ...el({ sayac: 'Vuruş', enAz: 0.35, tekEl: true, enAzKare: 18 }) },
  disk_atis:   { ad: 'Disk atışı', cekim: YAN, tekTaraf: true, ...el({ sayac: 'Atış', enAz: 0.8, birlikte: 0.5 }) },
  pas_el:      { ad: 'Elle pas', cekim: YAN, ...dongu('dirsek', 40, { sayac: 'Pas', enAz: 0.4, goster: 'ust' }) },
  sut_ayak:    { ad: 'Şut', cekim: YAN, tekTaraf: true, ...ayak({ sayac: 'Şut', enAz: 0.8, birlikte: 0.6, anlik: ['govde'] }) },
  pas_ayak:    { ad: 'Duvara pas', cekim: YAN, ...vurus('ayak', 0.35, 1.5, { sayac: 'Pas', enAz: 0.4 }) },
  sektirme:    { ad: 'Top sektirme', cekim: ON, ...dongu('ayakY', 0.15, { taraf: 'ayri', enAz: 0.25, sayac: 'Sektirme' }) },
  dripling:    { ad: 'Dripling', cekim: ON, tekTaraf: true, ...dongu('bilekY', 0.22, { taraf: 'ayri', enAz: 0.2, enCok: 2, sayac: 'Dripling' }) },
  basket_sut:  { ad: 'Şut mekaniği', cekim: YAN, tekTaraf: true, ...dongu('bilekY', 0.9, { enAz: 0.9, enCok: 12, sayac: 'Şut', anlik: ['dirsek', 'govde'] }) },
  parmak_pas:  { ad: 'Parmak pas', cekim: YAN, ...dongu('dirsek', 35, { enAz: 0.35, sayac: 'Pas', goster: 'ust' }) },
  dart_atis:   { ad: 'Dart atışı', cekim: YAN, tekTaraf: true, ...dongu('dirsek', 45, { enAz: 0.6, enCok: 12, taraf: 'ayri', sayac: 'Atış' }) },
  isteka:      { ad: 'Istaka vuruşu', cekim: YAN, tekTaraf: true, ...dongu('dirsek', 12, { enAz: 0.35, enDar: 125, taraf: 'ayri', sayac: 'Git-gel' }) },
  bowling_kol: { ad: 'Kol salınımı ve bırakış', cekim: YAN, tekTaraf: true, ...vurus('bilek', 0.4, 2, { sayac: 'Atış', enAz: 1.5, birlikte: 1, anlik: ['dirsek', 'govde'] }) },
  olta:        { ad: 'Olta atışı', cekim: YAN, tekTaraf: true, ...el({ genlik: 0.4, hiz: 1.5, ustte: true, omuzdan: 0.25, tekEl: true, enAzKare: 18, sayac: 'Atış', enAz: 1.2, birlikte: 0.8 }) },
  supurme:     { ad: 'Süpürme', cekim: ON, ...dongu('dirsek', 12, { enAz: 0.15, enCok: 1.5, sayac: 'Süpürme' }) },
  golf:        { ad: 'Golf vuruşu', cekim: ON, tur: 'salinim', tekTaraf: true, p: { enAzKare: 18 } },
  sopa:        { ad: 'Sopa savuruşu', cekim: ON, tur: 'salinim', tekTaraf: true, p: { enAzKare: 18 } },

  // Koşu, paten, pedal, su
  // Futbol ölçümü (src/ai/futbolOlcum.js): elle işaret yok, kare otomatik bulunur.
  sprint_10m:  { ad: '10 m sprint', tur: 'futbol', futbol: 'sprint', huniMetre: [0, 10], cekim: 'Telefonu sehpaya koy, koşu çizgisine dik 6–8 m uzakta. 0 ve 10 m’ye huni koy; ikisi de kadrajda. Durarak başla.' },
  sprint_20m:  { ad: '20 m sprint (10 m ara)', tur: 'futbol', futbol: 'sprint', huniMetre: [0, 10, 20], cekim: 'Telefon 10 m hunisinin karşısında, 12–15 m uzakta; üç huni de kadrajda. Durarak başla.' },
  sprint_30m:  { ad: '30 m sprint (10/20 m ara)', tur: 'futbol', futbol: 'sprint', huniMetre: [0, 10, 20, 30], cekim: 'Telefon 15 m karşısında, 18–20 m uzakta, yatay çek; dört huni kadrajda. Durarak başla.' },
  // Gerçek hız (km/sa): ölçek yere konan iki huniden gelir. Hızlanarak girilir, çizgiler arası geçiş ölçülür.
  hiz_kosu:    { ad: 'En yüksek koşu hızı (10 m geçiş)', tur: 'futbol', futbol: 'sprint', baslangic: 'cizgi', enCokHiz: 12.5, huniMetre: [0, 10], cekim: 'Telefonu sehpaya koy, koşu çizgisine dik 8–10 m uzakta, yatay çek. İki huni arası 10 m olsun. 15–20 m geriden hızlanarak gir, ikinci huniyi geçene kadar yavaşlama.' },
  hiz_yuruyus: { ad: 'Yürüyüş hızı (10 m geçiş)', tur: 'futbol', futbol: 'sprint', baslangic: 'cizgi', enAzHiz: 0.8, enCokHiz: 5, huniMetre: [0, 10], cekim: 'Telefonu sehpaya koy, yürüyüş çizgisine dik 8–10 m uzakta, yatay çek. İki huni arası 10 m olsun. Yarış temponla gir ve çık.' },
  hiz_kayma:   { ad: 'Kayma hızı (10 m geçiş)', tur: 'futbol', futbol: 'sprint', baslangic: 'cizgi', enAzHiz: 1, enCokHiz: 25, huniMetre: [0, 10], cekim: 'Telefonu sehpaya koy, geçiş çizgisine dik 8–10 m uzakta, yatay ve 60 kare/sn çek. İki işaret arası 10 m olsun. Yalnız kapalı ve boş alanda, korumalı ekipmanla dene.' },
  hiz_pedal:   { ad: 'Pedal hızı (20 m geçiş)', tur: 'futbol', futbol: 'sprint', baslangic: 'cizgi', enAzHiz: 1.5, enCokHiz: 22, huniMetre: [0, 20], cekim: 'Telefonu sehpaya koy, geçiş çizgisine dik 14–16 m uzakta, yatay ve 60 kare/sn çek. İki huni arası 20 m olsun. Yalnız trafiğe kapalı alanda, kaskla dene.' },
  cmj_futbol:  { ad: 'Aktif sıçrama (CMJ)', tur: 'futbol', futbol: 'cmj', cekim: 'Telefon yerde ya da sehpada, 3–4 m önde, 60 kare/sn. Eller belde, çök ve sıçra; düz bacakla in.' },
  kosu:        { ad: 'Koşu tekniği', cekim: 'Yandan çek; koşu bandı ya da önünden geçen düz koşu.', tur: 'adim', p: {} },
  yuruyus:     { ad: 'Yürüyüş tekniği', cekim: YAN, tur: 'adim', p: {} },
  paten_itis:  { ad: 'Paten itişi', cekim: ON, ...dongu('ayakAcik', 0.35, { enAz: 0.4, enCok: 4, sayac: 'İtiş', tempoAd: 'İtiş temposu', tempoBirim: 'itiş/dk', goster: 'ust', anlik: ['diz', 'govde'] }) },
  yerde_kosu:  { ad: 'Yüksek diz (yerinde)', cekim: ON, ...dongu('ayakY', 0.25, { taraf: 'ayri', enAz: 0.25, enCok: 2, sayac: 'Adım', tempoCift: true, tempoAd: 'Adım sıklığı', tempoBirim: 'adım/dk' }) },
  pedal:       { ad: 'Pedal çevirme', cekim: 'Bisiklet sabit (rulo/trainer) dururken tam yandan çek.', ...dongu('diz', 30, { yon: 'asagi', enAz: 0.35, enCok: 2, taraf: 'ayri', tekTaraf: true, sayac: 'Pedal turu', tempoAd: 'Kadans', tempoBirim: 'devir/dk' }) },
  kurek:       { ad: 'Kürek çekişi', cekim: 'Ergometrede tam yandan çek.', ...dongu('diz', 40, { yon: 'asagi', enAz: 1.2, enDar: 100, enCok: 6, sayac: 'Çekiş', tempoAd: 'Çekiş temposu', tempoBirim: 'çekiş/dk', faz: 'Dönüş / çekiş' }) },
  kano_kurek:  { ad: 'Kano çekişi', cekim: ON, ...dongu('bilekY', 0.35, { taraf: 'ayri', sirayla: true, enAz: 0.5, enCok: 4, sayac: 'Çekiş', tempoCift: true, tempoAd: 'Çekiş temposu', tempoBirim: 'çekiş/dk' }) },
  kulac:       { ad: 'Kulaç (karada ya da havuz kenarından)', cekim: 'Yandan çek. Suda iki kolun da su üstüne çıkışı görünsün.', ...dongu('bilekY', 0.6, { taraf: 'ayri', enAz: 0.6, enCok: 5, sayac: 'Kulaç', tempoCift: true, tempoAd: 'Kulaç temposu', tempoBirim: 'kulaç/dk' }) },
  palet:       { ad: 'Palet vuruşu (karada ya da yüzeyde)', cekim: YAN, ...dongu('ayakFark', 0.2, { enAz: 0.35, enCok: 4, sayac: 'Palet çevrimi (sol + sağ)', tempoBirim: 'çevrim/dk' }) },
  slalom:      { ad: 'Dönüş ritmi (slalom / simülasyon)', cekim: ON, ...dongu('govdeYan', 10, { enAz: 0.6, enCok: 6, sayac: 'Dönüş çifti' }) },

  // Güç ve teknik tekrar
  squat:       { ad: 'Squat', cekim: YAN, derinlik: 95, ...dongu('diz', 45, { yon: 'asagi', enAz: 0.7, enCok: 10, goster: 'alt' }) },
  deadlift:    { ad: 'Deadlift', cekim: YAN, ...dongu('kalca', 40, { yon: 'asagi', enAz: 0.9, enCok: 12 }) },
  bench:       { ad: 'Bench press', cekim: YAN, ...dongu('bilekY', 0.55, { yon: 'asagi', enAz: 0.7, enCok: 10 }) },
  halter:      { ad: 'Halter kaldırışı (koparma / silkme)', cekim: CAPRAZ, sinir: 'Bar her tekrarda yerden baş üstüne çıkarsa sayılır; omuzdan itişler sayılmaz.', ...dongu('bilekY', 1.1, { enAz: 1.5, enCok: 30, sayac: 'Kaldırış' }) },
  barfiks:     { ad: 'Barfiks', cekim: ON, ...dongu('dirsek', 50, { yon: 'asagi', enAz: 0.8, enCok: 10, barda: 0.45 }) },
  sprawl:      { ad: 'Sprawl', cekim: YAN, ...dongu('kalcaY', 0.7, { yon: 'asagi', enAz: 0.8, enCok: 10, sayac: 'Sprawl' }) },
  dalis_giris: { ad: 'Tek dalma girişi (partnersiz)', cekim: YAN, ...dongu('kalcaY', 0.35, { yon: 'asagi', enAz: 0.7, enCok: 10, sayac: 'Giriş' }) },
  uchikomi:    { ad: 'Uchi-komi (gölge)', cekim: YAN, ...dongu('govde', 18, { enAz: 0.6, enCok: 8, sayac: 'Giriş', goster: 'ust' }) },
  hamle:       { ad: 'Hamle (lunge)', cekim: 'Yandan çek. Her tekrarda öne hamle yap, sonra başlangıç duruşuna dön.', ...dongu('ayakAcik', 0.6, { enAz: 0.6, enCok: 8, sayac: 'Hamle', goster: 'ust', yedek: { sinyal: 'diz', genlik: 35, yon: 'asagi', enAz: 0.6, enCok: 8, sayac: 'Hamle', goster: 'alt' } }) },
  tirpan:      { ad: 'Bacak açma (kick / split)', cekim: ON, ...dongu('bacakAcisi', 45, { enAz: 0.5, enCok: 8, goster: 'ust' }) },
  ayaga_kalkis:{ ad: 'Ayağa kalkış (pop-up, karada)', cekim: YAN, ...dongu('kalcaY', 0.6, { enAz: 0.8, enCok: 12, sayac: 'Kalkış' }) },
  omuz_acma:   { ad: 'Kol kaldırma ritmi', cekim: ON, ...dongu('omuz', 40, { enAz: 0.4, enCok: 6 }) },

  // Sıçrama, dönüş, duruş
  sicrama:     { ad: 'Dikey sıçrama', cekim: 'Yere yakın sabitle, ayakların görünsün. Ağır çekim kullanma.', tur: 'sicrama', p: {} },
  donus:       { ad: 'Dönüş (pirouette / spin)', cekim: ON, tur: 'donus', p: {} },
  denge:       { ad: 'Tek ayak denge', cekim: ON, tur: 'tutus', p: { noktalar: [11, 12, 23, 24, 27, 28], acilar: ['govde', 'omuzHizasi'] } },
  plank:       { ad: 'Plank', cekim: YAN, tur: 'tutus', p: { noktalar: [11, 12, 23, 24], acilar: ['kalca'] } },
  amut:        { ad: 'Amuda duruş', cekim: YAN, tur: 'tutus', p: { noktalar: [11, 12, 23, 24, 27, 28], acilar: ['kalca', 'diz'] } },
  poz:         { ad: 'Poz tutma', cekim: ON, tur: 'tutus', p: { acilar: ['omuzHizasi', 'dirsek', 'omuz'] } },
  nisan_yay:   { ad: 'Yay çekişi ve nişan', cekim: 'Sporcunun arkasından ya da önünden, tüm vücut görünsün.', tur: 'tutus', p: { noktalar: [11, 12, 15, 16, 23, 24], esik: 0.22, ellerOmuzda: -0.35, sureAd: 'Yay yukarıda kalma süresi', acilar: ['omuzHizasi', 'dirsek', 'govde'] } },
  nisan_ates:  { ad: 'Nişan duruşu', cekim: YAN, tur: 'tutus', p: { noktalar: [11, 12, 15, 16, 23, 24], esik: 0.22, acilar: ['omuzHizasi', 'govde'] } },
  dalis_durus: { ad: 'Aerodinamik duruş', cekim: YAN, tur: 'tutus', p: { acilar: ['govde', 'diz', 'kalca'] } },
  curling_kay: { ad: 'Taş bırakma duruşu', cekim: YAN, tur: 'tutus', p: { noktalar: [11, 12, 23, 24], esik: 0.5, kayar: true, acilar: ['govde', 'diz'] } },
  binis:       { ad: 'Biniş duruşu', cekim: 'Yandan çek; at yürürken ya da simülatörde, binici net görünsün.', tur: 'durus', p: { acilar: ['govde', 'omuzHizasi', 'diz'] } },
  tirmanis:    { ad: 'Duvarda kol kullanımı', cekim: 'Arkadan, duvarın tamamını gösterecek şekilde sabitle.', tur: 'durus', p: { acilar: ['dirsek'], kolDuz: true } },
  sarkma:      { ad: 'Trapez / sarkma duruşu', cekim: YAN, tur: 'durus', p: { acilar: ['govde', 'kalca', 'diz'] } },
  oturus:      { ad: 'Oturuş duruşu', cekim: 'Masanın yanından, baş–kalça arası görünecek şekilde çek.', tur: 'durus', p: { acilar: ['govde', 'omuzHizasi'] } },

  // Her dalda ortak kondisyon testleri
  sinav:       { ad: 'Şınav', cekim: YAN, ...dongu('dirsek', 40, { yon: 'asagi', enAz: 0.5, enCok: 8, goster: 'alt' }) },
  mekik:       { ad: 'Mekik', cekim: YAN, ...dongu('kalca', 25, { yon: 'asagi', enAz: 0.5, enCok: 8, goster: 'alt' }) },
  ziplama_ac:  { ad: 'Zıplayarak açma (jumping jack)', cekim: ON, ...dongu('ayakAcik', 0.5, { enAz: 0.4, enCok: 4, goster: 'ust' }) },
  yan_hamle:   { ad: 'Yana hamle', cekim: ON, ...dongu('kalcaY', 0.25, { yon: 'asagi', enAz: 0.7, enCok: 8 }) },
  kopru:       { ad: 'Kalça köprüsü', sinir: DENEME, cekim: YAN, ...dongu('kalca', 18, { enAz: 0.6, enCok: 8, goster: 'ust' }) },
  bacak_kaldir:{ ad: 'Yatarak bacak kaldırma', cekim: YAN, ...dongu('kalca', 40, { yon: 'asagi', enAz: 0.7, enCok: 10, goster: 'alt' }) },
  dag_tirmanici:{ ad: 'Dağ tırmanıcısı (mountain climber)', cekim: CAPRAZ, ...dongu('kalca', 35, { yon: 'asagi', taraf: 'ayri', enAz: 0.35, enCok: 4 }) },
  duvar_oturus:{ ad: 'Duvarda oturuş (wall sit)', sinir: DENEME, cekim: YAN, tur: 'tutus', p: { noktalar: [11, 12, 23, 24], acilar: ['diz', 'kalca'] } },
  yan_plank:   { ad: 'Yan plank', sinir: DENEME, cekim: ON, tur: 'tutus', p: { noktalar: [11, 12, 23, 24], acilar: ['kalca'] } },
  omuz_pres:   { ad: 'Baş üstü itiş (omuz pres)', sinir: DENEME, cekim: ON, ...dongu('bilekY', 0.5, { enAz: 0.6, enCok: 8, elUstte: 0.4, tekKol: true }) },
  kol_bukme:   { ad: 'Kol bükme (biceps)', cekim: YAN, ...dongu('dirsek', 55, { yon: 'asagi', tekKol: true, enAz: 0.6, enCok: 8, goster: 'alt' }) },
  basamak:     { ad: 'Basamağa çıkış', cekim: YAN, ...dongu('kalcaY', 0.35, { enAz: 0.7, enCok: 8 }) },
  burpee:      { ad: 'Burpee', cekim: YAN, ...dongu('kalcaY', 0.7, { yon: 'asagi', enAz: 1, enCok: 12 }) },
  dips:        { ad: 'Dips (sandalyede)', cekim: YAN, ...dongu('dirsek', 25, { yon: 'asagi', enAz: 0.6, enCok: 8, goster: 'alt' }) },
  topuk_kalca: { ad: 'Topuk kalçaya (yerinde)', cekim: CAPRAZ, ...dongu('ayakFark', 0.4, { ikiYon: true, taraf: 'ayri', enAz: 0.3, enCok: 3, sayac: 'Adım', tempoCift: true, tempoAd: 'Adım sıklığı', tempoBirim: 'adım/dk' }) },
  one_egilme:  { ad: 'Öne eğilme (good morning)', cekim: YAN, ...dongu('govde', 35, { enAz: 0.8, enCok: 10, goster: 'ust' }) },
  sirt_cekis:  { ad: 'Eğilerek çekiş (row)', cekim: YAN, ...dongu('dirsek', 40, { yon: 'asagi', tekKol: true, enAz: 0.6, enCok: 8, goster: 'alt' }) },
};

export const KONDISYON = ['squat', 'sinav', 'mekik', 'sicrama', 'denge', 'plank', 'yerde_kosu'];
/** Dalın listesi bu sırayla DAL_HEDEF harekete tamamlanır; hepsi kondisyon başlığında durur, dalın kendi tekniği sayılmaz. */
export const DAL_HEDEF = 20;
// Baştakiler sakin, sondakiler tempolu: koşu hızı ölçülen dal sondan, ötekiler baştan alır.
const DESTEK = ['hamle', 'kopru', 'yan_plank', 'omuz_acma', 'bacak_kaldir', 'duvar_oturus', 'yan_hamle', 'basamak', 'sirt_cekis', 'one_egilme', 'kol_bukme', 'omuz_pres', 'ziplama_ac', 'topuk_kalca', 'dag_tirmanici', 'dips', 'burpee', 'deadlift', 'tirpan'];

const ZIHIN = 'Kamera oyun gücünü ölçmez; yalnız uzun oturuşta duruşunu gösterir. Oyun gücün resmî reytinginle izlenir.';
const SU = 'Su altındaki hareket kameradan ölçülemez. Karada kuru çalışma en güvenilir çekimdir.';
const IKILI = 'Partnerli mücadele ölçülmez: iki gövde iç içe geçince kamera kişileri karıştırır. Tek başına çalışırken çek.';
const TAKIM = 'Maç ölçülmez; tek başına yaptığın çalışmayı çek.';

/** Dal → [hareketler, not?]. Anahtarlar sportsCatalog.js adlarıyla birebir (test denetler). */
export const DAL_HAREKET = {
  Futbol: [['sprint_10m', 'sprint_20m', 'sprint_30m', 'cmj_futbol', 'sut_ayak', 'sektirme', 'pas_ayak', 'kosu'], TAKIM],
  Basketbol: [['basket_sut', 'dripling', 'sicrama'], TAKIM],
  Voleybol: [['smac', 'parmak_pas', 'sicrama', 'servis'], TAKIM],
  'Su Topu': [['ust_atis', 'kulac'], SU],
  'Buz Hokeyi': [['paten_itis', 'sopa'], TAKIM],
  Hentbol: [['ust_atis', 'sicrama', 'pas_el'], TAKIM],
  Hokey: [['sopa', 'kosu'], TAKIM],
  Kriket: [['sopa', 'ust_atis'], TAKIM],
  Frizbi: [['disk_atis', 'kosu'], TAKIM],
  Ragbi: [['pas_el', 'sut_ayak', 'kosu'], TAKIM],
  Curling: [['curling_kay', 'supurme']],
  Tenis: [['servis', 'raket'], 'Forehand ve backhand ayrılmaz; topun hızı ölçülmez.'],
  Badminton: [['raket', 'smac', 'hamle']],
  'Masa Tenisi': [['raket']],
  Boks: [['yumruk', 'yerde_kosu'], IKILI],
  Güreş: [['sprawl', 'dalis_giris'], IKILI],
  Judo: [['uchikomi', 'denge'], IKILI],
  Taekwondo: [['tekme', 'denge'], IKILI],
  Karate: [['kata', 'tekme'], IKILI],
  Eskrim: [['hamle'], 'Kılıcın ucu görülmez; bacak ve gövde ölçülür.'],
  'Serbest Güreş': [['dalis_giris', 'sprawl'], IKILI],
  'Grekoromen Güreş': [['uchikomi', 'sprawl'], IKILI],
  Kickboks: [['yumruk', 'tekme'], IKILI],
  MMA: [['yumruk', 'tekme', 'sprawl'], IKILI],
  'Muay Thai': [['diz_vurusu', 'tekme', 'dirsek_kombo'], IKILI],
  'Geleneksel Güreşler': [['uchikomi', 'dalis_giris'], IKILI],
  Yüzme: [['kulac'], SU],
  'Açık Su Yüzme': [['kulac'], SU],
  Bisiklet: [['pedal']],
  'Dağ Bisikleti': [['pedal', 'squat'], 'Arazide çekim güvenilir değil; pedalı sabit rulo üzerinde çek.'],
  Kayak: [['slalom', 'dalis_durus']],
  Kızak: [['dalis_durus', 'kosu'], 'Pist geçişi çok hızlıdır; çıkış koşusunu ve duruşu ölç.'],
  'Buz Pateni (Sürat)': [['paten_itis', 'dalis_durus']],
  Kürek: [['kurek']],
  Atletizm: [['kosu', 'sicrama', 'ust_atis']],
  Biatlon: [['nisan_ates', 'kosu'], 'İsabet ölçülmez; duruş sabitliği ve adım ölçülür.'],
  Kano: [['kano_kurek']],
  Yürüyüş: [['yuruyus'], 'Temas kaybı kararı için bu kare hızı yetmez; hakem yerine geçmez.'],
  Kros: [['kosu']],
  Triatlon: [['kosu', 'pedal', 'kulac'], SU],
  Oryantiring: [['kosu'], 'Harita okuma ve hedef bulma ölçülmez.'],
  'Otomobil Sporları': [['oturus', 'plank'], 'Sürüş ölçülmez; oturuş duruşu ve gövde dayanıklılığı ölçülür.'],
  Halter: [['halter', 'squat'], 'Kaldırılan ağırlık kameradan okunmaz.'],
  Powerlifting: [['squat', 'bench', 'deadlift'], 'Kaldırılan ağırlık kameradan okunmaz; derinlik kararı hakemindir.'],
  'Modern Pentatlon': [['hamle', 'nisan_ates', 'kosu', 'kulac'], SU],
  Cimnastik: [['amut', 'sicrama', 'tirpan'], 'Hakem puanı (D/E) hesaplanmaz.'],
  Snowboard: [['slalom', 'sicrama', 'donus'], 'Hakem puanı hesaplanmaz.'],
  Sörf: [['ayaga_kalkis', 'denge'], 'Dalgada sporcu çok uzakta kalır; kalkışı karada çek.'],
  'Vücut Geliştirme': [['poz', 'squat'], 'Kas ve yağ oranı ölçülmez; yalnız pozun sabitliği ve simetrisi.'],
  'Ritmik Jimnastik': [['tirpan', 'donus', 'denge'], 'Alet ve hakem puanı ölçülmez.'],
  Trampolin: [['sicrama', 'donus'], 'Burgu sayısı ve hakem puanı ölçülmez.'],
  'Gösteri Sporları': [['sicrama', 'donus', 'omuz_acma']],
  Parkur: [['sicrama', 'kosu']],
  'Dans Sporları': [['donus', 'omuz_acma', 'tirpan']],
  'Halk Oyunları': [['yerde_kosu', 'omuz_acma', 'donus']],
  Kaykay: [['sicrama', 'denge'], 'Tahta izlenmez; sıçrama ve denge ölçülür.'],
  'Wushu KungFu': [['kata', 'tekme', 'denge']],
  'Buz Pateni (Artistik)': [['donus', 'sicrama', 'denge'], 'Hakem puanı hesaplanmaz.'],
  Okçuluk: [['nisan_yay'], 'İsabet ölçülmez; çekiş ve nişandaki sabitlik ölçülür.'],
  Bowling: [['bowling_kol']],
  Golf: [['golf'], 'Tam savuruş ölçülür; putt, top hızı ve mesafe ölçülmez.'],
  Atıcılık: [['nisan_ates'], 'İsabet ölçülmez; duruş sabitliği ölçülür. Çekimi yalnız poligon kurallarına uyarak yap.'],
  Bilardo: [['isteka']],
  Dart: [['dart_atis'], 'İsabet ölçülmez; atış tekrarı ve dirsek açısı ölçülür.'],
  Binicilik: [['binis', 'denge'], 'Atın hareketi ayrıştırılmaz; yalnız binicinin duruşu ölçülür.'],
  Dalış: [['palet'], SU],
  Yelken: [['sarkma', 'plank'], 'Tekne hızı ölçülmez; karada sarkma duruşu en güvenilir çekimdir.'],
  Tırmanma: [['tirmanis', 'barfiks'], 'Rota zorluğu ölçülmez.'],
  'Olta Balıkçılığı': [['olta'], 'Atış mesafesi ve balık boyu ölçülmez.'],
  'Köy Oyunları': [['yerde_kosu', 'uchikomi']],
  'Kılıç Oyunları': [['kilic', 'hamle']],
  'Hava Sporları': [['dalis_durus', 'plank'], 'Uçuş ölçülmez; yerdeki duruş çalışması ölçülür.'],
  'Geleneksel Atlı Sporlar': [['binis', 'ust_atis'], 'Atın hareketi ayrıştırılmaz.'],
  'E-Spor': [['oturus'], ZIHIN],
  Satranç: [['oturus'], ZIHIN],
  Briç: [['oturus'], ZIHIN],
};

/** Hız testleri. Koşunun anlamlı olmadığı dalda sprint önerilmez; suda ve at üstünde km/sa ölçülmez. */
const KOSU_HIZI = ['sprint_10m', 'sprint_20m', 'hiz_kosu'];
const HIZ_OZEL = {
  Yürüyüş: ['hiz_yuruyus'], Bisiklet: ['hiz_pedal'], 'Dağ Bisikleti': ['hiz_pedal'], Triatlon: ['hiz_kosu', 'hiz_pedal'],
  'Buz Hokeyi': ['hiz_kayma', 'sprint_10m'], 'Buz Pateni (Sürat)': ['hiz_kayma', 'sprint_10m'], 'Buz Pateni (Artistik)': ['hiz_kayma'],
  Kayak: ['hiz_kayma', 'sprint_10m'], Snowboard: ['hiz_kayma'], Kaykay: ['hiz_kayma'],
};
const HIZ_YOK = {
  'Yüzme|Açık Su Yüzme|Su Topu|Dalış|Kürek|Kano|Yelken|Sörf': 'Sudaki hızın kameradan km/sa olarak ölçülmez; tempon ve hareket hızın ölçülür.',
  'Binicilik|Geleneksel Atlı Sporlar': 'Atın hızı ölçülmez; binicinin duruşu ölçülür.',
  'Otomobil Sporları|Hava Sporları': 'Araç ve uçuş hızı ölçülmez; duruşun ve dayanıklılığın ölçülür.',
  'Okçuluk|Atıcılık|Bilardo|Dart|Bowling|Curling|Golf|Olta Balıkçılığı|Satranç|Briç|E-Spor|Vücut Geliştirme|Powerlifting': 'Bu dalda koşu hızı sonucu belirlemez; onun yerine sabitlik ve tekrar düzenin ölçülür.',
};
export function dalHizi(dalAdi) {
  if (!Object.hasOwn(DAL_HAREKET, dalAdi)) return { hiz: [], hizNot: null };
  const yok = Object.entries(HIZ_YOK).find(([l]) => l.split('|').includes(dalAdi));
  return yok ? { hiz: [], hizNot: yok[1] } : { hiz: HIZ_OZEL[dalAdi] || KOSU_HIZI, hizNot: null };
}

/** @returns { ozel: [{key,...}], kondisyon: [...], not } — bilinmeyen dalda yalnız kondisyon */
export function dalHareketleri(dalAdi) {
  const [ozel, not] = DAL_HAREKET[dalAdi] || [[], null];
  const al = (key) => ({ key, ...HAREKETLER[key] });
  const { hiz, hizNot } = dalHizi(dalAdi);
  const tum = [...new Set([...ozel, ...hiz, ...KONDISYON])], ek = (hiz.length ? [...DESTEK].reverse() : DESTEK).filter((k) => !tum.includes(k)).slice(0, Math.max(0, DAL_HEDEF - tum.length));
  return { hiz: hiz.filter((k) => !ozel.includes(k)).map(al), hizNot, ozel: ozel.map(al), kondisyon: [...KONDISYON.filter((k) => !ozel.includes(k)), ...ek].map(al), not: not || null };
}
