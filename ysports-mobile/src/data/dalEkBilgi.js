/**
 * DALA ÖZEL EK KONULAR — bütün dallarda ortak olan 10 konuya ek. Yalnız belgesi okunmuş olan yazılır, kendi sözümüzle.
 * Ücret (her yıl değişir), kilo, sıklet, beslenme ve sağlık öğüdü YAZILMAZ. Kural eskiyse metinde söylenir.
 * [kimlik, örnek soru, tanıma kuralı (sade metinde), cevap, kaynak, okunduğu gün]
 */
const MT = 'muaythai.gov.tr', G = '2026-12-28';
const SEMINER = 'muaythai.gov.tr (seminer videoları, 2021)', G2 = '2026-12-29';   // otomatik altyazıdan; yalnız açıkça anlaşılan
export const DAL_EK = Object.freeze({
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
