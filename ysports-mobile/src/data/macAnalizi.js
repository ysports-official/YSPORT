/**
 * DAL DAL PROFESYONEL ANALİZ — profesyonellerin ölçtükleri, bizdeki karşılığı ve maçta sayılacak olaylar.
 * Tek kaynak: Maç analizi ekranı, branş sayfası ve docs/ai_analiz/08 buradan üretilir (node src/data/macAnaliziBelge.mjs).
 *
 * olay:  sporcunun videodan ya da canlı saydıkları. "+" başarılı/başarısız ayrılır, "@" geçiş süresi, işaretsiz yalnız sayılır.
 *        Kayıt anahtarı addan türer: yayındaki bir adı değiştirmek o olayın geçmişini koparır.
 * diger: "ad|kanal" — a:hareket (AI kamera), f:alan (ölçüm formu), c (ek cihaz gerekir), k (stadyum/çok kamera sistemi), y (yapılabilir, henüz yok)
 * kaynak: yoksa liste genel spor bilgisidir, yayınla doğrulanmadı.
 */
const T = (olay, diger, ...kaynak) => ({ olay, diger, kaynak });
/** Yazımı düzeltilen adların kayıttaki eski anahtarı: geçmiş maçlar kopmasın. */
const ESKI_ANAHTAR = { Ribaunt: 'ribaund' };
const PMC = (n) => `https://pmc.ncbi.nlm.nih.gov/articles/PMC${n}/`;
const GURES = 'https://academy.uww.org/app/uploads/2019/10/TECHNICAL-ACTICAL-ANALYSIS-OF-MEN’S-WRESTLING-A-CASE-STUDY-OF-THE-72ND-NATIONAL-ATHLETIC-MEET-OF-2017-IN-JAPAN.pdf';
const GPS = ['Koşu mesafesi ve sprint|c', 'Hızlanma ve yavaşlama|c'];

