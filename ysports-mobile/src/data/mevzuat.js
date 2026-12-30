/**
 * MEVZUAT — hukuk kontrolünün dayandığı maddeler. Kısa ve kendi cümlelerimizle özet; aslı bağlantıda.
 * Kaynak: mevzuat.gov.tr (resmî konsolide metin). Anayasa baştan sona, öteki kanunların ilgili maddeleri 28.12.2026'da okundu.
 * KVKK m.12/5, 13, 14 ile Ceza Kanunu m.135 ve 138: 30.12.2026'da okundu.
 * Hukuki görüş değildir. Madde eklerken aslını oku; numarayı ve özeti ezberden yazma.
 */
export const OKUNDU = '2026-12-28';
const adres = (no, tur = 1, tertip = 5) => `https://www.mevzuat.gov.tr/MevzuatMetin/${tur}.${tertip}.${no}.pdf`;
export const KANUNLAR = {
  anayasa: { ad: 'Anayasa', no: 2709 }, kvkk: { ad: 'Kişisel Verilerin Korunması Kanunu', no: 6698 }, medeni: { ad: 'Türk Medeni Kanunu', no: 4721 },
  borclar: { ad: 'Türk Borçlar Kanunu', no: 6098 }, eimza: { ad: 'Elektronik İmza Kanunu', no: 5070 }, internet: { ad: 'İnternet Yayınları Kanunu', no: 5651 },
  eticaret: { ad: 'Elektronik Ticaret Kanunu', no: 6563 }, spor: { ad: 'Spor Kulüpleri ve Spor Federasyonları Kanunu', no: 7405 }, ticaret: { ad: 'Türk Ticaret Kanunu', no: 6102 },
  vuk: { ad: 'Vergi Usul Kanunu', no: 213, tertip: 4 }, ceza: { ad: 'Türk Ceza Kanunu', no: 5237 }, fikir: { ad: 'Fikir ve Sanat Eserleri Kanunu', no: 5846, tertip: 3 },
  gsb: { ad: '3289 sayılı Gençlik ve Spor Hizmetleri Kanunu', no: 3289 }, kdv: { ad: 'Katma Değer Vergisi Kanunu', no: 3065 }, kurumlar: { ad: 'Kurumlar Vergisi Kanunu', no: 5520 },
  // Yönetmelikler: kendi adresleri var.
  sponsorluk: { ad: 'Sponsorluk Yönetmeliği', url: 'https://www.mevzuat.gov.tr/File/GeneratePdf?mevzuatNo=4193&mevzuatTur=KurumVeKurulusYonetmeligi&mevzuatTertip=5' },
  sosyalag: { ad: 'Sosyal Ağ Çocuk Koruma Yönetmeliği', url: 'https://www.resmigazete.gov.tr/eskiler/2026/10/20261010-15.pdf' },
  ileti: { ad: 'Ticari İleti Yönetmeliği', url: 'https://www.mevzuat.gov.tr/File/GeneratePdf?mevzuatNo=20914&mevzuatTur=KurumVeKurulusYonetmeligi&mevzuatTertip=5' },
};
export const kanunAdresi = (k) => KANUNLAR[k].url || adres(KANUNLAR[k].no, 1, KANUNLAR[k].tertip);

