/**
 * CEVAP AJANLARININ BİLGİSİ — her madde uygulamadaki gerçek ekrandan doğrulandı (28 Ara 2026).
 * Ekran ya da kural değişince buradaki cevap da değişmeli; sınav: ajanSinavi.js.
 *
 * r: hangi rollerin ajanı bilir ('*' herkes) · k: aranan kelime grupları; HER gruptan biri soruda geçmeli
 * ('|' = ya da, kelimenin BAŞI yazılır, Türkçe harfsiz) · acik: para/hukuk kelimesi geçse de cevap verilebilir
 * git: cevabın altındaki düğme · koc: cevabı temsilcinin gerçek kayıtlarından koç verir
 * Yazma: pay oranı, sözleşme yorumu, kazanç ya da sponsor sözü, sağlık öğüdü.
 */
const KURUM = ['kulup', 'federasyon', 'temsilci'];
const ayar = { yazi: 'Profil ve ayarlar', ekran: 'ProfileSettings' };

export const BILGI = Object.freeze([
  // ─── Herkes ───
  { id: 'sifre', r: ['*'], soru: 'Şifremi unuttum, ne yapacağım?', k: ['sifre|parola'],
    c: 'Çıkış yap, giriş ekranında "Şifremi unuttum"a dokun. E-postana sıfırlama bağlantısı gelir. Şifreni kimseye söyleme; Y SPORTS senden şifre istemez.' },
  { id: 'hesap_sil', r: ['*'], soru: 'Hesabımı nasıl silerim?', k: ['hesab|hesap|uyelig', 'sil|kapat'], acik: true,
    c: 'Hesabımı Sil sayfasını aç, neyin silineceğini oku ve onayla. Silinen hesap geri gelmez. Yasal olarak saklanması gereken kayıtlar aynı sayfada yazar.', git: { yazi: 'Hesabımı Sil', ekran: 'HesapSil' } },
  { id: 'izinler', r: ['*'], soru: 'Veri izinlerimi nasıl kapatırım?', k: ['izin|izn|riza|gizlilik', 'kapat|degis|nasil|nere|ayar'], acik: true,
    c: 'Profil ve ayarlar sayfasında "Veri İzinlerim" bölümüne in. İzni istediğin zaman kapatabilirsin; değişiklik hemen kaydedilir.', git: ayar },
  { id: 'engelle', r: ['*'], soru: 'Birini nasıl engellerim?', k: ['engel'],
    c: 'Keşfet ya da Yetenek Avı akışında içeriğin yanındaki menüden engelleyebilirsin. Engelini Profil ve ayarlar sayfasındaki "Engellediklerim" bölümünden kaldırırsın.', git: ayar },
  { id: 'para_isteyen', r: ['*'], soru: 'Biri benden para istedi, normal mi?', k: ['para|ucret|kapora|havale', 'istedi|istiyor|isteyen|talep|sahte|dolandir'], acik: true,
    c: 'Hayır. Y SPORTS sporcudan hiçbir ad altında ücret istemez; para isteyen her talep sahtedir. Para gönderme, yazışmayı sakla ve "Yöneticiye sor" ile bize bildir.' },
  { id: 'imza', r: ['sporcu', 'sponsor', ...KURUM], soru: 'Sözleşmeyi nereden imzalarım?', k: ['sozlesme|belge', 'imza|nere|nasil|bul|oku|yazdir|pdf'], acik: true,
    c: 'Bana Özel sekmesinde sağ üstteki menüyü aç, "Sözleşmeler" bölümünden belgeyi seç. Önce metni oku, sonra adını yazıp imzala. Aynı yerden PDF alabilirsin. Anlamadığın maddeyi imzalamadan sor.', git: { yazi: 'Menüyü aç', sekme: 'BanaOzel', ekran: 'BanaOzelMenu' } },
  { id: 'hata', r: ['*'], soru: 'Uygulama hata veriyor, nasıl bildiririm?', k: ['hata|bozuk|calismiyor|acilmiyor|donuyor|kapaniyor|cokuyor'],
    c: 'Önce internetini kontrol et, uygulamayı kapatıp iki kez yeniden aç. Düzelmezse Bana Özel menüsündeki "Hata bildir"e dokun; telefon ve sürüm bilgin kendiliğinden eklenir.', git: { yazi: 'Menüyü aç', sekme: 'BanaOzel', ekran: 'BanaOzelMenu' } },

  // ─── Sporcu ───
  { id: 's_video', r: ['sporcu'], soru: 'Video nasıl yüklerim?', k: ['video', 'yukle|ekle|paylas|koy|sure|saniye|kac'],
    c: 'Video yükle sayfasında "Video seç ve yükle"ye dokun. Video en az 15 saniye ve en fazla 200 MB olmalı. İncelendikten sonra yayına girer.', git: { yazi: 'Video yükle', ekran: 'MediaCenter' } },
  { id: 's_video_bekle', r: ['sporcu'], soru: 'Videom neden yayında değil?', k: ['video', 'yayin|gorunm|onay|incele|bekli|cikmi'],
    c: 'Her video yayından önce incelenir. 18 yaşından küçüksen veli onayın da gerekir. Durumunu Medya Merkezi\'nde videonun üstünde görürsün.', git: { yazi: 'Videolarım', ekran: 'MediaCenter' } },
  { id: 's_puan', r: ['sporcu'], soru: 'SGD puanım nasıl oluşur?', k: ['puan|sgd|skor'],
    c: 'Puan için en az 4 test ölçümü gerekir. Ölçümlerini gir; il temsilcin doğrulayınca puanın yayınlanır. Eksik ölçüm tahminle doldurulmaz. Puanını kendin değiştiremezsin.', git: { yazi: 'Panelim', ekran: 'SporcuDashboard' } },
  { id: 's_olcum', r: ['sporcu'], soru: 'Ölçümümü nasıl girerim?', k: ['olcum|sprint|sicra|test', 'gir|yap|nasil|ekle|kaydet'],
    c: 'Alt menüdeki artı düğmesine dokun. "Saha testi" ile ölç, elindeki sonucu "Hızlı kayıt"a yaz ya da "AI ile ölç"ü seç. Kamera kullanırken telefon sabit dursun, bütün vücudun görünsün.', git: { yazi: 'Saha testi', ekran: 'SahaTesti' } },
  { id: 's_olcum_onay', r: ['sporcu'], soru: 'Ölçümüm neden onaylanmadı?', k: ['olcum|test|sonuc', 'onay|dogrula|bekli'],
    c: 'Ölçümleri ilinin temsilcisi ya da kulübün onaylar. Profilinde ilin ve kulübün doğru yazılmış olmalı, yoksa seni listelerinde göremezler.', git: ayar },
  { id: 's_kart', r: ['sporcu'], soru: 'Kartımı nasıl tamamlarım?', k: ['kart', 'tamam|eksik|nasil|doldur|yuzde|duzenle'],
    c: 'Kartın dört şeyle tamamlanır: kart fotoğrafı, branş ve il, tanıtım videosu, sosyal medya hesabı. Eksik olan kartının üstünde yazar.', git: { yazi: 'Kartım', ekran: 'SporcuKart' } },
  { id: 's_sponsor', r: ['sporcu'], soru: 'Nasıl sponsor bulurum?', k: ['sponsor', 'bul|nasil|iste|ariyor|gelm|yok|destek'], acik: true,
    c: 'Sponsorun gördüğü yer kartındır. Fotoğrafını, tanıtım videonu ve "Sponsorlara notun" bölümünü doldur, sonra kartını paylaş. Sponsor bulunacağına söz veremeyiz; dolu bir kart seni daha iyi tanıtır.', git: { yazi: 'Kartım', ekran: 'SporcuKart' } },
  { id: 's_gizli', r: ['sporcu'], soru: 'Beni kimler görebilir?', k: ['kim', 'gor|gorebil|gorun'],
    c: 'Sponsor yalnız adını, branşını, ilini, yaş grubunu ve kart içeriğini görür. Ölçümün, kilon, telefonun ve doğum tarihin sponsora gitmez. 18 yaşından küçüksen veli onayı olmadan kimseye görünmezsin.' },
  { id: 's_veli', r: ['sporcu'], soru: 'Velim nasıl onay verecek?', k: ['veli|annem|babam|ailem', 'onay|nasil|izin|ver'], acik: true,
    c: 'Velin Y SPORTS\'u kendi telefonuna indirir, giriş ekranında "Veliyim, çocuğumun hesabını onaylayacağım"ı seçer ve kayıtta yazdığın e-postayla girer. Onayını sonra geri alabilir.' },
  { id: 's_sosyal', r: ['sporcu'], soru: 'Sosyal medya hesabım neden doğrulanmadı?', k: ['instagram|tiktok|youtube|sosyal', 'dogrula|onay|ekle|nasil|bekli'],
    c: 'Hesabını Kartım sayfasındaki "Sosyal medya" bölümüne yaz. İl temsilcin onaylayınca yanında "doğrulandı" yazar ve sponsor görür.', git: { yazi: 'Kartım', ekran: 'SporcuKart' } },
  { id: 's_kulup', r: ['sporcu'], soru: 'Kulübümü nasıl eklerim?', k: ['kulub|kulup', 'ekle|degis|yaz|nasil|sec'],
    c: 'Profil ve ayarlar sayfasındaki "Kulüp" alanına kulübünün adını yaz ve kaydet. Ad, kulübün kendi yazdığıyla aynı olmalı; yoksa kulüp seni listesinde görmez.', git: ayar },
  { id: 'odeme_yolu', r: ['sporcu', 'sponsor'], soru: 'Sponsorluk parası kime ödenir?', k: ['para|odeme|ucret', 'kime|nereye|nasil|kim'], acik: true,
    c: 'Sponsor ödemeyi doğrudan sporcuya yapar. Y SPORTS parayı kendi hesabında tutmaz. Tutar ve paylarla ilgili sorunu yöneticiye ilet.' },

  // ─── Kurumlar ───
  { id: 'k_onay', r: KURUM, soru: 'Hesabım neden onay bekliyor?', k: ['hesab|hesap|onay', 'bekli|onaylan|ne zaman|neden'],
    c: 'Kurum hesaplarını yönetici tek tek kontrol edip onaylar. Onaya kadar 18 yaş altı sporcuları ve tam listeyi göremezsin. Panelindeki bilgilerin eksiksiz olsun.' },
  { id: 'k_menajer', r: ['kulup', 'sporcu'], soru: 'Y SPORTS transfer yapıyor mu?', k: ['transfer|menajer'], acik: true,
    c: 'Hayır. Y SPORTS transfer aracılığı ve menajerlik yapmaz. Bizim adımıza transfer sözü veren olursa "Yöneticiye sor" ile bildir.' },
  { id: 'kl_sporcu', r: ['kulup'], soru: 'Kulübüme sporcu nasıl eklerim?', k: ['sporcu', 'ekle|kaydet|kayit|gir'],
    c: 'Kulüp Paneli\'nde "Sporcu Ekle"ye dokun; ad, soyad ve spor dalını yaz. Kayıt ilinin temsilcisine onaya gider. Sporcu kendi hesabını açınca kartı oluşur. Önce Kulüp Ayarları\'nda ilini kaydet.', git: { yazi: 'Kulüp Paneli', ekran: 'KulupPanel' } },
  { id: 'kl_yok', r: ['kulup'], soru: 'Sporcum listemde neden görünmüyor?', k: ['sporcu|liste|kadro', 'gorunm|yok|cikmi|goremi|gelmi'],
    c: 'Liste kulüp adına göre çalışır. Sporcunun profilindeki kulüp adı, senin panelindeki adla harfi harfine aynı olmalı. Hesabının yönetici onayı da gerekir.', git: { yazi: 'Kulüp Paneli', ekran: 'KulupPanel' } },
  { id: 'kl_sonuc', r: ['kulup'], soru: 'Takımın test sonuçlarını nasıl girerim?', k: ['sonuc|olcum|test', 'gir|takim|toplu|nasil|kaydet|excel'],
    c: 'Kulüp Paneli\'nde "Takım sonuçlarını gir"e dokun. Sporcunun adını ve sonucunu yaz ya da mikrofonla söyle, tabloyu kontrol edip kaydet. Aynı sayfadan Excel alabilirsin.', git: { yazi: 'Kulüp Paneli', ekran: 'KulupPanel' } },
  { id: 'kl_ara', r: ['kulup'], soru: 'Yeni sporcu nasıl ararım?', k: ['sporcu|yetenek|oyuncu|mevki', 'ara|ariyor|bul|kesif|kesf'],
    c: 'Sporcu ara sayfasında branş, il, yaş, mevki ve ölçüm sınırı seçebilirsin. Yalnız açık profiller ve veli onaylı 18 yaş altı sporcular görünür; onlarla iletişim yalnız veli üzerinden olur.', git: { yazi: 'Sporcu ara', ekran: 'SporcuAra' } },
  { id: 'kl_teklif', r: ['kulup'], soru: 'Sponsor teklifi nasıl girerim?', k: ['sponsor', 'teklif|gir|ekle|nasil'], acik: true,
    c: 'Kulüp Paneli\'nde "Yeni Sponsor Teklifi"ne dokun, sporcuyu seç ve bilgileri yaz. Sporcuya bildirim gider; kabul ya da reddi yalnız kendisi verir.', git: { yazi: 'Kulüp Paneli', ekran: 'KulupPanel' } },
  { id: 'kl_takvim', r: ['kulup'], soru: 'Antrenman takvimini nereden girerim?', k: ['antrenman|takvim'],
    c: 'Kulüp Paneli\'nde "Antrenman Takvimi" bölümüne günün saatini yazıp kaydet. O gün geldiğinde ana sayfanda hatırlatılır.', git: { yazi: 'Kulüp Paneli', ekran: 'KulupPanel' } },
  { id: 'duyuru', r: KURUM, soru: 'Duyuru nasıl yayınlarım?', k: ['duyuru|haber'],
    c: 'Panelindeki duyuru bölümüne metni yaz ve yayınla. Duyuruyu giriş yapan herkes okuyabilir; sporcunun telefonunu, sağlığını ya da özel bilgisini yazma.' },
  { id: 'f_lisans', r: ['federasyon'], soru: 'Lisans nasıl veririm?', k: ['lisans'],
    c: 'Federasyon Paneli\'nde "Lisans Ver"e dokun, sporcunun adını ve lisans numarasını yaz, kaydet. Hesabının yönetici tarafından onaylanmış olması gerekir.', git: { yazi: 'Federasyon Paneli', ekran: 'FederasyonPanel' } },
  { id: 'f_liste', r: ['federasyon'], soru: 'Dalımdaki sporcuları nasıl görürüm?', k: ['sporcu|liste', 'gor|liste|nere|bul|yok|gorunm|bekle'],
    c: 'Sporcu listesi yalnız seçtiğin spor dalını gösterir. Dalını Federasyon Paneli\'nden seç. Dalı değiştirirsen hesabın yeniden yönetici onayına düşer.', git: { yazi: 'Sporcu listesi', ekran: 'SporcuListesi' } },

  // ─── Sponsor ───
  { id: 'sp_bul', r: ['sponsor'], soru: 'Bana uygun sporcuyu nasıl bulurum?', k: ['sporcu', 'bul|sec|uygun|ara|oner|filtre'],
    c: 'Piyasa sekmesinde branşa göre süzebilir, beğendiğini kaydedebilirsin. "Tercihlerim"e branş ve il yazarsan uygun sporcuları yönetici inceleyip sana iletir.', git: { yazi: 'Tercihlerim', ekran: 'SponsorTercih' } },
  { id: 'sp_paket', r: ['sponsor'], soru: 'Sponsorluk paketleri ne kadar?', k: ['paket|fiyat|kac para|ne kadar|butce'], acik: true,
    c: 'Paketler ve tahmini fiyat aralıkları Bana Özel sekmesindeki "Sponsorluk paketleri" sayfasında yazar. Son tutarı sporcuyla (18 yaş altındaysa velisiyle) birlikte belirlersin.', git: { yazi: 'Menüyü aç', sekme: 'BanaOzel', ekran: 'BanaOzelMenu' } },
  { id: 'sp_bilgi', r: ['sponsor'], soru: 'Sporcunun ölçümlerini görebilir miyim?', k: ['olcum|performans|kilo|saglik|telefon|yas', 'gor|ver|paylas|ogren|goster'],
    c: 'Hayır. Sponsor adı, branşı, ili, yaş grubunu ve kart içeriğini görür. Ölçüm, sağlık, kilo, telefon ve doğum tarihi paylaşılmaz.' },
  { id: 'sp_cocuk', r: ['sponsor'], soru: '18 yaş altı sporcuya sponsor olabilir miyim?', k: ['18|cocu|kucuk|veli|resit'], acik: true,
    c: 'Veli onayı olan 18 yaş altı sporculara olabilirsin. Bütün görüşme veliyle yürür; çocuğa doğrudan yazma. "İçerik" paketi 18 yaş altına önerilmez.' },
  { id: 'sp_garanti', r: ['sponsor'], soru: 'Sponsorluğun geri dönüşü garanti mi?', k: ['garanti|donus|kazanc|getiri'], acik: true,
    c: 'Hayır, hiçbir sonuç garanti edilmez. Karşılığında ne alacağın pakette yazar; örneğin ayda kaç içerik ya da formada logo.' },

  // ─── İl temsilcisi ───
  { id: 't_plan', r: ['temsilci'], soru: 'Bu hafta ne yapmalıyım?', k: ['hafta|bugun|simdi|once|gorev|plan|nereden', 'yap|basla|is|gorev|plan|ne'], koc: 'plan' },
  { id: 't_durum', r: ['temsilci'], soru: 'Durumum nasıl?', k: ['durum|gidiyor|basari|ilerle|karne', 'nasil|ne|kac|goster|m'], koc: 'durum' },
  { id: 't_rapor', r: ['temsilci'], soru: 'Aylık raporu nasıl hazırlarım?', k: ['rapor'], koc: 'rapor' },
  { id: 't_aday', r: ['temsilci'], soru: 'Bekleyen sporcuyu nasıl onaylarım?', k: ['aday|kayit|kayd|sporcu|bekle', 'onayla|reddet|onay'],
    c: 'İl Temsilcisi Paneli\'nde onay bekleyen adaylar durur; bunları kulüpler ekler. Onaylamadan önce kulübü arayıp sporcunun gerçekten orada olduğunu doğrula.', git: { yazi: 'Panelim', ekran: 'IlTemsilcisiPanel' } },
  { id: 't_dogrula', r: ['temsilci'], soru: 'Ölçümü nasıl doğrularım?', k: ['olcum|puan|sgd|test', 'dogrula|onayla|nasil|gir|yap'],
    c: 'Panelinde sporcunun altındaki "Ölçümleri doğrula"ya dokun. Puan için en az 4 ölçüm gerekir; eksikse önce "Test sonuçlarını gir". Görmediğin ya da inanmadığın sonucu doğrulama.', git: { yazi: 'Panelim', ekran: 'IlTemsilcisiPanel' } },
  { id: 't_yildiz', r: ['temsilci'], soru: 'Antrenör puanını nasıl veririm?', k: ['yildiz|antrenor|degerlendir', 'puan|yildiz|ver|nasil|degerlendir'],
    c: 'Sporcuyu sahada izledikten sonra panelinde 1 ile 5 arasında yıldız ver. Aynı günkü bütün sporculara aynı ölçüyle bak; tanıdığın diye yüksek puan verme.', git: { yazi: 'Panelim', ekran: 'IlTemsilcisiPanel' } },
  { id: 't_kulup', r: ['temsilci'], soru: 'Kulüplerle nasıl konuşurum?', k: ['kulub|kulup', 'konus|git|ikna|anlat|tanit|ne de|nasil|gorus|ara'],
    c: 'Kısa tut: 1) Antrenörden 10 dakika iste. 2) Kendi telefonunda bir sporcu kartı göster. 3) "Takımın test sonuçlarını burada tutabilirsiniz" de. 4) Kulüp hesabını birlikte açın. 5) İlk 3 sporcuyu yanında ekletin. Sponsor sözü verme, kayıt için zorlama.' },
  { id: 't_veli', r: ['temsilci'], soru: 'Velilere ne anlatmalıyım?', k: ['veli|aile|anne|baba', 'anlat|konus|onay|ikna|nasil|ne de|soyle'], acik: true,
    c: 'Üç şeyi açık söyle: çocuğun profili veli onayı olmadan kimseye görünmez, veli onayı istediği zaman geri alır, kimse para istemez. Onayı veli kendi telefonundan verir; onun yerine sen verme.' },
  { id: 't_sporcu', r: ['temsilci'], soru: 'Yeni sporcu nasıl bulurum?', k: ['sporcu|yetenek', 'bul|getir|kazan|artir|cogalt'],
    c: 'En kolayı kulüplerden ve okul takımlarından başlamak. Bir antrenmana git, 3-4 sporcunun kısa testini yap ve kartının nasıl göründüğünü göster. 18 yaş altında önce veliyle konuş.' },
  { id: 't_etkinlik', r: ['temsilci'], soru: 'Seçme etkinliği nasıl düzenlerim?', k: ['etkinlik|secme|turnuva|organiz'],
    c: 'Sahayı ve antrenörü ayarla, tarihi panelden duyur. Gün içinde kısa testler yapıp sonuçları gir. 18 yaş altı için veli bilgisi olsun, izinsiz çocuk fotoğrafı paylaşma. Bitince haftalık planında "Etkinlik yaptım"a dokun.', git: { yazi: 'Panelim', ekran: 'IlTemsilcisiPanel' } },
  { id: 't_ucret', r: ['temsilci'], soru: 'Sporcudan ücret alabilir miyim?', k: ['ucret|para|bagis', 'alabil|almak|alayim|alir|iste|toplay'], acik: true,
    c: 'Hayır. Sporcudan ya da kulüpten hiçbir ad altında ücret isteyemezsin. Kendi hizmet bedelinle ilgili sorunu yöneticiye ilet.' },
  { id: 't_supheli', r: ['temsilci'], soru: 'Şüpheli bir menajer sporcuya ulaştı, ne yapayım?', k: ['supheli|dolandir|sahte|yurt disi|menajer|transfer'], acik: true,
    c: 'Sporcuyu ve velisini hemen uyar, hiçbir belge imzalamasınlar ve para göndermesinler. Yazışmayı saklat, 48 saat içinde "Yöneticiye sor" ile bildir.' },
  { id: 't_il', r: ['temsilci'], soru: 'Görev ilimi değiştirebilir miyim?', k: ['il|ilim|ilimi|sehir|bolge', 'degis|tasin|baska'],
    c: 'Panelinden değiştirebilirsin, ama hesabın yeniden yönetici onayına düşer ve onaya kadar sporcu listen kapanır.', git: { yazi: 'Panelim', ekran: 'IlTemsilcisiPanel' } },
]);