export const PRO = {
  'Futbol': T(['Şut+', 'Pas+', 'İkili mücadele+', 'Çalım+', 'Top kaybı', 'Top kazanma'], ['Gol ve asist|f:gol', 'Dakika|f:dakika', 'Şut tekniği|a:sut_ayak', ...GPS, 'Beklenen gol (xG)|k', 'Saha konumu ve ısı haritası|y'],
    PMC(6806213), 'https://barcainnovationhub.fcbarcelona.com/blog/physical-kpis-in-modern-football-what-to-measure-and-why/', 'https://geospatialworld.net/prime/case-study/location-and-business-intelligence/how-location-technology-helps-real-madrid-improve-team-performance-2/'),
  'Basketbol': T(['İki sayılık+', 'Üç sayılık+', 'Serbest atış+', 'Ribaunt', 'Asist', 'Top kaybı'], ['Sayı, blok, top çalma|f:sayi', 'Atış tekniği|a:basket_sut', 'Sıçrama|a:sicrama', 'Oyuncu yükü|c', 'Şut haritası|y'],
    'https://www.researchgate.net/publication/326219561_Load_monitoring_system_in_top-level_basketball_team_Relationship_between_external_and_internal_training_load'),
  'Voleybol': T(['Smaç+', 'Servis+', 'Servis karşılama+', 'Blok+', 'Savunma', 'Sıçrama'], ['Smaç kolu|a:smac', 'Sıçrama yüksekliği (yaklaşık)|a:sicrama', 'Sıçrama yükü|c'], PMC(9610012)),
  'Tenis': T(['Birinci servis+', 'İkinci servis+', 'Kazandıran vuruş', 'Basit hata', 'Kısa ralli puanı+', 'File puanı+'], ['Servis hareketi|a:servis', 'Sıralama puanı|f:siralama_puani', 'Servis hızı ve top yeri|k'], 'https://www.researchgate.net/publication/12114376_A_notational_analysis_of_elite_tennis_strategy'),
  'Boks': T(['Direkt+', 'Kroşe+', 'Aparkat+', 'Savunma+', 'Kombinasyon'], ['Yumruk temposu|a:yumruk', 'Galibiyet|f:galibiyet', 'Vuruş kuvveti|c'], PMC(11023722), PMC(5747423)),
  'Güreş': T(['Tek dalma+', 'Çift dalma+', 'Dalma savunması+', 'Yerde teknik+', 'Pasif uyarısı'], ['Dalış girişi|a:dalis_giris', 'Teknik puan|f:teknik_puan', 'Efor ve dinlenme süresi|y'], GURES),
  'Yüzme': T(['Kulaç', 'Dönüş geçişi@', 'Nefes'], ['Derece|f:derece_sn', 'Kulaç tekniği (karada)|a:kulac', 'İlk 15 m süresi|y', 'Su altı kamerası|k'], PMC(9157519), PMC(12541611)),
  'Bisiklet': T(['Tur geçişi@', 'Atak+', 'Ayakta pedal'], ['Güç (watt)|f:ort_watt', 'Güç / kilo|f:watt_kg', 'Pedal temposu|a:pedal', 'Kritik güç|c', 'Nabız|c'], PMC(7552657), PMC(10858092)),
  'Halter': T(['Koparma denemesi+', 'Silkme denemesi+', 'Ayağa kalkış+', 'Jerk+'], ['Kaldırılan kilo|f:toplam_kg', 'Squat açısı|a:squat', 'Bar yolu|y', 'Bar hızı|c'], PMC(7552656), PMC(10534034)),
  'Cimnastik': T(['Element+', 'İniş+', 'Düşme', 'Bağlantı+'], ['Zorluk ve uygulama puanı|f:d_puani', 'Sıçrama|a:sicrama', 'Eklem açısı (3B)|k'], 'https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2026.1798778/xml'),
  'Su Topu': T(['Şut+', 'Pas+', 'Fazla adam hücumu+', 'Kurtarış+', 'Top kaybı', 'Atılma'], ['Dakika|f:dakika', 'Atış kolu|a:ust_atis'], PMC(5969033)),
  'Badminton': T(['Servis+', 'Smaç+', 'File oyunu+', 'Kazandıran vuruş', 'Basit hata'], ['Hamle|a:hamle', 'Sıralama puanı|f:siralama_puani', 'Kort konumu|y'], 'https://www.sciencedirect.com/science/article/abs/pii/S0960077920302344'),
  'Masa Tenisi': T(['Servis+', 'Servis karşılama+', 'Forehand+', 'Backhand+', 'Beşinci top+'], ['Vuruş temposu|a:raket', 'Sıralama puanı|f:siralama_puani', 'Top dönüşü|k'], 'https://ojs.srce.hr/kinesiology/article/download/21287/11778'),
  'Judo': T(['Atış denemesi+', 'Tutuş alma+', 'Yerde teknik+', 'Atış savunması+', 'Ceza (shido)'], ['Uchikomi|a:uchikomi', 'Kazanma türü|f:kazanma_turu', 'Efor ve dinlenme süresi|y'], PMC(5971839)),
  'Taekwondo': T(['Gövde tekmesi+', 'Baş tekmesi+', 'Yumruk+', 'Karşı atak+', 'Dönerek tekme+', 'Ceza'], ['Tekme temposu|a:tekme', 'Galibiyet|f:galibiyet', 'Elektronik koruyucu verisi|k'], PMC(12599103)),
  'Karate': T(['El tekniği+', 'Ayak tekniği+', 'Karşı atak+', 'Süpürme+', 'Ceza'], ['Kata temposu|a:kata', 'Kata puanı|f:kata_puani'], 'https://core.ac.uk/download/78635665.pdf'),
  'Okçuluk': T(['10 puan+', 'Ok', 'Uzun nişan', 'İptal edilen çekiş'], ['Skor|f:skor', 'Nişan sabitliği|a:nisan_yay', 'Kuvvet platformunda salınım|c', 'Tetik (clicker) süresi|c'], PMC(12491234)),
  'Eskrim': T(['Atak+', 'Karşı atak+', 'Savunma karşılık+', 'Uzatma+', 'Çift tuş'], ['Hamle|a:hamle', 'Galibiyet|f:galibiyet'], 'https://napier-repository.worktribe.com/OutputFile/3960155'),
  'Bowling': T(['Strike+', 'Spare+', 'Split', 'Boş atış'], ['Ortalama|f:ortalama', 'Atış kolu|a:bowling_kol', 'Top hızı ve dönüşü|k']),
  'Golf': T(['Fairway isabeti+', 'Green isabeti+', 'Kurtarma vuruşu+', 'Tek putt+', 'Ceza vuruşu'], ['Handikap|f:handikap_indeksi', 'Savuruş|a:golf', 'Kazanılan vuruş (strokes gained)|y', 'Top uçuşu|k'], 'https://www.golfmonthly.com/features/the-game/what-is-strokes-gained-185460'),
  'Binicilik': T(['Engel+', 'Tempo değişimi+', 'Ret', 'Bölüm geçişi@'], ['Biniş duruşu|a:binis', 'Etkinlik|f:etkinlik_sayisi', 'At nabzı ve adımı|c']),
  'Kayak': T(['Kapı geçişi@', 'Dönüş', 'Hat hatası', 'İniş tamamlama+'], ['Derece|f:derece_sn', 'Slalom duruşu|a:slalom', 'Hız ve hat (GPS)|c'], 'https://pubmed.ncbi.nlm.nih.gov/41653367/'),
  'Snowboard': T(['Numara+', 'Temiz iniş+', 'Tutuş (grab)+', 'Düşme'], ['Hakem puanı|f:toplam', 'Dönüş|a:donus', 'Havada kalma|a:sicrama']),
  'Kızak': T(['İtiş geçişi@', 'Viraj+', 'Duvara temas'], ['Derece|f:derece_sn', 'Kayış duruşu|a:dalis_durus', 'Hız sensörü|c']),
  'Buz Pateni (Sürat)': T(['Tur geçişi@', 'İtiş', 'Geçiş (sollama)+', 'Düşme'], ['Derece|f:derece_sn', 'İtiş tekniği|a:paten_itis'], PMC(9518014)),
  'Buz Hokeyi': T(['Şut+', 'Pas+', 'Kontrollü bölge girişi+', 'Karşılaşma (faceoff)+', 'Pak kaybı', 'Pak kazanma'], ['Gol ve asist|f:gol', 'Sopa vuruşu|a:sopa', 'Beklenen gol (xG)|k', 'Paten hızı|c'], 'https://www.nhl.com/kraken/news/topic/analytics-with-alison/beyond-box-score-intro-to-hockey-analytics-335471754'),
  'Kürek': T(['Çekiş', '500 m geçişi@', 'Kötü çekiş'], ['2000 m ergometre|f:ergo_2000m_sn', 'Güç (watt)|f:ort_watt', 'Çekiş tekniği|a:kurek', 'Kürek açısı ve kuvveti|c'], PMC(7552657)),
  'Sörf': T(['Dönüş manevrası+', 'Havada manevra+', 'Tüp+', 'Dalga'], ['Hakem puanı|f:toplam', 'Ayağa kalkış|a:ayaga_kalkis'], 'https://ro.uow.edu.au/smhpapers/5433', 'https://ro.ecu.edu.au/ecuworkspost2013/536'),
  'Dalış': T(['Palet vuruşu', 'Kulak eşitleme+', 'Dönüş geçişi@'], ['Palet tekniği|a:palet', 'Etkinlik|f:etkinlik_sayisi', 'Derinlik profili|c']),
  'Yelken': T(['Tramola+', 'Kavança+', 'Şamandıra geçişi@', 'Start+'], ['Sarkma dayanıklılığı|a:sarkma', 'Etkinlik|f:etkinlik_sayisi', 'Tekne hızı ve rota (GPS)|c']),
  'Atletizm': T(['Adım', 'Ara geçiş@', 'Atlama veya atma+', 'Engel+'], ['Derece|f:derece_sn', 'Rüzgâr|f:ruzgar_ms', 'Koşu tekniği|a:kosu', 'Yere temas süresi|k'], 'https://www.frontiersin.org/articles/10.3389/fspor.2022.834813/full'),
  'Hentbol': T(['Şut+', '7 metre+', 'Pas+', 'Kurtarış+', 'Top kaybı', 'Top kazanma'], ['Gol|f:gol', 'Atış kolu|a:ust_atis', 'Sıçrama|a:sicrama', ...GPS], 'https://www.researchgate.net/publication/359939917_External_Load_Analysis_in_Beach_Handball_Using_a_Local_Positioning_System_and_Inertial_Measurement_Units'),
  'Hokey': T(['Şut+', 'Pas+', 'Ceza köşesi+', 'Çember girişi+', 'Top kaybı', 'Top kazanma'], ['Gol|f:gol', 'Sopa vuruşu|a:sopa', ...GPS], 'https://researchprofiles.canberra.edu.au/en/publications/field-hockey-from-the-performance-analysts-perspective-a-systemat/'),
  'Kriket': T(['Vuruş teması+', 'Sınır vuruşu', 'Hedefli atış+', 'Yakalama+', 'Koşu'], ['Koşu ve out|f:kosu_run', 'Atış kolu|a:ust_atis', 'Top hızı|k'], 'https://eprints.whiterose.ac.uk/92171/'),
  'Frizbi': T(['Pas+', 'Yakalama+', 'Savunma bloğu', 'Sayı pası', 'Disk kaybı'], ['Dakika|f:dakika', 'Disk atışı|a:disk_atis', ...GPS], PMC(8185146)),
  'Ragbi': T(['Müdahale (tackle)+', 'Topla koşu+', 'Pas+', 'Ruck+', 'Vuruş+', 'Ceza'], ['Sayı (try)|f:sayi_try', 'Sürat testleri|f:sprint_10m', 'Pas tekniği|a:pas_el', ...GPS], 'https://sportsmedicine-open.springeropen.com/track/pdf/10.1186/s40798-019-0232-x.pdf'),
  'Curling': T(['Draw+', 'Takeout+', 'Guard+', 'Çizgi doğruluğu+', 'Hız doğruluğu+'], ['Seçme testleri|f:dolly_draw', 'Bırakış|a:curling_kay', 'Süpürme|a:supurme'], 'https://www.scitepress.org/Papers/2016/60446/60446.pdf'),
  'Biatlon': T(['Yatarak atış+', 'Ayakta atış+', 'Atış alanı geçişi@', 'Ceza turu'], ['Atış isabeti|f:atis_isabeti', 'Nişan sabitliği|a:nisan_ates', 'Nabız|c']),
  'Vücut Geliştirme': T(['Zorunlu poz+', 'Poz geçişi+', 'Tamamlanan set+'], ['Hakem puanı|f:toplam', 'Poz tutuşu|a:poz', 'Squat|a:squat']),
  'Serbest Güreş': T(['Tek dalma+', 'Çift dalma+', 'Dalma savunması+', 'Yerde çevirme+', 'Pasif uyarısı'], ['Dalış girişi|a:dalis_giris', 'Teknik puan|f:teknik_puan', 'Efor ve dinlenme süresi|y'], GURES),
  'Grekoromen Güreş': T(['Kol çekme+', 'Göğüs göğüse atış+', 'Yerde çevirme+', 'Savunma+', 'Pasif uyarısı'], ['Uchikomi|a:uchikomi', 'Teknik puan|f:teknik_puan', 'Efor ve dinlenme süresi|y'], GURES),
  'Kickboks': T(['Yumruk+', 'Alçak tekme+', 'Yüksek tekme+', 'Savunma+', 'Kombinasyon'], ['Yumruk temposu|a:yumruk', 'Tekme temposu|a:tekme', 'Galibiyet|f:galibiyet'], PMC(11023722)),
  'MMA': T(['Ayakta vuruş+', 'Yere indirme+', 'İndirme savunması+', 'Yerde vuruş+', 'Boğma veya kilit+'], ['Yumruk temposu|a:yumruk', 'Bitiriş|f:bitis_yontemi', 'Kontrol süresi|y'], PMC(6714373), PMC(7579074)),
  'Tırmanma': T(['Rota veya problem+', 'Dinamik hamle+', 'Dinlenme', 'Tutuş geçişi@'], ['Tırmanış hareketi|a:tirmanis', 'Barfiks|a:barfiks', 'Parmak kuvveti|c'], PMC(8980921)),
  'Dağ Bisikleti': T(['Tur geçişi@', 'Teknik bölüm+', 'Ayak yere değme', 'Sollama+'], ['Derece|f:derece_sn', 'Pedal temposu|a:pedal', 'Güç ve nabız|c']),
  'Kano': T(['Çekiş', 'Kapı+', 'Ara geçiş@', 'Kapıya temas'], ['Derece|f:derece_sn', 'Çekiş tekniği|a:kano_kurek', 'Tekne hızı|c'], 'https://federations.canoeicf.com/sites/default/files/2025_canoe_slalom_competition_rules_final.pdf'),
  'Olta Balıkçılığı': T(['Atış+', 'Vuruş (balık)+', 'Yem değişimi'], ['Atış kolu|a:olta', 'Etkinlik|f:etkinlik_sayisi']),
  'Açık Su Yüzme': T(['Kulaç', 'Şamandıra geçişi@', 'Yön bakışı', 'Beslenme molası'], ['Derece|f:derece_sn', 'Kulaç tekniği (karada)|a:kulac', 'Rota (GPS)|c'], PMC(6437078)),
  'Ritmik Jimnastik': T(['Alet yakalama+', 'Dönüş (pivot)+', 'Sıçrayış+', 'Denge+', 'Alet düşürme'], ['Zorluk ve uygulama puanı|f:d_puani', 'Dönüş|a:donus', 'Denge|a:denge']),
  'Trampolin': T(['Element+', 'Merkeze iniş+', 'Yarım kalan seri'], ['Puanlar|f:toplam', 'Havada kalma|a:sicrama', 'Resmî uçuş süresi cihazı|k'], 'https://www.frontiersin.org/articles/10.3389/fspor.2024.1373481/full'),
  'Yürüyüş': T(['Adım', 'Tur geçişi@', 'Teknik uyarı'], ['Derece|f:derece_sn', 'Yürüyüş tekniği|a:yuruyus', 'Yerle temas kaybı|k']),
  'Kros': T(['Tur geçişi@', 'Sollama+', 'Yokuş atağı+'], ['Derece|f:derece_sn', 'Koşu tekniği|a:kosu', 'Nabız ve GPS|c']),
  'Atıcılık': T(['10 puan+', 'Atış', 'İptal edilen nişan', 'Uzun nişan'], ['Skor|f:skor', 'Nişan sabitliği|a:nisan_ates', 'Namlu izleme cihazı|c'], 'https://pubmed.ncbi.nlm.nih.gov/28276913'),
  'Köy Oyunları': T(['Tur+', 'Hamle+', 'Kural hatası'], ['Tempo|a:yerde_kosu', 'Etkinlik|f:etkinlik_sayisi']),
  'Kılıç Oyunları': T(['Vuruş+', 'Savunma+', 'Kombinasyon+', 'Kural hatası'], ['Savuruş|a:kilic', 'Etkinlik|f:etkinlik_sayisi']),
  'Gösteri Sporları': T(['Kaldırış (stunt)+', 'Takla+', 'Sıçrayış+', 'Düşme'], ['Hakem puanı|f:toplam', 'Sıçrama|a:sicrama', 'Senkron|y']),
  'E-Spor': T(['Öldürme', 'Asist', 'Ölüm', 'Hedef alma+', 'Takım savaşı+'], ['Reyting|f:reyting', 'Galibiyet oranı|f:galibiyet_orani', 'Oturuş|a:oturus', 'Oyun içi veri (API)|y'], 'https://opus.lib.uts.edu.au/bitstream/10453/144305/2/Performance%20analysis%20in%20esports%20combined%20v3%20Authors%20Manuscript.pdf'),
  'Satranç': T(['Hamle geçişi@', 'Büyük hata', 'Kaçan fırsat', 'Taktik+'], ['Reyting|f:reyting', 'Oturuş|a:oturus', 'Hamle doğruluğu (motorla)|y'], 'https://www.lichess.org/page/accuracy'),
  'Briç': T(['Kontrat+', 'Savunma+', 'Deklarasyon hatası', 'Oyun hatası'], ['Yüzde skoru|f:yuzde_skoru', 'Oturuş|a:oturus']),
  'Bilardo': T(['Vuruş+', 'Uzun vuruş+', 'Savunma vuruşu+', 'Faul'], ['Ortalama|f:ortalama_ga', 'En yüksek seri|f:en_yuksek_seri', 'Istaka hareketi|a:isteka']),
  'Dart': T(['Triple 20+', 'Bitiriş (double)+', '180', '100 üstü seri'], ['Üç ok ortalaması|f:uc_ok_ortalama', 'Bitiriş yüzdesi|f:checkout_yuzde', 'Atış kolu|a:dart_atis'], 'https://mssanz.org.au/modsim2025/files/M01.aly.pdf'),
  'Powerlifting': T(['Squat denemesi+', 'Bench denemesi+', 'Deadlift denemesi+'], ['Toplam kilo|f:toplam_kg', 'Squat açısı|a:squat', 'Bench tekrarı|a:bench', 'Bar hızı|c']),
  'Parkur': T(['Engel+', 'İniş+', 'Bölüm geçişi@', 'Düşme'], ['Hakem puanı|f:toplam', 'Sıçrama|a:sicrama']),
  'Triatlon': T(['Bölüm geçişi@', 'Kulaç', 'Değişim (T1, T2)+'], ['Derece|f:derece_sn', 'Koşu tekniği|a:kosu', 'Pedal temposu|a:pedal', 'Güç ve nabız|c'], PMC(6714366)),
  'Dans Sporları': T(['Figür+', 'Dönüş+', 'Müziğe uyum hatası', 'Denge kaybı'], ['Hakem puanı|f:toplam', 'Dönüş|a:donus', 'Müzikle eşleme|y']),
  'Halk Oyunları': T(['Figür+', 'Sıra düzeni hatası', 'Müziğe uyum hatası'], ['Hakem puanı|f:toplam', 'Tempo|a:yerde_kosu', 'Grup senkronu|y']),
  'Hava Sporları': T(['Kalkış+', 'Hedefe iniş+', 'Dönüş noktası@'], ['Duruş|a:dalis_durus', 'Etkinlik|f:etkinlik_sayisi', 'Uçuş kaydı (GPS)|c']),
  'Kaykay': T(['Numara+', 'Temiz iniş+', 'Kayma (grind)+', 'Düşme'], ['Hakem puanı|f:toplam', 'Havada kalma|a:sicrama', 'Denge|a:denge']),
  'Modern Pentatlon': T(['Eskrim tuşu+', 'Atış+', 'Engel+', 'Bölüm geçişi@'], ['Toplam puan|f:toplam_puan', 'Hamle|a:hamle', 'Nişan|a:nisan_ates']),
  'Muay Thai': T(['Yumruk+', 'Tekme+', 'Diz+', 'Dirsek+', 'Klinç+', 'Savunma+'], ['Diz vuruşu|a:diz_vurusu', 'Tekme temposu|a:tekme', 'Galibiyet|f:galibiyet'], 'https://core.ac.uk/download/74504093.pdf'),
  'Oryantiring': T(['Kontrol noktası@', 'Rota seçimi+', 'Harita hatası'], ['Derece|f:derece_sn', 'Koşu tekniği|a:kosu', 'Rota (GPS)|c']),
  'Otomobil Sporları': T(['Tur geçişi@', 'Sollama+', 'Fren noktası+', 'Hat hatası'], ['Derece|f:derece_sn', 'Oturuş|a:oturus', 'Araç verisi (telemetri)|c']),
  'Wushu KungFu': T(['Element+', 'Sıçrayış+', 'Denge+', 'Uygulama hatası'], ['Hakem puanı|f:toplam', 'Form temposu|a:kata', 'Denge|a:denge']),
  'Geleneksel Güreşler': T(['Oyun denemesi+', 'Paça alma+', 'Savunma+', 'Tutuş alma+'], ['Dalış girişi|a:dalis_giris', 'Galibiyet|f:galibiyet', 'Efor ve dinlenme süresi|y']),
  'Geleneksel Atlı Sporlar': T(['Cirit veya ok atışı+', 'Kaçış+', 'Kural hatası'], ['Biniş duruşu|a:binis', 'Atış kolu|a:ust_atis', 'Etkinlik|f:etkinlik_sayisi']),
  'Buz Pateni (Artistik)': T(['Atlayış+', 'Spin+', 'Adım dizisi+', 'Düşme'], ['Teknik puan (TES)|f:tes', 'Dönüş|a:donus', 'Havada kalma|a:sicrama', 'Dönüş hızı ölçümü|k']),
};

