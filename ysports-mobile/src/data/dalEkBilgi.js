/**
 * DALA ÖZEL EK KONULAR — bütün dallarda ortak olan 10 konuya ek. Yalnız belgesi okunmuş olan yazılır, kendi sözümüzle.
 * Ücret (her yıl değişir), kilo, sıklet, beslenme ve sağlık öğüdü YAZILMAZ. Kural eskiyse metinde söylenir.
 * [kimlik, örnek soru, tanıma kuralı (sade metinde), cevap, kaynak, okunduğu gün]
 */
const MT = 'muaythai.gov.tr', G = '2026-12-28';
const SEMINER = 'muaythai.gov.tr (seminer videoları, 2021)', G2 = '2026-12-29';   // otomatik altyazıdan; yalnız açıkça anlaşılan
const TBAD = 'badminton.org.tr', TAT = 'taf.gov.tr (Atıcılık Federasyonu)', TAF = 'taf.org.tr', GT = 'Atletizm Federasyonu talimatları (Spor Hizmetleri Genel Müdürlüğü)';
// Federasyonların ortak sorularının tanıma kuralları
const TAKVIM = /\b(takvim\w*|(sampiyona|yaris|musabaka|lig)\w* .*ne zaman|hangi tarih\w*|tarihleri\w*|2027 .*(yaris|sampiyona)\w*)\b/;
const LISANS = /\b(lisans\w* .*(belge|evrak|kac yas|yenile|gerek|iste)\w*|kac yas\w* .*lisans\w*|vize\w*)\b/;
const TRANSFER = /\b(transfer\w*|kulu(p|b)\w* .*(degis|ayril|gec|birak)\w*|muvafakat\w*|ilisiksiz\w*)\b/;
const ITIRAZ = /\b(itiraz\w*|juri\w*|hakem\w* .*(yanlis|hata|haksiz)\w*)\b/;
/** Atletizm, yürüyüş ve kros aynı federasyona bağlıdır. Ayrıntı ve denetim: YSPORTS_EGITIM/FEDERASYONLAR/29_ATLETIZM.md */
const ATLETIZM = [
  ['at_lisans', 'Lisans ve vize için ne gerekir?', LISANS,
    'Gençlik ve spor il ya da ilçe müdürlüğüne başvurulur. Sağlık raporu ve fotoğraf, kulüp lisansında kulüp belgesi, 18 yaş altında veli izni istenir. Lisans 7 yaşından itibaren verilir. Her sezon vize gerekir; sezon 1 Kasım-31 Ekim arasıdır. Vizesiz yarışamazsın, son güne bırakma.', GT, G2],
  ['at_transfer', 'Kulübümü nasıl değiştiririm?', TRANSFER,
    'Kulübün onay verirse ve bu sezon onun adına yarışmadıysan geçebilirsin; millî yarışmalar gibi bazı yarışlar sayılmaz. Sözleşme, 18 yaş altında veli izni gerekir. Sezonda en çok iki transfer yapılır. Onay yoksa bekleme süresi ve yaş sınırı vardır; il değiştirmek gibi istisnalar da var. Durumunu il müdürlüğüne sor.', GT, G2],
  ['at_itiraz', 'Sonuca nasıl itiraz ederim?', ITIRAZ,
    'Sonuç açıklandıktan sonra en geç 30 dakika içinde ilgili başhakeme itiraz edilir. Karar değişmezse jüriye ücretli yazılı başvuru yapılır. Yaş kategorisi itirazı yarıştan önce teknik delegeye yapılır. Ayrıntı yarışmanın statüsünde yazar.', GT, G2],
  ['at_takvim', '2027 takviminde neler var?', TAKVIM,
    '2027 taslak takviminde Türkiye şampiyonaları: yürüyüş 18 Nisan, U20 5-6 Haziran, U18 11-13 Haziran, büyükler 31 Temmuz-1 Ağustos, kros 13 Kasım. Tarihler değişebilir; federasyonun sitesinden bak.', TAF, G2],
  ['at_master', '35 yaş üstü yarışabilir mi?', /\b(master\w*|veteran\w*|(3[5-9]|[4-9]\d) yas\w*)\b/,
    'Evet. 35 yaşını dolduran, vizeli lisansla master yarışlarına katılabilir. Engel ve alet ölçüleri genel kategoriden farklı olabilir. Her yarış master sporculara açık değildir; yarışmanın statüsüne bak.', GT, G2],
];
export const DAL_EK = Object.freeze({
  // Ayrıntı: YSPORTS_EGITIM/FEDERASYONLAR/30_BADMINTON.md
  12: [
    ['ba_set', 'Set kaç sayı?', /\b(set\w*|kac sayi\w*|3 ?x ?(15|21)|(15|21) sayi\w*|sayi sistem\w*|mac\w* nasil kazan\w*)\b/,
      '4 Ocak 2027\'den itibaren maçlar 15 sayılık 3 set üzerinden oynanır. O güne kadar setler 21 sayılıktır. Uzatma ve ara için güncel oyun kurallarına bak.', TBAD, G2],
    ['ba_lisans', 'Lisans ve vize için ne gerekir?', LISANS,
      'Lisans 6-85 yaş arasında alınır. Sağlık raporu, fotoğraf ve 18 yaş altında veli izniyle e-Devlet\'ten ya da il veya ilçe müdürlüğüne başvurulur. Kulüp lisansında kulübün belgesi de gerekir. Her sezon vize yaptırılır.', TBAD, G2],
    ['ba_transfer', 'Kulübümü nasıl değiştiririm?', TRANSFER,
      'Kulübün izin verirse ve bu sezon onun adına resmî yarışmaya çıkmadıysan geçebilirsin; millî yarışma ve seçmeler sayılmaz. İzin yoksa iki sezon yarışmadan beklemen gerekir. Okul ya da il değişikliğinde özel yollar vardır; il müdürlüğüne sor.', TBAD, G2],
    ['ba_takvim', '2027 Türkiye şampiyonaları ne zaman?', TAKVIM,
      '2027 taslak takviminde Türkiye şampiyonaları: U17 1-5 Şubat, U19 24-28 Şubat, U15 7-11 Nisan, U11 21-25 Nisan, U13 9-13 Haziran. Tarihler değişebilir; federasyonun sitesinden bak.', TBAD, G2],
    ['ba_kategori', 'Kaç kategoride oynayabilirim?', /\b(kac kategori\w*|(iki|uc|2|3) kategori\w*|(tek|cift|karisik)\w* .*(birlikte|ayni anda|ikisi)\w*)\b/,
      '2026 kurallarında Türkiye Şampiyonası\'nda en fazla iki kategoride oynanabiliyordu. Vizeli lisansın olmalı. Yeni sezon için yarışmanın kurallarına bak.', TBAD, G2],
    ['ba_itiraz', 'Maça nasıl itiraz edilir?', ITIRAZ,
      'Hemen antrenörüne ya da kafile idarecine söyle. İtiraz, sonraki tura geçilmeden dilekçeyle ve itiraz bedeli yatırılarak yapılır; video varsa eklenir. Maç ancak kural hatası kabul edilirse tekrarlanır.', TBAD, G2],
    ['ba_yurtdisi', 'Yurt dışındaki turnuvaya kendi imkânımla gidebilir miyim?', /\b(yurt ?dis\w*|uluslararasi turnuva\w*|kendi imkan\w*)\b/,
      'Bu ya da önceki sezonun Türkiye Şampiyonası\'nda yaş grubunda ilk 8\'e, büyüklerde ilk 16\'ya girdiysen başvurabilirsin. Belgeler son başvurudan en az 7 gün önce federasyonun sistemine yüklenir ve onay gerekir. 18 yaşından küçüksen veli izni ve sorumlu antrenör şarttır.', TBAD, G2],
    ['ba_mazeret', 'Yarışmaya ya da kampa gidemezsem ne olur?', /\b(mazeret\w*|(yaris|kamp|turnuva|musabaka|sampiyona)\w* .*(gidemez|gidemem|gitmez|katilamaz)\w*)\b/,
      'Haklı mazeretini en az üç gün önce yazılı bildir; millî takım ya da kamp davetini cevapsız bırakma. Bildirmezsen ceza alabilirsin. Ceza verilirse itiraz süresi kısadır; ailen ve kulübünle hemen görüş.', TBAD, G2],
  ],
  31: [...ATLETIZM,
    ['at_alet', 'U18 ve U20\'de gülle kaç kilogram?', /\b(gulle\w*|(alet|cirit|disk|cekic)\w* .*(agirli|kac|gram)\w*)\b/,
      '2026 kulüpler yarışmalarında gülle U18\'de kızlar için 3, erkekler için 5 kilogramdı. U20\'de kızlar için 4, erkekler için 6 kilogramdı. Öteki aletler ve yeni sezon için yarışmanın statüsüne bak.', TAF, G2],
    ['at_yol', 'Halk koşusuna ya da maratona yaşım tutar mı?', /\b(maraton\w*|halk kosu\w*|yol (kosu|yaris)\w*|patika\w*|ultra\w*)\b/,
      '16 yaşından küçükler ve yıldızlar kategorisi, 10 kilometre ve daha uzun özel yarışlara katılamaz. Maratondan uzun yarışlar 18 yaş ve üstü içindir. Yarışın izinli olduğundan emin ol ve kurallarını oku.', GT, G2]],
  51: [...ATLETIZM,
    ['at_yuruyus', 'Yaşıma göre kaç kilometre yürürüm?', /\b(mesafe\w*|kac (kilometre|km|metre)\w*|ne kadar yuru\w*)\b/,
      '2026 Türkiye şampiyonasında U16 için 3, U18 ve U20 için 5, büyükler için 10 kilometre ve yarı maraton vardı. 2027 için yarışmanın statüsüne bak.', TAF, G2]],
  52: [...ATLETIZM,
    ['at_kros', 'Kros yarışında kaç kilometre koşarım?', /\b(mesafe\w*|kac (kilometre|km|metre)\w*|ne kadar kos\w*)\b/,
      '2027 kulüpler kros liginde kızlar ve erkekler aynı mesafeyi koşar: U18 3, U20 4,5, büyükler 7,5 kilometre. Başka kros yarışlarında mesafe değişebilir; yarışmanın statüsüne bak.', TAF, G2]],
  // Silah edinme, taşıma ve bakım bilgisi BİLEREK verilmez. Ayrıntı: YSPORTS_EGITIM/FEDERASYONLAR/28_ATICILIK.md
  53: [
    ['ac_silah', 'Silah ve mühimmat işlemlerini kime sorarım?', /\b((silah|tufe(k|g)|tabanca|muhimmat|fisek|mermi)\w* .*(al(ir|abilir|mak|ma|inir|ayim)|satin|tasi|ruhsat|izin|bakim|temizl|nereden|fiyat|belge)\w*|ruhsat\w*)\b/,
      'Silah ve mühimmat edinme, taşıma ve bakım konusunda bilgi vermiyorum. Bunu kulübüne ve gençlik ve spor il müdürlüğüne sor. Poligonda antrenörünün ve görevlilerin talimatına uy.', TAT, G2],
    ['ac_emniyet', 'Poligonda emniyet kuralları neler?', /\b(emniyet\w*|guvenli\w*|poligon\w*|atis (hatti|saha|alan)\w*|kulaklik\w*|gozluk\w*)\b/,
      'Silah yalnız atış hattında ve görevlinin komutuyla doldurulur. Her zaman hedefe doğru tutulur, kimseye çevrilmez. "Dur" denince hemen dur. Komut olmadan silaha dokunma. Ayrılmadan önce silahın boş olduğunu görevliye kontrol ettir. Kulak ve göz koruyucu kullan, tehlikeyi hemen bildir.', TAT, G2],
    ['ac_basla', 'Yeni başlıyorum, hemen atış yapabilir miyim?', /\b(yeni basl\w*|(ilk kez|hemen) .*atis\w*|baslangic kurs\w*|kurs\w*|nasil basla\w*|basla(mak|yabilir)\w*)\b/,
      'Hayır. Vizeli lisansı olmayan atış yapamaz ve atış sahasına giremez. Yeni başlayanlara antrenör en az 10 günlük başlangıç kursu verir. 18 yaşından küçüksen kurs ve emniyet belgelerini velin imzalar. Güncel uygulamayı kulübüne sor.', TAT, G2],
    ['ac_lisans', 'Lisans ve vize için ne gerekir, kaç yaşında çıkar?', LISANS,
      'Havalı ve ateşli dallarda 9 yaşını, plak atışlarında 12 yaşını bitirmiş olman gerekir. İl ya da ilçe müdürlüğüne sağlık raporu ve fotoğrafla başvurulur; 18 yaş altında veli izni, kulüp lisansında kulüp belgesi istenir. Lisans her sezon vize ister, vizesiz yarışılmaz.', TAT, G2],
    ['ac_kucuk', 'U12 ve U15\'te nasıl yarışılır?', /\b(u ?1[25]\w* .*(atis|yaris|sure|destek|kac dakika)\w*|kac atis\w*|destek\w* .*(kullan|serbest)\w*)\b/,
      '2026 kurallarında U12 yalnız havalı silahla yarışır, 30 atış yapar ve destek kullanabilir. U15 40 atış yapar. İkisinin süresi 50 dakikadır. Yeni sezon ve öteki yaşlar için yarışmanın statüsüne bak.', TAT, G2],
    ['ac_basvuru', 'Yarışmaya nasıl başvururum, gidemezsem ne olur?', /\b((yaris|musabaka|kupa|sampiyona)\w* .*(basvur|katil|kayit|gidemez|gidemem|gitmez)\w*|mazeret\w*|e ?taf\w*)\b/,
      'Başvuru, yarışma genelgesinde yazan yoldan ve sürede yapılır; 2027 Türkiye Kupası için federasyonun E-TAF sistemi kullanılır. Kimliğin ve vizeli lisansın yanında olsun. Gidemeyeceksen mazeretini bildir; bildirmezsen yaptırım uygulanır ve sonraki yarışmaya alınmayabilirsin.', TAT, G2],
    ['ac_transfer', 'Kulübümü nasıl değiştiririm?', TRANSFER,
      'Sezonda bir kez transfer yapılır. Kulübün izin verirse ve o sezon onun adına resmî yarışmaya çıkmadıysan geçebilirsin; millî yarışma ve seçmeler sayılmaz. İzin yoksa genelde iki yıl beklenir, istisnalar vardır. 18 yaş altında veli izni gerekir. Durumunu il müdürlüğüne sor.', TAT, G2],
    ['ac_itiraz', 'Hakem kararına nasıl itiraz edilir?', ITIRAZ,
      'İtirazı takım idarecin ya da antrenörün, belirlenen süre içinde jüriye yazılı yapar. İtiraz ücretlidir; haklı bulunursan ücret geri verilir. Süre yarışmanın genelgesinde yazar; beklemeden antrenörüne söyle.', TAT, G2],
  ],
  70: [
    ['mt_vurus', 'Yaşıma göre hangi vuruşlar yasak?', /(kafaya|basa|yuze) .*(vur|diz|dirsek|yumruk|tekme|yasak|serbest)|yas\w* .*(vurus|dirsek|diz|tekme)\w* .*(yasak|serbest)|vurus\w* .*yasak\w*/,
      'Uluslararası kurallarda (2021) 16-17 yaşta kafaya diz ve dirsek, 14-15 yaşta kafaya her vuruş yasak. Büyüklerde böyle bir kısıt yok. Türkiye\'deki belgeler küçük yaşlarda birbirinden farklı yazıyor; okul maçı ile federasyon şampiyonası da farklı olabilir. Maçtan önce o yarışmanın talimatını antrenörünle oku.', MT, G],
    ['mt_faul', 'Hangi hareketler faul?', /\b(faul\w*|yasak hareket\w*|kural ihlal\w*|diskalifiye\w*|(neler|ne|hareketler\w*) yasak\w*)\b/,
      'Başlıca fauller: kasığa vurmak, kafa atmak, ısırmak, göze bastırmak, boğmak, eklem kilitlemek, çelme takmak, ipi tutmak ve yerdeki rakibe vurmak. Aynı faulde üçüncü sefer uyarı yerine ceza gelir. Bir maçta 3 ceza diskalifiyedir; ağır faulde hakem doğrudan diskalifiye edebilir. (Uluslararası kurallar, 2021)', MT, G],
    ['mt_puan', 'Hakemler nasıl puan veriyor?', /\b(puanlama\w*|hakem\w* .*puan\w*|mac\w* .*puan\w*|(vurus|tekme|yumruk|diz|dirsek)\w* .*puan\w*|puan (al|getir|kazan)\w*|raun\w* .*kazan\w*|mac\w* nasil kazan\w*)\b/,
      'Yumruk, tekme, diz ya da dirsek; güçlü, temiz ve engellenmeden hedefe değerse sayılır. Eldivene, önkola ya da kaval kemiğine gelen ve dengeyi bozmayan vuruş sayılmaz. Raundu kazanan 10 puan alır, öteki farka göre 9, 8 ya da 7 alır. (Uluslararası kurallar, 2021)', MT, G],
    ['mt_raunt', 'Maç kaç raunt, kaç dakika?', /\b(raun\w*|raund\w*|kac dakika\w*|mac\w* (suresi|ne kadar sur\w*)|dinlenme suresi\w*)\b/,
      'Federasyonun müsabaka talimatında maç 3 raunt, aralar 1 dakikadır. Raunt süresi: Büyükler 3 dakika, Gençler 2 dakika, Yıldızlar 1,5 dakika, Minikler 1 dakika. Talimatta tarih yazmıyor; okul sporlarında süreler farklı olabilir.', MT, G],
    ['mt_malzeme', 'Maçta hangi malzemeler gerekir?', /\b(malzeme\w*|ekipman\w*|koruyucu\w*|eldiven\w*|kask\w*|dislik\w*|bandaj\w*|kiyafet\w*|sort\w*|ne giy\w*|kavallik\w*)\b/,
      'Uluslararası amatör kurallarda (2021) kask, dişlik, kasık koruyucu, kaval koruyucu, dirseklik ve onaylı eldiven zorunludur. Bandaj her el için en çok 5 metre uzunluğunda, 5 santim genişliğinde olur. Vücut ve göğüs koruyucu yaşa ve kategoriye göre değişir. Hangisini senin getireceğin yarışmanın talimatında yazar.', MT, G],
    // Telefon klavyesi "khan"ı "kan" diye düzeltir; yalnız sınav, derece, sıra ile birlikteyse khan sayılır.
    ['mt_khan', 'Khan (kuşak) sırası nasıl?', /\b(khan\w*|(kacinci|kac) kan\w*|\d+ kan\w*|kan (sinav|derece|sira)\w*|kusak\w*|kusag\w*|prad?j\w*|praj\w*)\b/,
      'Sıra: 1 beyaz, 2 sarı, 3 sarı-beyaz, 4 yeşil, 5 yeşil-beyaz, 6 mavi, 7 mavi-beyaz, 8 kahverengi, 9 kahverengi-beyaz, 10 kırmızı. Sınav talimatında iki sınav arasında dereceye göre 3 ile 6 ay beklenir ve 100 üzerinden 60 gerekir. 10. khan sınavını federasyon yapar. Belgeler bekleme süresinde ve sınav aylarında farklı yazıyor; tarihi il temsilcinden öğren.', MT, G],
    ['mt_sart', '2027 şampiyonasına katılma şartları neler?', /\b(?!mac gun)((sampiyona|musabaka|yarisma|turnuva|mac)\w* .*(katil|sart|gerek|basvur|gir)\w*|katil\w* .*sart\w*|il birincilig\w*|bolge sampiyona\w*|turkiye sampiyonasi\w*)\b/,
      '2027 bölge şampiyonası için 2027 vizeli lisans, federasyonun yarışma sistemi kaydı ve yeterli khan gerekir: Gençler en az 4., U24 en az 6., Elite Büyükler en az 9. khan. Önce il birinciliği yapılır. Kafile listesini il müdürlüğü onaylar.', MT, G],
    ['mt_takvim', '2027 takviminde neler var?', /\b(takvim\w*|(sampiyona|mac|yaris|turnuva|musabaka|lig)\w* .*ne zaman|hangi tarih\w*|tarihleri\w*|2027 .*(yaris|sampiyona|turnuva|mac)\w*)\b/,
      '2027 taslak takviminde: bölge şampiyonaları ocak sonundan marta kadar, U24 ve Elite Büyükler Türkiye Şampiyonası 12-18 Nisan, Gençler Türkiye Şampiyonası 21-26 Eylül. Takvim taslaktır, değişebilir. Bölgenin kesin günü ve yeri için federasyonun sitesine bak.', MT, G],
    ['mt_transfer', 'Kulübümü nasıl değiştiririm?', /\b(transfer\w*|kulu(p|b)\w* .*(degis|ayril|gec|birak)\w*|ilisiksiz\w*|vize\w*|lisans\w* .*(belge|evrak|kac yas|yenile)\w*)\b/,
      'Lisans için gençlik ve spor il ya da ilçe müdürlüğüne başvurulur. Sağlık raporu ve 18 yaş altında veli izni istenir. Lisans her yıl vize ister; sezon 1 Ocak-31 Aralık arasıdır. Transfer sezonda bir kez yapılır ve genelde eski kulübün onayı gerekir. Onay yoksa özel durumlar var; il müdürlüğüne sor.', MT, G],
    ['mt_terim', 'Hareketlerin Tayca adları ne?', /\b(tayca\w*|tay dil\w*|terim\w*|sok|sawk|teep|tae|kao|klinc\w*|clinch|(tekme|dirsek|diz|yumruk)\w* (cesit|tur|ad|isim)\w*)\b/,
      'Federasyonun sözlüğünden: matt naa dhrong direkt yumruk, maat suey aparkat, sok tee yatay dirsek, sawk glab döner dirsek, teep dhrong ön düz tekme, tae glaang orta seviye tekme, tae tud yüksek tekme, kao dhrong düz diz, kao loy uçan diz, djab-ko klinç. Yazılışlar kaynaktan kaynağa değişir.', MT, G],
    ['mt_waikru', 'Wai Kru nedir?', /\b(wai ?kru\w*|waikru\w*|mongkon\w*|saygi dansi\w*|mac oncesi dans\w*|ram muay)\b/,
      'Wai Kru, maçtan önce ustaya saygıyı gösteren törensel danstır. Uluslararası kurallarda (2021) maç öncesi zorunludur ve başa mongkon denen bant takılır. Kask, selamlaşma bittikten sonra takılır.', MT, G],
    ['mt_komut', 'Hakemin komutları ne demek?', /\b(komut\w*|yud|yaek|yak|cok ne demek|hakem\w* ne (di|soyl)\w*|hakem\w* .*(isaret|soz)\w*)\b/,
      'Üç temel komut var: "yud" dur, "yaek" ayrıl ve bir adım geri çekil, "çok" devam et. Uymamak fauldür. (Uluslararası kurallar, 2021)', MT, G],
    ['mt_gun', 'Maç günü sırasıyla ne olur?', /\b(mac gun\w*|ring\w* .*(gir|cik)\w*|mac\w* (akis|sira)\w*|mac\w* nasil basla\w*|selamlas\w*|anons\w*)\b/,
      'Ringe eldivenle ama kasksız girilir. Mongkon ringde takılır, hakem malzemeyi kontrol eder ve Wai Kru yapılır (en çok 2 dakika). Sporcular selamlaşır, köşede mongkon çıkar, kask takılır ve maç başlar. Adın okunup gong çaldıktan sonra 2 dakika içinde gelmezsen maçı kaybedersin.', SEMINER, G2],
    ['mt_sayma', 'Sayma, nakavt ve eşitlik nasıl işler?', /\b(nakavt\w*|knock ?out|say(ma|ar|il|im|iyor)\w*|kaca kadar say\w*|berabere\w*|esit\w*|havlu at\w*)\b/,
      'Darbeyle sarsılan sporcuya hakem en az 8\'e kadar sayar; 10\'da nakavt olur. Sayım sürerken havlu atılması sayımı kesmez. Büyüklerde bir rauntta 3 ya da maçta 4 sayım, 16-17 yaşta bir rauntta 2 ya da maçta 3 sayım, daha küçüklerde maçta 2 sayım maçı bitirir. Vuruşlar eşitse önce daha güçlü vurana, sonra daha az yorulana, sonra daha atak olana bakılır. Nakavttan sonra spora ne zaman döneceğine doktor karar verir.', SEMINER, G2],
    ['mt_kose', 'Köşede kurallar neler, kasığa darbe gelirse ne olur?', /\b(kose\w*|kasi(k|g)\w*|(rakib|baska)\w* .*(suyu|sise)\w*|raun\w* aras\w*)\b/,
      'Raunt arasında ringe yalnız bir antrenör girer. Ağızdan su püskürtmek ve ıslak havlu sallamak yasaktır. Köşedekilerin kötü davranışı sporcuya ceza getirebilir. Rakibin şişesinden su içme; içinde yasaklı madde olabilir. Kasığa darbe alıp devam edemeyene 5 dakikaya kadar ara verilir; ara bitince de devam etmezse maçı rakibi kazanır. Acın sürüyorsa doktora söyle.', SEMINER, G2],
    ['mt_rakip', 'Rakibimi nasıl incelerim, maça nasıl hazırlanırım?', /\b(rakib\w* .*(incele|analiz|tani|coz|izle|calis|oku)\w*|rakip analiz\w*|taktik\w*|strateji\w*|zihin\w*|zihn\w*|heyecan\w*|mac\w* .*hazirlan\w*)\b/,
      'Rakibinin maçlarını izle: Maça nasıl başlıyor, en çok hangi tekniği kullanıyor, bloktan sonra ne yapıyor, ne zaman yoruluyor? Güçlü ve zayıf yanlarını yaz, yanına kendi güçlü ve zayıf yanlarını da yaz. Antrenörünle bir ana plan ve bir yedek plan yap. Maçtan önce maçı gözünde canlandırmak da federasyon seminerinde önerilir.', SEMINER, G2],
    ['mt_pro', 'Amatör ile profesyonel maç farkı ne?', /\b(amator\w*|profesyonel\w* (mac|dovus|musabaka|muay)\w*|profesyonel\w* .*fark\w*)\b/,
      'Amatörde maç en çok 3 raunttur, kask ve kavallık takılır, amaç puan almaktır. Profesyonelde maç 5 raunt, her raunt 3 dakikadır; kask ve kavallık yoktur ve vuruşun etkisi öne çıkar. Profesyonelde sonuç maç bitince açıklanır. Türkiye\'de bu organizasyonlar federasyondan izin ister.', SEMINER, G2],
  ],
});
