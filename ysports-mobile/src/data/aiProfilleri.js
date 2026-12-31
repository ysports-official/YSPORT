/**
 * Y SPORTS — Dal bazlı AI analiz profilleri
 *
 * NEDEN VAR
 * `docs/ai_analiz/` altında 4 ajanın 1.328 satırlık araştırması duruyor ve 64
 * dalın hepsinde "kameradan ne ölçülebilir, ne ölçülemez" cevaplanmış. Ama o
 * bilgi ÜRÜNDE yoktu: kod, hangi dalda kamera analizi vaat edilebileceğini
 * bilmiyordu. Bu dosya araştırmanın makine tarafından okunabilir hâli.
 *
 * DEĞİŞMEZ İKİ KURAL
 * 1. Tek kameradan MUTLAK BİRİM ölçülemez. Aşağıdaki YASAK_ALANLAR listesi
 *    ürünün hiçbir yerinde üretilemez; test bunu tarıyor.
 * 2. "Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir."
 *
 * ÜÇ HALKA (docs/ai_analiz/04, bölüm c)
 * Rakiplerin hiçbiri "N dal destekliyoruz" diye başlamadı: Hudl 7 yıl tek
 * dalda kaldı, Veo bugün bile gelişmiş analitiği yalnızca futbolda veriyor.
 * 64 dalda yüzeysel AI, 64 dalda yüzeysel güven üretir; yanlış ölçüm hiç
 * ölçüm olmamasından zararlıdır çünkü geri alınamaz.
 *
 *   Halka 1 — DERİN   : kamera + EUROFIT + resmî sonuç
 *   Halka 2 — RESMÎ   : federasyon sonucu + EUROFIT, kamera YOK
 *   Halka 3 — DEFTER  : katılım/belge + EUROFIT, kamera YOK
 *
 * ÜÇ HALKADA DA SGD PUANI VARDIR. EUROFIT bataryası 64 dalın hepsinde ortak
 * olduğu için, kamerası olmayan bir dalda bile sporcunun ölçülebilir bir
 * karnesi olur. Rakiplerde bu yok: Hudl bir güreşçiye "yaşıtlarının %68'i
 * senin altında" diyemiyor.
 */

/**
 * Üründe HİÇBİR YERDE üretilemeyecek alan adları.
 * Hepsi tek kameradan mutlak birim iddia ediyor; kalibrasyon nesnesi ve
 * bilinen kamera geometrisi olmadan bunlar ölçüm değil tahmindir.
 */
export const YASAK_ALANLAR = [
  'kosu_hizi_kmh',    // piksel/saniye → km/sa dönüşümü ölçek ister; tek istisna iki huniyle ölçek kurulan geçiş testidir (futbolOlcum.js)
  'mesafe_m_video',   // aynı sebep
  'vurus_kuvveti_n',  // kütle ve ivme birlikte gerekir; kamera ikisini de vermez
  'yumruk_hizi_ms',   // aynı
  'yetenek_tahmini',  // ürün ilkesine aykırı: ölçüm evet, kehanet hayır
];

/** Halka 1 — derin kamera analizi. docs/ai_analiz/04'teki sıralamayla. */
export const HALKA1 = {
  Futbol: {
    sira: 1,
    gerekce: 'Tunus\'ta ezici birinci (45.963 lisans), Türkiye\'de en görünür dal. '
      + 'Rakiplerin hepsi burada başladı — ama biz maç analizi değil, genç sporcu karnesi tarafından giriyoruz.',
    kameraOlcer: ['sut_bacak_acisi', 'destek_ayak_mesafesi', 'govde_egimi', 'sicrama_yuksekligi_gorece'],
  },
  Basketbol: {
    sira: 2,
    gerekce: 'TR 237.467 lisans. Salon sporu: sabit kamera açısı ve iyi ışık — teknik olarak en kolay grup.',
    kameraOlcer: ['atis_dirsek_acisi', 'bilek_bitirme', 'sicrama_yuksekligi_gorece', 'atis_tekrar_tutarliligi'],
  },
  Voleybol: {
    sira: 2,
    gerekce: 'TR 189.941 lisans. Basketbolla aynı salon avantajı.',
    kameraOlcer: ['smac_kol_hizi_endeks', 'sicrama_yuksekligi_gorece', 'blok_zamanlamasi', 'inis_diz_valgus'],
  },
  Atletizm: {
    sira: 3,
    gerekce: 'TR 160.623 lisans. World Athletics puan tablosu var, EUROFIT\'e en yakın dal, '
      + 'ölçüm zaten sayısal — kamera yalnızca teknik geri bildirim için.',
    kameraOlcer: ['adim_frekansi', 'govde_egimi', 'diz_kaldirma_acisi', 'kol_salinim_simetrisi'],
  },
};