const HARF = { ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u', â: 'a', î: 'i' };
export const olayAnahtari = (ad) => ad.toLocaleLowerCase('tr').replace(/[çğıöşüâî]/g, (h) => HARF[h]).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

/** @returns [{ k, ad, tur: 'isabet'|'gecis'|'sayi' }] */
export function dalOlaylari(dal) {
  return (Object.hasOwn(PRO, dal) ? PRO[dal].olay : []).map((s) => {
    const son = s.at(-1), ad = '+@'.includes(son) ? s.slice(0, -1) : s;
    return { k: ESKI_ANAHTAR[ad] || olayAnahtari(ad), ad, tur: son === '+' ? 'isabet' : son === '@' ? 'gecis' : 'sayi' };
  });
}

export const KANAL = { s: 'Maç analizi', a: 'AI kamera', f: 'Ölçüm formu', y: 'Henüz yok', c: 'Ek cihaz gerekir', k: 'Çok kameralı sistem' };

/** Profesyonelin ölçtüğü her şey ve bizdeki karşılığı: [{ ad, kanal, anahtar }] */
export function proListe(dal) {
  if (!Object.hasOwn(PRO, dal)) return [];
  return [
    ...dalOlaylari(dal).map((o) => ({ ad: o.ad, kanal: 's', anahtar: o.k })),
    ...PRO[dal].diger.map((x) => { const [ad, y] = x.split('|'), [kanal, anahtar] = y.split(':'); return { ad, kanal, anahtar }; }),
  ];
}
