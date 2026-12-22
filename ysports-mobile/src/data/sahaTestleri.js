/**
 * Saha testleri. Yöntem:
 *  - sicrama: videoda kalkış ve iniş karesi → uçuş süresi → yükseklik (g·t²/8)
 *  - tekrarli: ardışık sıçramalar → yerde temas ve reaktif indeks (yükseklik m / temas sn)
 *  - sure: başlangıç → (ara noktalar) → bitiş
 *  - seri: arka arkaya başlangıç/bitiş çiftleri → en iyi, ortalama, düşüş
 *  - elle: mezura, radar ya da dinamometreyle ölçülen değer
 *  - tepki: ekranda renk değişince dokunma
 * Norm ve seviye YOK: sporcu yalnız kendi geçmişiyle kıyaslanır.
 */
const v = (tur, ad, nasil, ek = {}) => ({ tur, ad, nasil, ...ek });
const sic = (ad, nasil, ek) => v('sicrama', ad, nasil, { birim: 'cm', yon: 'yuksek', ...ek });
const sure = (ad, nasil, ek) => v('sure', ad, nasil, { birim: 'sn', yon: 'dusuk', noktalar: ['Başlangıç', 'Bitiş'], ...ek });
const elle = (ad, nasil, birim, enAz, enCok, ek) => v('elle', ad, nasil, { birim, enAz, enCok, yon: 'yuksek', ...ek });
const SAG_SOL = { taraf: true };
const BEL = 'Eller belde. Ayağın yerden kesildiği ve ilk değdiği kareyi işaretle.';

