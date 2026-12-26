# 08 — Profesyoneller Nasıl Analiz Ediyor, Biz Neredeyiz

22 Aralık 2026. Dal tablosu `ysports-mobile/src/data/macAnalizi.js` dosyasından üretilir; elle düzenlenmez.

## Real Madrid örneği

Bulunan bilgi 2020–2021 dönemine ait; kulübün bugünkü iç ölçü listesi yayımlanmamış.

| Ne yapıyorlar | Bizde |
|---|---|
| Antrenmanda formaya takılı GPS: nabız, hız, mesafe, rota, hızlanma ([kaynak](https://geospatialworld.net/prime/case-study/location-and-business-intelligence/how-location-technology-helps-real-madrid-improve-team-performance-2/)) | Yok. Cihaz gerekir, telefon kamerası bunun yerini tutmaz |
| Maçta LaLiga'nın çok kameralı Mediacoach sistemi, saniyede 25 ölçüm ([kaynak](https://pmc.ncbi.nlm.nih.gov/articles/PMC6806213/)) | Yok. Stadyum sistemi |
| Ayrı bir video ekibi rakibi izleyip analiz ediyor (aynı kaynak) | Maç analizi: sporcu kendi olaylarını sayar |

## Analiz üç parçadan oluşuyor

1. **Olay sayma.** Analist videoyu izlerken düğmeye basar: şut isabetli, pas kaçtı. Hudl Sportscode, Dartfish ve LongoMatch bu işi yapar ([Hudl](https://www.hudl.com/products/sportscode?utm_id=b2saas)). Artık bizde de var ve bütün dallarda çalışır.
2. **Hareket ölçme.** Açı, tempo, tekrar. Bizde AI kamera var; hangi harekete ne kadar güvenileceği `07_gercek_video_dogrulama.md` dosyasında.
3. **Yük izleme.** Süre × zorluk, uyku, yorgunluk. IOC izlemeyi öneriyor ([kaynak](https://pubmed.ncbi.nlm.nih.gov/27535989/)). Sağlık verisi olduğu için hukuk onayını bekliyor (`docs/hukuk/04`).

## Araştırmadan çıkan ortak ders

Kazananı ayıran çoğu zaman sayı değil **isabet**:
- Boks: kazananların isabeti %33, kaybedenlerin %23; toplam yumruk benzer ([kaynak](https://pmc.ncbi.nlm.nih.gov/articles/PMC5747423)). Kaynak eşlemesi arama özetinden, tam metin okunmadı.
- Sörf: havada manevra daha çok puan getiriyor ama tamamlanma oranı %45 ([kaynak](https://ro.uow.edu.au/smhpapers/5433)).
- Tenis: birinci servis puanı ve kazandıran vuruş / basit hata oranı başarıyla en bağlantılı ölçüler ([kaynak](https://www.researchgate.net/publication/12114376_A_notational_analysis_of_elite_tennis_strategy)).

Bu yüzden Maç analizi başarılı ve başarısız denemeyi ayrı sayar. Bu oranlar hedef ya da norm olarak uygulamaya **girmedi**.

## Sınırlar

- Yayınların çoğu yalnız arama özetinden okundu, tam metinleri açılmadı.
- Olayları sporcu ya da kurumu elle sayar; hata yapılabilir. Sonuç SGD puanına ve sıralamaya girmez.
- 10'dan az denemede oran oynaktır; ekranda yazar.
- Geçiş süreleri parmakla basılır, elektronik süre yerine geçmez.

## Bulunan eski sorun

`bransDegerlendirme.js` (branş puanı motoru) yazılmış ve test edilmiş ama hiçbir ekran onu çağırmıyor. Beklediği video ölçüleri de (eklem hızı, aktif kare oranı) bugünkü AI'nin ürettikleriyle uyuşmuyor. Bağlanmadan önce yeniden tasarlanmalı.

## Sıradaki adımlar (etki sırasıyla)

1. (Yapıldı) Kulüp ve il temsilcisi sporcusu için sayar, sporcunun sayımını onaylar. İzinler `firestore.rules` yayınlanınca çalışır; testi `ysports-mobile/scripts/kuralTesti.mjs`.
2. Şut ve kort haritası: olaya konum eklemek.
3. Efor ve dinlenme süresi (dövüş dalları).
4. GPS saatinden veri alma (yeni uygulama sürümü gerekir).

<!-- URETILEN TABLO -->

## Özet

76 dalda 569 ölçü. Yayın kaynağı olan dal: 45. Öbürlerinin listesi genel spor bilgisidir, yayınla doğrulanmadı.

| Nasıl ölçülür | Ölçü sayısı |
|---|---|
| Maç analizi | 326 |
| AI kamera | 93 |
| Ölçüm formu | 82 |
| Henüz yok | 17 |
| Ek cihaz gerekir | 37 |
| Çok kameralı sistem | 14 |

## Dal dal

| Dal | Maç analizinde sayılır (yeni) | AI kamera ve form (vardı) | Yapılabilir, henüz yok | Cihaz ya da özel kamera gerekir | Kaynak |
|---|---|---|---|---|---|
| Futbol | Şut, Pas, İkili mücadele, Çalım, Top kaybı, Top kazanma | Gol ve asist, Dakika, Şut tekniği | Saha konumu ve ısı haritası | Koşu mesafesi ve sprint, Hızlanma ve yavaşlama, Beklenen gol (xG) | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6806213/) [2](https://barcainnovationhub.fcbarcelona.com/blog/physical-kpis-in-modern-football-what-to-measure-and-why/) [3](https://geospatialworld.net/prime/case-study/location-and-business-intelligence/how-location-technology-helps-real-madrid-improve-team-performance-2/) |
| Basketbol | İki sayılık, Üç sayılık, Serbest atış, Ribaund, Asist, Top kaybı | Sayı, blok, top çalma, Atış tekniği, Sıçrama | Şut haritası | Oyuncu yükü | [1](https://www.researchgate.net/publication/326219561_Load_monitoring_system_in_top-level_basketball_team_Relationship_between_external_and_internal_training_load) |
| Voleybol | Smaç, Servis, Servis karşılama, Blok, Savunma, Sıçrama | Smaç kolu, Sıçrama yüksekliği (yaklaşık) | – | Sıçrama yükü | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9610012/) |
| Tenis | Birinci servis, İkinci servis, Kazandıran vuruş, Basit hata, Kısa ralli puanı, File puanı | Servis hareketi, Sıralama puanı | – | Servis hızı ve top yeri | [1](https://www.researchgate.net/publication/12114376_A_notational_analysis_of_elite_tennis_strategy) |
| Boks | Direkt, Kroşe, Aparkat, Savunma, Kombinasyon | Yumruk temposu, Galibiyet | – | Vuruş kuvveti | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC11023722/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC5747423/) |
| Güreş | Tek dalma, Çift dalma, Dalma savunması, Yerde teknik, Pasif uyarısı | Dalış girişi, Teknik puan | Efor ve dinlenme süresi | – | [1](https://academy.uww.org/app/uploads/2019/10/TECHNICAL-ACTICAL-ANALYSIS-OF-MEN’S-WRESTLING-A-CASE-STUDY-OF-THE-72ND-NATIONAL-ATHLETIC-MEET-OF-2017-IN-JAPAN.pdf) |
| Yüzme | Kulaç, Dönüş geçişi, Nefes | Derece, Kulaç tekniği (karada) | İlk 15 m süresi | Su altı kamerası | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9157519/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC12541611/) |
| Bisiklet | Tur geçişi, Atak, Ayakta pedal | Güç (watt), Güç / kilo, Pedal temposu | – | Kritik güç, Nabız | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7552657/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10858092/) |
| Halter | Koparma denemesi, Silkme denemesi, Ayağa kalkış, Jerk | Kaldırılan kilo, Squat açısı | Bar yolu | Bar hızı | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7552656/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC10534034/) |
| Cimnastik | Element, İniş, Düşme, Bağlantı | Zorluk ve uygulama puanı, Sıçrama | – | Eklem açısı (3B) | [1](https://www.frontiersin.org/journals/sports-and-active-living/articles/10.3389/fspor.2026.1798778/xml) |
| Su Topu | Şut, Pas, Fazla adam hücumu, Kurtarış, Top kaybı, Atılma | Dakika, Atış kolu | – | – | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5969033/) |
| Badminton | Servis, Smaç, File oyunu, Kazandıran vuruş, Basit hata | Hamle, Sıralama puanı | Kort konumu | – | [1](https://www.sciencedirect.com/science/article/abs/pii/S0960077920302344) |
| Masa Tenisi | Servis, Servis karşılama, Forehand, Backhand, Beşinci top | Vuruş temposu, Sıralama puanı | – | Top dönüşü | [1](https://ojs.srce.hr/kinesiology/article/download/21287/11778) |
| Judo | Atış denemesi, Tutuş alma, Yerde teknik, Atış savunması, Ceza (shido) | Uchikomi, Kazanma türü | Efor ve dinlenme süresi | – | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC5971839/) |
| Taekwondo | Gövde tekmesi, Baş tekmesi, Yumruk, Karşı atak, Dönerek tekme, Ceza | Tekme temposu, Galibiyet | – | Elektronik koruyucu verisi | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC12599103/) |
| Karate | El tekniği, Ayak tekniği, Karşı atak, Süpürme, Ceza | Kata temposu, Kata puanı | – | – | [1](https://core.ac.uk/download/78635665.pdf) |
| Okçuluk | 10 puan, Ok, Uzun nişan, İptal edilen çekiş | Skor, Nişan sabitliği | – | Kuvvet platformunda salınım, Tetik (clicker) süresi | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC12491234/) |
| Eskrim | Atak, Karşı atak, Savunma karşılık, Uzatma, Çift tuş | Hamle, Galibiyet | – | – | [1](https://napier-repository.worktribe.com/OutputFile/3960155) |
| Bowling | Strike, Spare, Split, Boş atış | Ortalama, Atış kolu | – | Top hızı ve dönüşü | genel bilgi |
| Golf | Fairway isabeti, Green isabeti, Kurtarma vuruşu, Tek putt, Ceza vuruşu | Handikap, Savuruş | Kazanılan vuruş (strokes gained) | Top uçuşu | [1](https://www.golfmonthly.com/features/the-game/what-is-strokes-gained-185460) |
| Binicilik | Engel, Tempo değişimi, Ret, Bölüm geçişi | Biniş duruşu, Etkinlik | – | At nabzı ve adımı | genel bilgi |
| Kayak | Kapı geçişi, Dönüş, Hat hatası, İniş tamamlama | Derece, Slalom duruşu | – | Hız ve hat (GPS) | [1](https://pubmed.ncbi.nlm.nih.gov/41653367/) |
| Snowboard | Numara, Temiz iniş, Tutuş (grab), Düşme | Hakem puanı, Dönüş, Havada kalma | – | – | genel bilgi |
| Kızak | İtiş geçişi, Viraj, Duvara temas | Derece, Kayış duruşu | – | Hız sensörü | genel bilgi |
| Buz Pateni (Sürat) | Tur geçişi, İtiş, Geçiş (sollama), Düşme | Derece, İtiş tekniği | – | – | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC9518014/) |
| Buz Hokeyi | Şut, Pas, Kontrollü bölge girişi, Karşılaşma (faceoff), Pak kaybı, Pak kazanma | Gol ve asist, Sopa vuruşu | – | Beklenen gol (xG), Paten hızı | [1](https://www.nhl.com/kraken/news/topic/analytics-with-alison/beyond-box-score-intro-to-hockey-analytics-335471754) |
| Kürek | Çekiş, 500 m geçişi, Kötü çekiş | 2000 m ergometre, Güç (watt), Çekiş tekniği | – | Kürek açısı ve kuvveti | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC7552657/) |
| Sörf | Dönüş manevrası, Havada manevra, Tüp, Dalga | Hakem puanı, Ayağa kalkış | – | – | [1](https://ro.uow.edu.au/smhpapers/5433) [2](https://ro.ecu.edu.au/ecuworkspost2013/536) |
| Dalış | Palet vuruşu, Kulak eşitleme, Dönüş geçişi | Palet tekniği, Etkinlik | – | Derinlik profili | genel bilgi |
| Yelken | Tramola, Kavança, Şamandıra geçişi, Start | Sarkma dayanıklılığı, Etkinlik | – | Tekne hızı ve rota (GPS) | genel bilgi |
| Atletizm | Adım, Ara geçiş, Atlama veya atma, Engel | Derece, Rüzgâr, Koşu tekniği | – | Yere temas süresi | [1](https://www.frontiersin.org/articles/10.3389/fspor.2022.834813/full) |
| Hentbol | Şut, 7 metre, Pas, Kurtarış, Top kaybı, Top kazanma | Gol, Atış kolu, Sıçrama | – | Koşu mesafesi ve sprint, Hızlanma ve yavaşlama | [1](https://www.researchgate.net/publication/359939917_External_Load_Analysis_in_Beach_Handball_Using_a_Local_Positioning_System_and_Inertial_Measurement_Units) |
| Hokey | Şut, Pas, Ceza köşesi, Çember girişi, Top kaybı, Top kazanma | Gol, Sopa vuruşu | – | Koşu mesafesi ve sprint, Hızlanma ve yavaşlama | [1](https://researchprofiles.canberra.edu.au/en/publications/field-hockey-from-the-performance-analysts-perspective-a-systemat/) |
| Kriket | Vuruş teması, Sınır vuruşu, Hedefli atış, Yakalama, Koşu | Koşu ve out, Atış kolu | – | Top hızı | [1](https://eprints.whiterose.ac.uk/92171/) |
| Frizbi | Pas, Yakalama, Savunma bloğu, Sayı pası, Disk kaybı | Dakika, Disk atışı | – | Koşu mesafesi ve sprint, Hızlanma ve yavaşlama | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8185146/) |
| Ragbi | Müdahale (tackle), Topla koşu, Pas, Ruck, Vuruş, Ceza | Sayı (try), Sürat testleri, Pas tekniği | – | Koşu mesafesi ve sprint, Hızlanma ve yavaşlama | [1](https://sportsmedicine-open.springeropen.com/track/pdf/10.1186/s40798-019-0232-x.pdf) |
| Curling | Draw, Takeout, Guard, Çizgi doğruluğu, Hız doğruluğu | Seçme testleri, Bırakış, Süpürme | – | – | [1](https://www.scitepress.org/Papers/2016/60446/60446.pdf) |
| Biatlon | Yatarak atış, Ayakta atış, Atış alanı geçişi, Ceza turu | Atış isabeti, Nişan sabitliği | – | Nabız | genel bilgi |
| Vücut Geliştirme | Zorunlu poz, Poz geçişi, Tamamlanan set | Hakem puanı, Poz tutuşu, Squat | – | – | genel bilgi |
| Serbest Güreş | Tek dalma, Çift dalma, Dalma savunması, Yerde çevirme, Pasif uyarısı | Dalış girişi, Teknik puan | Efor ve dinlenme süresi | – | [1](https://academy.uww.org/app/uploads/2019/10/TECHNICAL-ACTICAL-ANALYSIS-OF-MEN’S-WRESTLING-A-CASE-STUDY-OF-THE-72ND-NATIONAL-ATHLETIC-MEET-OF-2017-IN-JAPAN.pdf) |
| Grekoromen Güreş | Kol çekme, Göğüs göğüse atış, Yerde çevirme, Savunma, Pasif uyarısı | Uchikomi, Teknik puan | Efor ve dinlenme süresi | – | [1](https://academy.uww.org/app/uploads/2019/10/TECHNICAL-ACTICAL-ANALYSIS-OF-MEN’S-WRESTLING-A-CASE-STUDY-OF-THE-72ND-NATIONAL-ATHLETIC-MEET-OF-2017-IN-JAPAN.pdf) |
| Kickboks | Yumruk, Alçak tekme, Yüksek tekme, Savunma, Kombinasyon | Yumruk temposu, Tekme temposu, Galibiyet | – | – | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC11023722/) |
| MMA | Ayakta vuruş, Yere indirme, İndirme savunması, Yerde vuruş, Boğma veya kilit | Yumruk temposu, Bitiriş | Kontrol süresi | – | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6714373/) [2](https://pmc.ncbi.nlm.nih.gov/articles/PMC7579074/) |
| Tırmanma | Rota veya problem, Dinamik hamle, Dinlenme, Tutuş geçişi | Tırmanış hareketi, Barfiks | – | Parmak kuvveti | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC8980921/) |
| Dağ Bisikleti | Tur geçişi, Teknik bölüm, Ayak yere değme, Sollama | Derece, Pedal temposu | – | Güç ve nabız | genel bilgi |
| Kano | Çekiş, Kapı, Ara geçiş, Kapıya temas | Derece, Çekiş tekniği | – | Tekne hızı | [1](https://federations.canoeicf.com/sites/default/files/2025_canoe_slalom_competition_rules_final.pdf) |
| Olta Balıkçılığı | Atış, Vuruş (balık), Yem değişimi | Atış kolu, Etkinlik | – | – | genel bilgi |
| Açık Su Yüzme | Kulaç, Şamandıra geçişi, Yön bakışı, Beslenme molası | Derece, Kulaç tekniği (karada) | – | Rota (GPS) | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6437078/) |
| Ritmik Jimnastik | Alet yakalama, Dönüş (pivot), Sıçrayış, Denge, Alet düşürme | Zorluk ve uygulama puanı, Dönüş, Denge | – | – | genel bilgi |
| Trampolin | Element, Merkeze iniş, Yarım kalan seri | Puanlar, Havada kalma | – | Resmî uçuş süresi cihazı | [1](https://www.frontiersin.org/articles/10.3389/fspor.2024.1373481/full) |
| Yürüyüş | Adım, Tur geçişi, Teknik uyarı | Derece, Yürüyüş tekniği | – | Yerle temas kaybı | genel bilgi |
| Kros | Tur geçişi, Sollama, Yokuş atağı | Derece, Koşu tekniği | – | Nabız ve GPS | genel bilgi |
| Atıcılık | 10 puan, Atış, İptal edilen nişan, Uzun nişan | Skor, Nişan sabitliği | – | Namlu izleme cihazı | [1](https://pubmed.ncbi.nlm.nih.gov/28276913) |
| Köy Oyunları | Tur, Hamle, Kural hatası | Tempo, Etkinlik | – | – | genel bilgi |
| Kılıç Oyunları | Vuruş, Savunma, Kombinasyon, Kural hatası | Savuruş, Etkinlik | – | – | genel bilgi |
| Gösteri Sporları | Kaldırış (stunt), Takla, Sıçrayış, Düşme | Hakem puanı, Sıçrama | Senkron | – | genel bilgi |
| E-Spor | Öldürme, Asist, Ölüm, Hedef alma, Takım savaşı | Reyting, Galibiyet oranı, Oturuş | Oyun içi veri (API) | – | [1](https://opus.lib.uts.edu.au/bitstream/10453/144305/2/Performance%20analysis%20in%20esports%20combined%20v3%20Authors%20Manuscript.pdf) |
| Satranç | Hamle geçişi, Büyük hata, Kaçan fırsat, Taktik | Reyting, Oturuş | Hamle doğruluğu (motorla) | – | [1](https://www.lichess.org/page/accuracy) |
| Briç | Kontrat, Savunma, Deklarasyon hatası, Oyun hatası | Yüzde skoru, Oturuş | – | – | genel bilgi |
| Bilardo | Vuruş, Uzun vuruş, Savunma vuruşu, Faul | Ortalama, En yüksek seri, Isteka hareketi | – | – | genel bilgi |
| Dart | Triple 20, Bitiriş (double), 180, 100 üstü seri | Üç ok ortalaması, Bitiriş yüzdesi, Atış kolu | – | – | [1](https://mssanz.org.au/modsim2025/files/M01.aly.pdf) |
| Powerlifting | Squat denemesi, Bench denemesi, Deadlift denemesi | Toplam kilo, Squat açısı, Bench tekrarı | – | Bar hızı | genel bilgi |
| Parkur | Engel, İniş, Bölüm geçişi, Düşme | Hakem puanı, Sıçrama | – | – | genel bilgi |
| Triatlon | Bölüm geçişi, Kulaç, Değişim (T1, T2) | Derece, Koşu tekniği, Pedal temposu | – | Güç ve nabız | [1](https://pmc.ncbi.nlm.nih.gov/articles/PMC6714366/) |
| Dans Sporları | Figür, Dönüş, Müziğe uyum hatası, Denge kaybı | Hakem puanı, Dönüş | Müzikle eşleme | – | genel bilgi |
| Halk Oyunları | Figür, Sıra düzeni hatası, Müziğe uyum hatası | Hakem puanı, Tempo | Grup senkronu | – | genel bilgi |
| Hava Sporları | Kalkış, Hedefe iniş, Dönüş noktası | Duruş, Etkinlik | – | Uçuş kaydı (GPS) | genel bilgi |
| Kaykay | Numara, Temiz iniş, Kayma (grind), Düşme | Hakem puanı, Havada kalma, Denge | – | – | genel bilgi |
| Modern Pentatlon | Eskrim tuşu, Atış, Engel, Bölüm geçişi | Toplam puan, Hamle, Nişan | – | – | genel bilgi |
| Muay Thai | Yumruk, Tekme, Diz, Dirsek, Klinç, Savunma | Diz vuruşu, Tekme temposu, Galibiyet | – | – | [1](https://core.ac.uk/download/74504093.pdf) |
| Oryantiring | Kontrol noktası, Rota seçimi, Harita hatası | Derece, Koşu tekniği | – | Rota (GPS) | genel bilgi |
| Otomobil Sporları | Tur geçişi, Sollama, Fren noktası, Hat hatası | Derece, Oturuş | – | Araç verisi (telemetri) | genel bilgi |
| Wushu KungFu | Element, Sıçrayış, Denge, Uygulama hatası | Hakem puanı, Form temposu, Denge | – | – | genel bilgi |
| Geleneksel Güreşler | Oyun denemesi, Paça alma, Savunma, Tutuş alma | Dalış girişi, Galibiyet | Efor ve dinlenme süresi | – | genel bilgi |
| Geleneksel Atlı Sporlar | Cirit veya ok atışı, Kaçış, Kural hatası | Biniş duruşu, Atış kolu, Etkinlik | – | – | genel bilgi |
| Buz Pateni (Artistik) | Atlayış, Spin, Adım dizisi, Düşme | Teknik puan (TES), Dönüş, Havada kalma | – | Dönüş hızı ölçümü | genel bilgi |