/**
 * Halka 2/3 ayrımı AİLEYE göre yapılır.
 *
 * Halka 2 = sonucu ZATEN SAYISAL ve resmî olan aileler. Kamera bir şey
 * katmaz; katacağı tek şey hata payıdır.
 * Halka 3 = sonucu öznel (hakem), takım gücüne karışmış (takım) ya da
 * standart olmayan (katılım) aileler.
 *
 * NOT — bu eşleme araştırmadaki "~15 / ~45" kaba tahmininden farklı sayılar
 * üretiyor. Araştırma o iki sayıyı dal dal saymamıştı; buradaki ayrım aile
 * anlamına dayanıyor ve sayılabilir. Fark bilerek bırakıldı, gizlenmedi.
 */
export const AILE_HALKA = {
  zaman: 2,     // derece saniye — resmî ve objektif
  olculen: 2,   // mesafe/ağırlık — resmî ve objektif
  isabet: 2,    // hedef skoru — objektif
  raket: 2,     // bireysel sonuç net, sıralama puanı resmî
  reyting: 2,   // zaten normalize edilmiş resmî reyting (kamera TAMAMEN anlamsız)
  takim: 3,     // bireysel istatistik takım gücünden ayrıştırılamaz
  musabaka: 3,  // kuvvet ölçümü YASAK
  hakem: 3,     // puan öznel; zorluk (D) ve uygulama (E) ayrı kaydedilmeli
  katilim: 3,   // yarışma verisi standart değil — sıralama YAPILMAZ
};

/** Bir dalın halkasını döner. Bilinmeyen dal en korumacı halkaya düşer. */
export function halkaBul(sporAdi, aile) {
  if (sporAdi in HALKA1) return 1;
  return AILE_HALKA[aile] ?? 3;
}

/**
 * Kullanıcıya ve kuruma söylenecek vaat. Üç halkanın üçü de dürüsttür.
 * "64 dalda AI analizi" DEĞİL — "64 dalda doğrulanabilir karne, 4 dalda video".
 */
export const HALKA_VAADI = {
  1: 'Videonu ölç, kendi geçmişinle karşılaştır',
  2: 'Resmî sonucunu doğrula, yaşıtlarınla karşılaştır',
  3: 'Emeğini kayda geçir, doğrula, sakla',
};

/**
 * Kullanılabilir pose modelleri ve LİSANSLARI.
 * Ultralytics YOLO (v5/v8/v11) AGPL-3.0'dır ve ticari kapalı kaynak üründe
 * KULLANILAMAZ; ücretli Enterprise lisansı ister. Kazayla eklenmesin diye
 * burada açıkça yasaklı olarak duruyor.
 */
export const MODELLER = {
  izinli: [
    { ad: 'MediaPipe Pose / BlazePose', lisans: 'Apache-2.0', not: 'Cihaz üstü, 33 nokta. Şu an kullanılan.' },
    { ad: 'MoveNet (TensorFlow)', lisans: 'Apache-2.0', not: 'Hafif alternatif.' },
  ],
  yasakli: [
    { ad: 'Ultralytics YOLOv5/v8/v11', lisans: 'AGPL-3.0', not: 'Ticari kapalı kaynakta kullanılamaz.' },
  ],
};

/** Bir dalın tam AI profili — ekranlar ve testler bunu okur. */
export function aiProfili(spor) {
  const halka = halkaBul(spor.name, spor.aile);
  const derin = HALKA1[spor.name] || null;
  return {
    sporAdi: spor.name,
    aile: spor.aile,
    halka,
    vaat: HALKA_VAADI[halka],
    kameraVar: halka === 1,
    kameraOlcer: derin?.kameraOlcer ?? [],
    gerekce: derin?.gerekce ?? null,
    // Kamera olmayan dallarda ölçüm yine var: EUROFIT bataryası + resmî sonuç.
    ortakBatarya: true,
    resmiKaynak: spor.federasyon?.ad ?? null,
  };
}