/** anahtar: [kanun, madde, özet] */
export const MADDELER = {
  ay10: ['anayasa', '10', 'Herkes kanun önünde eşittir. Çocuklar için alınan koruyucu önlemler eşitliğe aykırı sayılmaz.'],
  ay11: ['anayasa', '11', 'Anayasa yalnız devleti değil, kuruluşları ve kişileri de bağlar.'],
  ay17: ['anayasa', '17', 'Kimsenin vücut bütünlüğüne dokunulamaz; rızası olmadan bilimsel deneye tabi tutulamaz.'],
  ay20: ['anayasa', '20', 'Kişisel veri ancak kanunda yazan hâllerde ya da açık rızayla işlenir. Kişi verisini öğrenebilir, düzelttirebilir, sildirebilir.'],
  ay26: ['anayasa', '26', 'Düşünceyi açıklama serbesttir; başkasının şöhreti ve özel hayatı bunun sınırıdır.'],
  ay41: ['anayasa', '41', 'Çocuğun yüksek yararı esastır; çocuk istismara karşı korunur.'],
  ay48: ['anayasa', '48', 'Herkes sözleşme yapmakta serbesttir.'],
  ay50: ['anayasa', '50', 'Kimse yaşına ve gücüne uymayan işte çalıştırılamaz; küçükler özel olarak korunur.'],
  ay58: ['anayasa', '58', 'Gençler alkol, uyuşturucu, kumar gibi kötü alışkanlıklardan korunur.'],
  ay59: ['anayasa', '59', 'Spor her yaşta geliştirilir, başarılı sporcu korunur.'],
  kv4: ['kvkk', '4', 'Veri belirli ve meşru bir amaç için, amaca yetecek kadar ve gerekli süre boyunca işlenir.'],
  kv5: ['kvkk', '5', 'Kişisel veri açık rızayla ya da maddede sayılan hâllerde işlenir.'],
  kv6: ['kvkk', '6', 'Sağlık verisi gibi özel nitelikli verinin işlenmesi kural olarak yasaktır.'],
  kv7: ['kvkk', '7', 'İşleme sebebi ortadan kalkınca veri silinir, yok edilir ya da anonim hâle getirilir.'],
  kv9: ['kvkk', '9', 'Yurt dışına aktarım için yeterlilik kararı ya da standart sözleşme gibi bir güvence aranır.'],
  kv10: ['kvkk', '10', 'Veri alınırken kişiye kimin, neden, ne topladığı ve hakları anlatılır.'],
  kv11: ['kvkk', '11', 'Kişi, yalnız otomatik analizle aleyhine çıkan sonuca itiraz edebilir.'],
  kv12: ['kvkk', '12', 'Veri sorumlusu veriyi korumak ve denetlemek zorundadır.'],
  kv12i: ['kvkk', '12/5', 'Veri kanuna aykırı yolla ele geçirilirse en kısa sürede ilgili kişiye ve Kurul\'a bildirilir.'],
  kv13: ['kvkk', '13', 'Başvuru en geç 30 günde sonuçlanır. Ret gerekçeli olur; cevap yazılı ya da elektronik verilir.'],
  kv14: ['kvkk', '14', 'Cevap gelmezse ya da yetersizse kişi, cevaptan sonra 30, başvurudan sonra en geç 60 gün içinde Kurul\'a gider.'],
  tm14: ['medeni', '14 ve 16', 'Küçük, yasal temsilcisinin rızası olmadan kendi işlemiyle borç altına giremez.'],
  tm24: ['medeni', '24', 'Kişilik hakkına, rıza ya da kanuni bir sebep yoksa dokunulamaz.'],
  tm336: ['medeni', '336', 'Evlilik sürerken anne ve baba velayeti birlikte kullanır.'],
  tm345: ['medeni', '345', 'Anne babanın yararına, çocuğu üçüncü kişiye borçlandıran işlemde kayyım ve hâkim onayı gerekir.'],
  tb1: ['borclar', '1', 'Sözleşme, tarafların birbirine uygun irade açıklamasıyla kurulur.'],
  tb12: ['borclar', '12, 14 ve 15', 'Kanun şekil aramadıkça sözleşme şekle bağlı değildir. Yazılı şekil gerekiyorsa el yazısı imza ya da güvenli elektronik imza gerekir.'],
  tb21: ['borclar', '20 ve 21', 'Önceden hazırlanmış şart, karşı tarafa açıkça bildirilip öğrenme imkânı verilmediyse yazılmamış sayılır.'],
  tb27: ['borclar', '27', 'Kanunun emredici kurallarına ya da kişilik haklarına aykırı sözleşme geçersizdir.'],
  tb520: ['borclar', '520 ve 521', 'Aracı, ancak aracılık ettiği sözleşme kurulursa ücrete hak kazanır.'],
  ei4: ['eimza', '4 ve 5', 'El yazısı imzayla aynı sonucu yalnız nitelikli sertifikaya dayanan güvenli elektronik imza doğurur.'],
  in5: ['internet', '5', 'Hukuka aykırı içerikten usulünce haberdar edilen yer sağlayıcı onu yayından çıkarır.'],
  in15: ['internet', 'ek 4/7', 'Sosyal ağ sağlayıcı 15 yaşını doldurmamış çocuğa hizmet sunamaz, yaş doğrulama dâhil önlem alır (yürürlük 1.11.2026).'],
  et6: ['eticaret', '6', 'Ticari elektronik ileti ancak önceden alınmış onayla gönderilir.'],
  sp37: ['spor', '37', 'Spor federasyonu il temsilcisi, federasyon başkanının teklifi ve Bakanlık onayıyla görevlendirilir.'],
  sp39: ['spor', '39', 'Spor federasyonunun gelirleri arasında sponsorluk gelirleri vardır.'],
  sp47: ['spor', '47/6', 'Yazılı izin almadan spor federasyonu izlenimi uyandıran söz ve davranış suçtur.'],
  tt82: ['ticaret', '82', 'Tacir defterlerini ve belgelerini sınıflandırıp saklar.'],
  vu231: ['vuk', '231', 'Fatura, hizmetten sonra en geç 7 gün içinde düzenlenir.'],
  vu253: ['vuk', '253', 'Defter ve belgeler, izleyen yılın başından itibaren 5 yıl saklanır.'],
  tc136: ['ceza', '134 ve 136', 'Özel hayatı ihlal etmek ve kişisel veriyi hukuka aykırı olarak yaymak suçtur.'],
  tc135: ['ceza', '135', 'Kişisel veriyi hukuka aykırı olarak kaydetmek suçtur.'],
  tc138: ['ceza', '138', 'Kanundaki süre geçtiği hâlde veriyi yok etmemek suçtur.'],
  sy5: ['sponsorluk', '5', 'Kişiye sponsorluk, izin verilen yarışmalar için lisanslı sporcuya yapılır.'],
  sy8: ['sponsorluk', '8', 'Sözleşme yazılıdır; adres, vergi, tutar, süre, yer, banka hesabı ve uyuşmazlık yolu yazar. Sporcu örneğini 10 gün içinde Bakanlığa verir.'],
  sy12: ['sponsorluk', '12', 'Nakit destek, desteklenen kişinin banka hesabına yatırılır.'],
  sy13: ['sponsorluk', '13', 'Vergi ya da SGK borcu yüzünden takipte olan kişi sponsor olamaz. Zararlı alışkanlık reklamı yapılamaz.'],
  gs3: ['gsb', 'ek 3', 'Sponsorluk harcaması doğrudan yapılır ya da desteklenen kişinin banka hesabına yatırılır.'],
  sa8: ['sosyalag', '8', '15-17 yaşındaki hesaplar gizlidir ve herkese açılamaz; canlı yayın ve takip etmediği kişiden mesaj kapalıdır.'],
  saG: ['sosyalag', 'geçici 1', 'Mevcut hesapların yaşı 31.3.2027 gününe kadar doğrulanır; 15 yaş altı hesaplar kapatılır.'],
  il6: ['ileti', '6', 'Tacir ve esnafa ilk iletide önceden onay gerekmez, ama adres İYS\'ye kaydedilir ve ret olup olmadığına bakılır.'],
  il8: ['ileti', '8 ve 9', 'İletide unvan, MERSİS (esnafta ad ve vergi numarası), iletişim bilgisi ve ücretsiz ret yolu yazar.'],
  kd29: ['kdv', '29/3', 'KDV indirimi, belgenin ait olduğu yılı izleyen takvim yılının sonuna kadar kullanılabilir.'],
  ku10: ['kurumlar', '10/1-b', 'Bakanlık onaylı sponsorluk harcamasının tamamı amatör, yarısı profesyonel sporda beyannamede indirilir.'],
  fi86: ['fikir', '86', 'Kişinin resmi, izni olmadan kural olarak yayınlanamaz.'],
};
/** "Medeni Kanun m.14" biçiminde kısa atıf */
export const atif = (k) => `${KANUNLAR[MADDELER[k][0]].ad} m.${MADDELER[k][1]}`;