export const GRUPLAR = [
  ['Sıçrama', {
    cmj: sic('Aktif sıçrama (CMJ)', `Hızlıca çök ve sıçra. ${BEL}`),
    squat_jump: sic('Squat jump', `Yarım çömelmede 2–3 saniye bekle, sonra sıçra. ${BEL}`),
    tek_bacak_dikey: sic('Tek bacak dikey sıçrama', `Tek ayakla kalk, aynı ayakla in. ${BEL}`, SAG_SOL),
    patlayici_sinav: sic('Patlayıcı şınav', 'Ellerin yerden kesildiği ve ilk değdiği kareyi işaretle.'),
    rsi_10_5: v('tekrarli', '10/5 reaktif sıçrama', 'Art arda 10–11 sıçrama yap; yerde olabildiğince az kal. Her kalkışı ve inişi sırayla işaretle.', { birim: '', yon: 'yuksek', ilk: 'kalkis', enAz: 6, enIyi: 5 }),
    drop_jump: v('tekrarli', 'Drop jump', 'Alçak kutudan in, yere değer değmez sıçra. 13 yaş altı ve sakatlıktan dönenler antrenörsüz yapmasın.', { birim: '', yon: 'yuksek', ilk: 'inis', enAz: 1, enIyi: 1 }),
    erisim_tek: elle('Tek kol erişim sıçraması', 'Sıçrayınca değdiğin yükseklikten ayakta erişimini çıkar.', 'cm', 5, 130),
    erisim_yaklasma: elle('Yaklaşmalı erişim sıçraması', '2–3 adım yaklaş, iki ayakla kalk. Net farkı yaz.', 'cm', 5, 140),
    hucum_erisim: elle('Hücum erişimi', 'Smaç yaklaşmasıyla değdiğin en yüksek nokta (yerden).', 'cm', 150, 400),
    blok_erisim: elle('Blok erişimi', 'Yerinden iki elle değdiğin en yüksek nokta (yerden).', 'cm', 150, 390),
    tek_bacak_mesafe: elle('Tek bacak ileri sıçrama', 'Aynı ayakla in ve dengede kal. Topuğa kadar ölç.', 'cm', 20, 320, SAG_SOL),
    uclu_sicrama: elle('Tek bacak üçlü sıçrama', 'Aynı ayakla art arda üç sıçrama; toplam mesafe.', 'cm', 100, 1000, SAG_SOL),
    capraz_uclu: elle('Çapraz üçlü sıçrama', 'Yerdeki çizginin iki yanına üç sıçrama; toplam mesafe.', 'cm', 100, 950, SAG_SOL),
    yana_sicrama: elle('Yana sıçrama', 'Tek ayaktan yana it, karşı ayakla in ve 2 saniye dur.', 'cm', 20, 320, SAG_SOL),
    bes_adim: elle('5 adım sıçrama', 'Ayaklar bitişik başla, 5 dönüşümlü adım; toplam mesafe.', 'm', 3, 18),
  }],
  ['Sprint', {
    sprint_10: sure('10 m sprint', 'Durarak başla. İlk hareket ve göğsün bitiş çizgisini geçtiği kareyi işaretle.'),
    sprint_20: sure('20 m sprint', '10 m çizgisini de işaretle.', { noktalar: ['Başlangıç', '10 m', 'Bitiş'] }),
    sprint_30: sure('30 m sprint', '10 ve 20 m çizgilerini de işaretle.', { noktalar: ['Başlangıç', '10 m', '20 m', 'Bitiş'] }),
    ucan_30: sure('Uçan 30 m', 'Hızlanarak gir; 30 metrelik bölüme giriş ve çıkışı işaretle.', { noktalar: ['Giriş', 'Çıkış'] }),
    topla_20: sure('Topla 20 m', 'Top sürerek koş; düz 20 m süresiyle karşılaştır.'),
    tekrarli_sprint: v('seri', 'Tekrarlı sprint', 'Aynı mesafeyi 6 kez koş (8 ya da 20 m, hep aynı). Her koşunun başını ve bitişini işaretle.', { birim: 'sn', yon: 'dusuk', enAz: 3 }),
    tek_bacak_6m: sure('6 m tek bacak sıçrama', '6 metreyi tek ayakla sıçrayarak geç.', SAG_SOL),
  }],
  ['Çeviklik', {
    pro_ceviklik: sure('5-10-5 çeviklik', 'Ortadan 5 m yana, 10 m diğer yana, 5 m ortaya. İki dönüşü de işaretle.', { noktalar: ['Başlangıç', '1. dönüş', '2. dönüş', 'Bitiş'] }),
    c505: sure('505 dönüş', '15 m çizgisinde dön. 10 m çizgisinden geçiş ve dönüşte aynı çizgiden geçişi işaretle.', { noktalar: ['10 m geçiş', 'Dönüşte geçiş'], ...SAG_SOL }),
    hizlan_dur: sure('Hızlan–dur', '10 m tam hız koş, çizgiden sonra olabildiğince çabuk dur.', { noktalar: ['Başlangıç', '10 m', 'Tam duruş'] }),
    t_yarim: sure('Yarım T-testi', '5 m ileri, 2,5 m sola, 5 m sağa, 2,5 m sola, geri koşu.'),
    mat: sure('T-testi (MAT)', 'İleri koş, sola, sağa, sola kay, geri koş. Mesafeleri hep aynı kur.'),
    lane_agility: sure('Lane agility', 'Boyalı alanın çevresinde ileri, yana, geri, yana.'),
    line_drill: sure('Line drill', 'Basketbol sahasında dört çizgiye gidip dön.'),
    spider: sure('Spider (tenis)', 'Yarı kortta beş noktaya koş, her seferinde merkeze dön.'),
    yildiz_kort: sure('Kort yıldızı (badminton)', 'Merkezden kort noktalarına sırayla git, her seferinde merkeze dön.'),
    eskrim_ayak: sure('Eskrim ayak işi', '4 m ileri, 2 geri, 2 ileri, 4 geri.'),
    hamle_serisi: v('seri', 'Tekrarlı hamle', 'Beş hamlelik seriler, arada 10 saniye. Her serinin başını ve sonunu işaretle.', { birim: 'sn', yon: 'dusuk', enAz: 3 }),
    illinois_topla: sure('Illinois (topla)', 'Illinois parkurunu top sürerek geç.'),
    slalom_topla: sure('Topla slalom', '6 konili slalom; koni aralığını hep aynı tut.'),
    altigen: elle('Altıgen sıçrama', '60 cm kenarlı altıgende üç tur; kronometreyle.', 'sn', 5, 60, { yon: 'dusuk' }),
    yana_15: elle('15 sn yana sıçrama', 'Çizginin iki yanına çift ayak; 15 saniyedeki sayı.', 'adet', 5, 80),
    duvara_top: elle('Duvara top atıp tutma', '2 metreden bir elle at, diğeriyle tut; 30 saniyedeki sayı.', 'adet', 1, 60),
  }],
  ['Kuvvet ve atış', {
    top_gogus: elle('Göğüsten sağlık topu', 'Hep aynı ağırlıkta topla; en uzun atış.', 'm', 1, 20),
    top_basustu: elle('Baş üstü sağlık topu', 'Ayakta, iki elle öne; en uzun atış.', 'm', 1, 25),
    top_geri: elle('Geriye sağlık topu', 'Sırtın atış yönüne dönük; en uzun atış.', 'm', 1, 30),
    top_yan: elle('Yana sağlık topu', 'Gövdeni döndürerek at.', 'm', 1, 25, SAG_SOL),
    servis_hizi: elle('Servis hızı', 'Radarla; sahaya düşen servislerin ortalaması.', 'km/sa', 20, 270),
    smac_hizi: elle('Ayakta smaç hızı', 'Radarla; 5 vuruşun en hızlısı.', 'km/sa', 15, 150),
    omuz_dis: elle('Omuz dış rotasyon kuvveti', 'El dinamometresiyle, hep aynı duruşta.', 'kg', 1, 80, SAG_SOL),
    omuz_ic: elle('Omuz iç rotasyon kuvveti', 'El dinamometresiyle, hep aynı duruşta.', 'kg', 1, 90, SAG_SOL),
    kalca_ice: elle('Kalça içe kuvveti', 'Dinamometreyle, hep aynı duruşta.', 'kg', 1, 110, SAG_SOL),
    kalca_disa: elle('Kalça dışa kuvveti', 'Dinamometreyle, hep aynı duruşta.', 'kg', 1, 110, SAG_SOL),
  }],
  ['Denge, esneklik, tepki', {
    y_denge: elle('Y denge (öne uzanma)', 'Tek ayakta dur, diğeriyle öne uzan; en iyi mesafe.', 'cm', 20, 150, SAG_SOL),
    y_denge_kol: elle('Y denge (kol)', 'Şınav duruşunda serbest elle yana uzan; en iyi mesafe.', 'cm', 20, 170, SAG_SOL),
    diz_duvar: elle('Diz–duvar mesafesi', 'Topuk yerdeyken dizin duvara değdiği en uzak mesafe.', 'cm', 0, 30, SAG_SOL),
    bilek_acisi: elle('El bileği açısı', 'Açıölçerle geriye bükülme.', '°', 10, 110, SAG_SOL),
    hit_turn: elle('Hit & Turn kademesi', 'Resmî ses kaydıyla ulaştığın kademe.', 'kademe', 1, 25),
    tepki: v('tepki', 'Ekran tepki süresi', 'Ekran yeşil olunca dokun; 5 deneme. Hep aynı telefonla yap.', { birim: 'ms', yon: 'dusuk' }),
  }],
];
export const TESTLER = Object.assign({}, ...GRUPLAR.map(([, t]) => t));
export const VIDEOLU = ['sicrama', 'tekrarli', 'sure', 'seri'];
