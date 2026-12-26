# 03 — Kullanıcı Beğenisi: Arayüz Neden Sevilir?

**Proje:** Y SPORTS (13-18 yaş genç sporcular, global; TR + TN pilot)
**Tarih:** 2026-08-07
**Kapsam:** Arayüz beğenisinin ölçülmüş ilkeleri, genç kitle, kültürel farklar, RTL, erişilebilirlik.

> **Yöntem notu:** Aşağıdaki her iddia için kaynak verildi. Kaynağı doğrulayamadığım
> yerlerde açıkça "kaynak bulunamadı" veya "doğrulanmadı" yazdım. Sahibinin isteğini
> destekleyecek bulgu uydurmadım; çelişkiler (b) bölümünde açıkça yazılı.

---

## (a) Ölçülmüş Bulgular Tablosu

| # | İddia | Bulgu (ne ölçülmüş) | Kaynak | Güvenilirlik |
|---|-------|---------------------|--------|--------------|
| 1 | "Kullanıcı arayüzü saniyeler içinde yargılar" | Görsel beğeni yargısı **50 ms**'de oluşuyor; 50 ms ile 500 ms sunum süresindeki puanlar yüksek korelasyonlu. Yani ilk yarım saniyeye bile ihtiyaç yok. | Lindgaard, Fernandes, Dudek, Brown (2006), *Behaviour & Information Technology* 25(2), 115-126, "Attention web designers: You have 50 milliseconds to make a good first impression!" | **Yüksek** — hakemli dergi, 1000+ atıf, 3 ayrı çalışma, replikasyonlu |
| 2 | "Daha karmaşık/gösterişli arayüz daha çok beğenilir" | **YANLIŞ.** 119 gerçek web sitesi ekran görüntüsü, 3 karmaşıklık × 2 prototipiklik seviyesinde test edildi. **Yüksek görsel karmaşıklık, orta ve düşük karmaşıklığa göre DAHA OLUMSUZ ilk izlenim** üretti. | Tuch, Presslaber, Stöcklin, Opwis, Bargas-Avila (2012), *International Journal of Human-Computer Studies* 70(11), "The role of visual complexity and prototypicality regarding first impression of websites". Yazarlardan Bargas-Avila Google/YouTube UX Research. | **Yüksek** — hakemli, iki çalışma, Google Research yayın listesinde |
| 3 | "Alışıldık (prototipik) tasarım sıkıcıdır" | **YANLIŞ.** Prototipik siteler, daha az prototipik olanlara göre **daha iyi** ilk izlenim yarattı. | Aynı: Tuch vd. (2012) | **Yüksek** |
| 4 | "Bu yargı çok hızlı, tasarım detayı fark etmez" | Görsel karmaşıklık ve prototipikliğin etkisi **17 ms**'de bile ölçülebiliyor (ikinci çalışma: 17/33/50 ms). Prototipikliğin etkisi karmaşıklığa göre daha zayıf. | Tuch vd. (2012), Çalışma 2 | **Yüksek** |
| 5 | "Güzel görünen arayüz daha kullanışlı **sanılır**" (estetik-kullanılabilirlik etkisi) | 252 katılımcı, 26 ATM arayüz varyantı. Estetik beğeni ile **algılanan** kullanım kolaylığı korelasyonu, estetik ile **gerçek** kullanım kolaylığı korelasyonundan güçlü çıktı. | Kurosu & Kashimura (1995), Hitachi Design Center, CHI '95 Conference Companion | **Yüksek** — HCI literatüründe temel çalışma |
| 6 | "Bu etki Japonya'ya özgü kültürel bir şey" | **YANLIŞ.** Tractinsky aynı ATM düzenlerini İbraniceye çevirip İsrail'de tekrarladı; korelasyon **daha da güçlü** çıktı. Kültüre özgü değil. | Tractinsky (1997), "Aesthetics and apparent usability: empirically assessing cultural and methodological issues", CHI '97 | **Yüksek** — kasıtlı kültürel replikasyon |
| 7 | "Estetik gerçek kullanılabilirliği düzeltir" | **Hayır — bu bulgu yok.** Etki *algı* üzerinde. Güzel arayüz kullanıcının küçük sorunları affetmesini sağlar, sorunları ortadan kaldırmaz. NN/g bunun araştırmada bir **tuzak** olduğunu da not eder: güzel prototipler kullanıcı testinde gerçek sorunları maskeler. | Nielsen Norman Group, "The Aesthetic-Usability Effect" | **Orta-Yüksek** — sektörel sentez, akademik temele dayanıyor |
| 8 | "Renk/karmaşıklık tercihi evrenseldir, tek tasarım herkese uyar" | **YANLIŞ.** ~40.000 katılımcıdan 2,4 milyon beğeni puanı. Renklilik ve görsel karmaşıklığın **optimum** seviyesi gruba göre belirgin değişiyor: kadınlar renkli siteleri erkeklerden daha çok beğendi; yüksek eğitim seviyesi renklilik tercihini düşürdü; Ruslar daha düşük görsel karmaşıklık tercih etti; Makedonlar veri setindeki en renkli tasarımları sevdi. | Reinecke & Gajos (2014), "Quantifying Visual Preferences Around the World", CHI '14, s. 11-20 | **Yüksek** — çok büyük örneklem, hakemli |
| 9 | "Gençler dijital yerli, her arayüzü çözer" | **YANLIŞ.** 13-17 yaş, toplam 100 kullanıcı, 3 tur araştırma. Gençler okuma becerisi, araştırma stratejisi ve **sabır** düşüklüğü yüzünden hata yapıyor ve çabuk pes ediyor. Aşırı özgüven + gelişmekte olan bilişsel beceri = hatayı siteye yükleme. | Nielsen Norman Group, "UX Design for Teenagers (Ages 13-17)" raporu (312 sayfa, 124 kılavuz) | **Orta-Yüksek** — sektörel, büyük ve tekrarlı örneklem, ancak ham veri açık değil |
| 10 | "Gençler dokunmatikte hassas hedefleri kolay kullanır" | **YANLIŞ.** Dropdown menü, sürükle-bırak ve küçük butonlar gençler için zor; hover/rollover efektleri ve dar tıklama alanları sorunlu. | NN/g, aynı rapor | **Orta-Yüksek** |
| 11 | "Oyunlaştırma gençlerde çalışır" | **Kısmen.** Meta-analiz: oyunlaştırma **içsel motivasyonu, özerklik ve aidiyet algısını** artırıyor; **yetkinlik** üzerinde etkisi minimal. Ergenler çocuklardan farklı olarak daha karmaşık mekanikten fayda görüyor (görev/quest, grup istatistiği, akran tanınırlığı). | Springer, *Educational Technology Research and Development* (2023), "Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis and systematic review" | **Yüksek** — meta-analiz |
| 12 | "Puan-rozet-liderlik tablosu (PBL) her zaman iyidir" | **HAYIR.** Performans odaklı liderlik tabloları stres ve hayal kırıklığı üretebiliyor, içsel motivasyonu düşürüyor, sosyal karşılaştırma baskısını artırıyor; sürekli görünür başarısızlık ve kontrolcü ödül sistemi özerkliği ve öz-yeterliği aşındırıyor. Altta yatan deneyimi dönüştürmeden yüzeysel PBL eklemek oyunlaştırmanın başarısızlığının **birincil sebebi**. | Sailer, Hense, Mayr, Mandl (2017), *Computers in Human Behavior*, "How gamification motivates..."; ve yukarıdaki sistematik derlemeler | **Yüksek** |
| 13 | "Onboarding uzun olabilir, kullanıcı öğrenir" | 5+ tanıtım ekranı, kullanıcının henüz umursamadığı özellikleri anlatır → düşüş. Kayıt akışı 3 adımda bitmeli (Instagram örneği). | Appcues, "12 Mobile Onboarding Best Practices" (sektörel, vaka temelli) | **Düşük-Orta** — sektörel blog, kontrollü deney değil. Yön doğru, **sayı kesin değil.** |
| 14 | "İzinleri açılışta topluca isteyelim" | İkincil izinler belirli bir göreve bağlanmalı ve o özellik ilk kez kullanıldığında istenmeli; kullanıcı özelliği aktif kullanırken izni verme olasılığı belirgin şekilde yüksek ("permission priming"). | Appcues; Android Developers "Authentication & Onboarding" pattern kılavuzu | **Orta** — platform kılavuzu + sektörel uzlaşı; kesin yüzde **doğrulanmadı** |
| 15 | "Boş ekran zararsızdır" | Boş durumlar sistem durumunu iletme, öğrenilebilirliği artırma ve ana göreve doğrudan yol açma fırsatı; iyi tasarlanmış boş durum kullanıcı güvenini artırıyor. | Nielsen Norman Group, "Designing Empty States in Complex Applications: 3 Guidelines" | **Orta-Yüksek** — sektörel kılavuz |
| 16 | "Aha momenti = 7 arkadaş / 10 gün" | Facebook'un metriği bu; Chamath Palihapitiya tarafından şirket hedefi ilan edildi. **Ama** kaynaklar bunun bir hassas ölçüm değil, **kurumsal hizalama sloganı** olduğunu vurguluyor. Y SPORTS için o sayı kopyalanamaz — kendi verinden çıkarılmalı. | Mode Analytics blog, "Facebook's Aha Moment Was Simpler Than You Think"; Chameleon | **Düşük** — birincil akademik kaynak yok, şirket içi anlatı. Kavram faydalı, **sayı Y SPORTS için geçersiz.** |
| 17 | "Batı sade, Doğu Asya yoğun bilgi sever" | **Kısmen destekli, ama sık sık klişe olarak tekrarlanıyor.** Hofstede boyutlarına dayalı çalışmalar (ör. Cyr & Trevor-Smith, 2004) yüksek bağlamlı kültürlerde yüksek bilgi yoğunluğu tercihi bildiriyor; yüksek belirsizlikten kaçınma kültürleri (Japonya, Yunanistan) detaylı navigasyon ve açık talimat tercih ediyor. **Ancak** Reinecke & Gajos (2014) gibi büyük ölçekli veri, farkın *ülke* değil *birey/demografi* seviyesinde de büyük olduğunu gösteriyor. Hofstede'nin UX'e uygulanışı ayrıca ülke-içi çeşitliliği siliyor diye eleştiriliyor. | Cyr & Trevor-Smith (2004) — **tam künyesi doğrulanmadı**; NN/g "Modify Your Design for Global Audiences"; Reinecke & Gajos (2014) | **Düşük-Orta** — yönü destekli, "Asyalılar kalabalık arayüz sever" şeklindeki kaba ifade **klişedir, bu haliyle kullanma** |
| 18 | "Renk anlamları kültürlere göre değişir" | Destekli: renkler nesne/durumun anlamını değiştiriyor, renk tercihi tüketici davranışını yordayabiliyor; kültürel değerler renk seçimini etkiliyor (ör. beyaz Batı'da saflık, bazı Doğu kültürlerinde yas). | Aslam, M. M. (2006), *Journal of Marketing Communications* 12(1), 15-30, "Are You Selling the Right Colour? A Cross-cultural Review of Colour as a Marketing Cue" | **Orta-Yüksek** — hakemli derleme; **spor/başarı bağlamına özgü** karşılaştırmalı çalışma **bulunamadı** |
| 19 | "Metin genişlemesi düzeni bozar" | Almanca/Fince ortalama %20-35 genişleme, kısa dizelerde 2 katına kadar. **Türkçe ve Arapça için güvenilir yüzde bulunamadı** — Türkçe sondan eklemeli yapısı nedeniyle uzun tek kelime üretir (kelime kesme sorunu). Pseudo-lokalizasyon, genişleme ve RTL aynalama hatalarının büyük kısmını erken yakalar. | SimpleLocalize, Lingoport (sektörel); yüzdeler **birincil kaynakla doğrulanmadı** | **Düşük-Orta** — yön doğru, sayılar sektörel tahmin |
| 20 | "RTL = her şeyi aynala" | **YANLIŞ.** Yönlü öğeler aynalanır (geri/ileri okları, ilerleme, yönlü animasyon). Aynalanmaz: medya oynatma kontrolleri ve medya ilerleme çubuğu, saat/dairesel zaman (saat yönü değişmez), sayılar, URL ve LTR kelimeler, fotoğraf ve genel illüstrasyon. | Material Design 3, "Bidirectionality & RTL" | **Yüksek** — platform normatif kılavuzu |
| 21 | "Kontrast standardı" | WCAG: gövde metni için **4.5:1** (AA). | W3C WCAG 2.1/2.2, SC 1.4.3 | **Yüksek** — normatif standart |
| 22 | "Dokunma hedefi asgari boyutu" | WCAG 2.2 SC 2.5.8 (AA): **24×24 CSS px** (yasal taban). Apple HIG: **44×44 pt**. Android/Material: **48×48 dp**. | W3C WCAG 2.2; Apple Human Interface Guidelines; Material Design | **Yüksek** |

---

## (b) SAHİBİNİN İSTEĞİ İLE ARAŞTIRMANIN ÇELİŞTİĞİ NOKTALAR

Bu bölüm kasten dobra yazıldı.

### Çelişki 1 — "Arayüz çok basit, daha gösterişli olsun" ↔ Bulgu #2, #3

**Araştırma ne diyor:** Yüksek görsel karmaşıklık, ilk izlenimi **kötüleştiriyor** (Tuch vd. 2012).
Ve alışıldık/prototipik tasarım, sıra dışı tasarımdan **daha çok** beğeniliyor. Yani
"daha kalabalık, daha sıra dışı, daha çok efekt" doğrudan uygulanırsa **ölçülen beğeni düşer.**

**Ama sahip haksız değil.** Sahibin "basit" derken kastettiği büyük ihtimalle *görsel
karmaşıklık* değil, **görsel yoğunluk/üretim kalitesi eksikliği** — yani ekranın ucuz,
boş, jenerik, "yarım kalmış" görünmesi. Bunlar farklı şeyler:

| Sahibin muhtemelen istediği | Araştırmanın uyardığı |
|---|---|
| Yüksek üretim kalitesi (tipografi hiyerarşisi, gerçek fotoğraf, doğru boşluk) | Ekran başına eleman/bölge sayısını artırmak |
| Malzeme kalitesi (gradyan, derinlik, hareket, ses/haptik) | Yeni ve tanıdık olmayan navigasyon icat etmek |
| Duygusal etki (ilk açılış anı, kutlama anları) | Her ekranda sürekli animasyon/parlaklık |
| Dolu hissettiren içerik (boş durum yerine gerçek veri) | Doldurmak için anlamsız widget eklemek |

**Uzlaştırma önerisi — "yoğun değil, zengin":**
1. **Karmaşıklığı sabit tut, kaliteyi yükselt.** Ekran başına birincil eylem sayısını
   artırma; onun yerine tipografi ölçeği, boşluk ritmi, fotoğraf kalitesi ve renk
   sisteminde yatırım yap. Beğeni farkı buradan gelir, eleman sayısından değil.
2. **Gösterişi zamana yay, alana değil.** "Bayılma" anı kalıcı bir görsel yükte değil,
   **geçişlerde ve kutlama anlarında** yaşanır: ilk video yüklendiğinde, yeni rekor
   kırıldığında, kart açıldığında. Bunlar 300-600 ms sürer ve karmaşıklık ölçümüne
   girmez. Kalıcı yoğunluk cezalandırılır, geçici hareket cezalandırılmaz.
3. **Prototipikliği koru, kimliği farklılaştır.** Navigasyon, sekme yerleşimi, kaydırma
   davranışı **tanıdık** kalsın (bulgu #3). Farklılaşma renk, tipografi, ikonografi,
   fotoğraf dili ve mikro-etkileşimde olsun.
4. **Bir "kahraman" ekran seç.** Tüm uygulamayı gösterişli yapmak yerine tek bir ekranı
   (ör. sporcu profil kartı / highlight oynatıcı) sinematik yap. Kullanıcı uygulamayı
   o ekranla hatırlar; kalan ekranlar sakin kalır ve o ekranın etkisini büyütür.
5. **Ölçerek karar ver.** Bu bir zevk tartışması olmasın: iki tasarımı 50 ms'lik ekran
   görüntüsü testiyle (Lindgaard protokolü) 30-50 hedef kullanıcıya puanlatmak birkaç
   günlük iştir. Tartışmayı veri kapatır.

### Çelişki 2 — "Gösterişli" ↔ Genç kitle sabırsız (#9, #10)

Gösterişli tasarım genelde daha ağır demek (büyük görsel, animasyon, geç açılan ekran).
13-18 yaş çabuk pes ediyor. **Ağır ama yavaş > sade ama anlık** değil, tersi. Performans
bütçesi gösteriş bütçesinin önünde gelmeli. Tunus'ta şebeke koşulları da bunu dayatıyor.

### Çelişki 3 — "Gençlere oyunlaştırma" ↔ "Genç sporcular ciddiye alınmak istiyor"

Bu gerçek bir gerilim ve araştırmada çözümü var: sorun oyunlaştırmanın kendisi değil,
**yüzeysel PBL** (bulgu #12). Ergenler karmaşık mekanikten, akran tanınırlığından ve
görünür ilerlemeden fayda görüyor (#11). Çözüm aşağıda (c) bölümünde.

### Çelişki 4 — "Tek gösterişli tasarım tüm dünyaya"

Reinecke & Gajos (2014) optimum renklilik/karmaşıklık seviyesinin gruba göre kaydığını
gösteriyor. Tek bir "maksimum gösteriş" ayarı global optimum değil. Pratik çözüm:
**tek tasarım + ölçülü tema esnekliği** (ör. koyu/açık tema, aksan rengi, yoğunluk
tercihi), tam kültüre özel ayrı tasarım değil.

---

## (c) 13-18 Yaş İçin Somut Tasarım Kuralları

**Temel ilke: "Ciddiye alınan sporcu" tonu. Çocuk uygulaması değil, profesyonel araç.**

### C1 — Etkileşim ve dokunma
- Tüm dokunma hedefleri **≥ 48 dp** (bulgu #10, #22). Küçük ikon butonu yok.
- **Dropdown, sürükle-bırak ve hover'a bağlı hiçbir işlev olmasın.** Gençlerde hata
  kaynağı (#10). Hover varsa sadece süs olsun, bilgi taşımasın.
- Her dokunuşa **anlık** geri bildirim: 100 ms içinde görsel + haptik. (KM projesinde
  Haptic servisi zaten var — aynı deseni kullan.)
- Geri alma (undo) her yıkıcı işlemde olsun; gençler hızlı ve dikkatsiz dokunuyor.

### C2 — İçerik biçimi (TikTok/Instagram/BeReal nesli)
- **Tam ekran, dikey, kenardan kenara video.** Kırpılmış küçük oynatıcı değil.
- **Dikey kaydırma tek jest.** Yatay carousel'i birincil navigasyon yapma.
- Otomatik oynatma sessiz başlasın, tek dokunuşla ses açılsın.
- Metin kısa: tek ekranda 2-3 satırdan uzun açıklama okunmuyor (#9 — okuma sabrı düşük).
- Paylaşılabilir çıktı: her başarı/klip **dışarı çıkabilir** olmalı (story formatı 9:16).
  Bu yaş grubunun asıl motivasyonu uygulama içi rozet değil, dışarıda görünürlük.

### C3 — Oyunlaştırma: "spor" çerçevesi, "oyun" çerçevesi değil
Gerilimin çözümü kelime ve çerçeve seçiminde:

| Yapma (çocukça algılanır) | Yap (sporcu dili) |
|---|---|
| Rozet, yıldız, madalya ikonu | **Kişisel rekor (PB)**, sezon en iyisi |
| Genel liderlik tablosu (herkes görür) | **Kendi geçmişinle karşılaştırma** + isteğe bağlı takım içi karşılaştırma |
| "Seviye 7'ye ulaştın!" | "Sıçrama: 58 cm — son 3 ayın en iyisi" |
| Konfeti + maskot | Sade kutlama animasyonu + veri |
| Günlük seri (streak) baskısı | Antrenman **takvimi** ve tutarlılık grafiği |
| Puan | Ölçülmüş metrik (gerçek birim) |

Kurallar:
- **Liderlik tablosu varsayılan kapalı olsun.** Açılırsa dar grup (takım/kulüp) içinde ve
  opt-in olsun (#12: görünür başarısızlık zararlı).
- **Ödül değil, ilerleme göster.** Meta-analiz özerklik ve aidiyette fayda, yetkinlikte
  etki bulmuyor (#11) — o yüzden ödül yerine **özerklik** (hedefini kendin seç) ve
  **aidiyet** (takımın/antrenörün görüyor) mekaniklerine yatır.
- **Hiçbir sayı uydurma.** Y SPORTS ölçüm araştırması (hafızada: tek kameradan mutlak
  birim ölçülemez) ile tutarlı ol: ölçülemeyen metriği rozetle süsleme. Gençler sahte
  metriği fark eder ve güven kaybı geri gelmez.

### C4 — İlk açılış ve aha momenti
- **En fazla 3 ekran** onboarding, tercihen 2 (#13). Özellik turu yapma.
- **İzin isteme sırası:** açılışta hiçbir izin isteme. Kamera → ilk video çekiminde;
  bildirim → ilk anlamlı olay üretildikten sonra (ilk yükleme/ilk takip); konum →
  yalnızca gerçekten gereken özellikte (#14). Her istekten önce **neden** ekranı.
- **Aha momenti hipotezi (Y SPORTS için, doğrulanacak):** "yeni kullanıcı ilk 24 saatte
  ilk klibini yükleyip en az 1 geri bildirim/görüntülenme alır." Facebook'un 7/10 sayısı
  kopyalanamaz (#16) — bu hipotezi kendi kohort verinle test et.
- **Onboarding'i içerikle bitir, tebrikle değil.** Son adım "İlk videonu çek" olsun.

### C5 — Boş durumlar (yeni kullanıcının hiç verisi yok)
Ekranın "ölü" görünmesini engelleyen asıl kaldıraç bu — ve sahibinin "basit görünüyor"
şikayetinin muhtemel gerçek sebebi de bu.
- Her liste/kart ekranı için **tasarlanmış boş durum** zorunlu: ne olduğu + neden boş +
  **tek bir birincil eylem** (#15).
- Boş grafik yerine **örnek/demo veri** göster ve açıkça "örnek" etiketle.
- Profil ekranı sıfır veriyle bile dolu görünsün: takım rengi, pozisyon, yaş kategorisi,
  hedef alanı gibi kayıt anında ücretsiz gelen alanlarla.
- Yükleme durumları için skeleton (iskelet) kullan, boş beyaz ekran değil.

### C6 — Ton
- Emoji ve maskot yerine fotoğraf ve tipografi.
- Metinlerde "sen" dili, ama abartılı coşku yok ("HARİKASIN!!!" değil, "Yeni rekor").
- Veli/antrenör görünürlüğü açıkça belirtilsin — 13-18 yaş için gizlilik güveni
  tasarımın parçası (KOVPP/GDPR-K yükümlülükleri ayrı dokümanda).

---

## (d) Global / RTL / Çok Dil — Baştan Alınacak Kararlar

### D1 — Yerleşim (RTL için geri dönülemez kararlar)
1. **Hiçbir yerde `left`/`right` kullanma; `start`/`end` kullan.** Padding, margin,
   hizalama, ikon konumu, köşe yarıçapı. React Native'de `paddingStart/paddingEnd`,
   `textAlign: 'left'` yerine `'start'`. Bu, sonradan düzeltmesi en pahalı karardır.
2. **`I18nManager.allowRTL(true)` + RTL'de yeniden başlatma akışını baştan kur.**
   Arapçaya geçince uygulamanın restart gerektirmesi, sonradan eklenirse dil değiştirme
   ekranını bozar.
3. **Aynalanacaklar:** geri/ileri okları, ilerleme çubuğu, kaydırmalı jestler, yönlü
   animasyon, liste ok işaretleri, drawer yönü.
   **Aynalanmayacaklar (#20):** video/ses oynatma kontrolleri ve medya ilerleme çubuğu,
   saat ve dairesel ilerleme (saat yönü değişmez), sayılar, URL'ler, marka logosu,
   fotoğraflar ve genel illüstrasyonlar, spor sahası şemaları (sahanın yönü fiziksel
   gerçektir, dil değil).
4. **Karışık yönlü metin:** Arapça cümle içinde Latin isim/sayı/URL olacak. Unicode
   bidi izolasyon karakterlerini (FSI/PDI) veya platformun bidi desteğini kullan; elle
   string birleştirme yapma ("%s dakika" gibi kalıplarda yön kırılır).
5. **Grafik/istatistik eksenleri:** RTL'de zaman ekseninin yönü tartışmalıdır.
   **Karar önerisi:** zaman serisi grafiklerini aynalama (soldan sağa bırak), ama eksen
   etiketlerini yerelleştir. Gerekçe: spor verisi görselleri uluslararası olarak LTR
   okunuyor. **Not: bu bir tasarım kararıdır, kaynakla desteklenmiş bir bulgu değil.**

### D2 — Metin uzunluğu
- **Sabit genişlikli buton ve etiket yok.** Otomatik büyüyen kap + fazladan iç boşluk (#19).
- **Tek satır varsayma.** Buton metinleri 2 satıra sığacak şekilde dikey esnek olsun.
- Türkçe sondan eklemeli: "değerlendirmelerinizi" gibi tek kelimeler taşar →
  `adjustsFontSizeToFit` yerine **kelime kesme + 2 satır** tercih et; küçülen yazı
  kontrast ve okunabilirliği bozar.
- **Pseudo-lokalizasyon CI'a eklensin** — genişleme ve aynalama hatalarının çoğu bu
  şekilde geliştirme sırasında yakalanır (#19).
- Ekran görüntülerini **en uzun dilde** onayla, İngilizcede değil.

### D3 — Renk
- **Aksan rengini tek anlama bağlama.** Renk anlamları kültüre göre değişiyor (#18).
  Durum bildirimi (başarı/hata) yalnızca renkle iletilmesin — ikon + metin de olsun.
  Bu aynı zamanda renk körlüğü için erişilebilirlik şartı.
- Yeşil = başarı / kırmızı = hata varsayımı yaygındır ama evrensel değildir;
  **spor/başarı bağlamında ülkeye göre renk tercihi ölçen çalışma bulunamadı.**
  O yüzden renk seçimini kültürel iddiaya değil, **marka + kontrast** kriterine dayandır.
- Bayrak renklerini durum rengi olarak kullanma (TR kırmızı, TN kırmızı — çakışma riski).

### D4 — Tek tasarım mı, ülkeye özel mi?
- **Karar: tek tasarım sistemi.** Ülkeye özel arayüz yapma. Reinecke & Gajos (#8)
  farklılıkların ülke kadar birey/demografi düzeyinde de olduğunu gösteriyor; ülke
  bazlı ayrıştırma bakım maliyetini katlar ve klişeye dayanır.
- Esneklik **kullanıcı tercihi** olarak sunulsun: koyu/açık tema, (isteğe bağlı) yoğun/
  ferah liste yoğunluğu, dil. Bu, "Asyalılar kalabalık sever" klişesine sapmadan
  ölçülen tercih farkını karşılar.
- **"Doğu Asya yoğun bilgi sever" ifadesini kaynaksız tekrarlama.** Hofstede temelli
  çalışmalar bu yönü destekliyor ama kaba genelleme olarak kullanılamaz (#17).

### D5 — Şebeke ve cihaz (global gerçeklik)
- Tunus ve TR taşra: düşük bant genişliği. Video için uyarlanabilir kalite, agresif
  önbellek, çevrimdışı kuyruk (KM projesinde çevrimdışı kuyruk deseni mevcut).
- Düşük bellekli Android cihaz hedefle; "gösterişli" animasyonlar 60 fps düşemiyorsa
  kapat (reduce-motion + düşük cihaz tespiti).

---

## (e) Erişilebilirlik Asgari Şartları

Bunlar "güzellik"le **çelişmiyor, destekliyor**: yüksek kontrast ve büyük hedefler
algılanan kaliteyi ve kullanılabilirliği artırır; estetik-kullanılabilirlik etkisi (#5)
zaten *algılanan* kolaylığın beğeniyi taşıdığını söylüyor.

| Konu | Asgari şart | Y SPORTS için hedef |
|---|---|---|
| Metin kontrastı | WCAG AA: **4.5:1** (normal metin) | 4.5:1 taban; **koyu zeminde 7:1 hedefle** — koyu temada saf beyaz yerine #E8E8EA gibi kırık beyaz kullan (saf beyaz koyu zeminde halelenme yapar). *Not: 7:1 WCAG AAA seviyesidir, zorunlu değil, kalite hedefi olarak öneriliyor.* |
| Büyük metin (≥18.5pt/24px veya ≥14pt kalın) | WCAG AA: **3:1** | 4.5:1 |
| İkon / arayüz bileşeni kontrastı | WCAG 1.4.11: **3:1** | 3:1, ikonlarda 4.5:1 |
| Dokunma hedefi | WCAG 2.2 SC 2.5.8 (AA): **24×24 px** taban | **48×48 dp** (Material) — genç kitle ve dokunmatik hata oranı için taban değil bu kullanılmalı (#10, #22) |
| Hedefler arası boşluk | — | ≥ 8 dp |
| Yazı boyutu | — | Gövde ≥ 16 sp; sistem yazı büyütmesine (Dynamic Type) uyum zorunlu |
| Renk tek başına anlam | WCAG 1.4.1 | Her durum: renk + ikon + metin |
| Hareket | WCAG 2.3.3 | `prefers-reduced-motion` / sistem ayarına saygı; otomatik oynatan videoda durdurma kontrolü |
| Ekran okuyucu | — | Tüm ikon butonlarında accessibilityLabel; dekoratif görseller gizli |
| Video | WCAG 1.2.2 | Kullanıcı yüklemesinde altyazı zorunlu tutulamaz ama **otomatik altyazı** hedeflenmeli; sessiz otomatik oynatma varsayılan |

**Çelişki noktası ve çözümü:** İnce/açık gri tipografi ve düşük kontrastlı gradyanlar
"şık" görünür ama 4.5:1'i kırar. Çözüm: **kontrastı metinden değil, yüzeyden çıkar** —
metni yüksek kontrastta tut, estetiği arka plan derinliği, fotoğraf, boşluk ve
tipografik ölçekle sağla.

---

## (f) Kaynakça

**Akademik / hakemli**
1. Lindgaard, G., Fernandes, G., Dudek, C., & Brown, J. (2006). *Attention web designers: You have 50 milliseconds to make a good first impression!* Behaviour & Information Technology, 25(2), 115-126. https://www.tandfonline.com/doi/abs/10.1080/01449290500330448
2. Tuch, A. N., Presslaber, E. E., Stöcklin, M., Opwis, K., & Bargas-Avila, J. A. (2012). *The role of visual complexity and prototypicality regarding first impression of websites: Working towards understanding aesthetic judgments.* International Journal of Human-Computer Studies, 70(11). https://research.google/pubs/the-role-of-visual-complexity-and-prototypicality-regarding-first-impression-of-websites-working-towards-understanding-aesthetic-judgments/
3. Kurosu, M., & Kashimura, K. (1995). *Apparent usability vs. inherent usability.* CHI '95 Conference Companion, Hitachi Design Center. https://www.researchgate.net/publication/221517663_Apparent_usability_vs_inherent_usability
4. Tractinsky, N. (1997). *Aesthetics and apparent usability: empirically assessing cultural and methodological issues.* CHI '97. https://www.semanticscholar.org/paper/536a5136eaf69bea96ba015d0a36b327c16909af
5. Reinecke, K., & Gajos, K. Z. (2014). *Quantifying Visual Preferences Around the World.* CHI '14, 11-20. https://www.eecs.harvard.edu/~kgajos/papers/2014/reinecke14visual.shtml
6. Aslam, M. M. (2006). *Are You Selling the Right Colour? A Cross-cultural Review of Colour as a Marketing Cue.* Journal of Marketing Communications, 12(1), 15-30. https://www.tandfonline.com/doi/abs/10.1080/13527260500247827
7. Sailer, M., Hense, J. U., Mayr, S. K., & Mandl, H. (2017). *How gamification motivates: An experimental study of the effects of specific game design elements on psychological need satisfaction.* Computers in Human Behavior. https://www.sciencedirect.com/science/article/pii/S074756321630855X
8. (2023). *Gamification enhances student intrinsic motivation, perceptions of autonomy and relatedness, but minimal impact on competency: a meta-analysis and systematic review.* Educational Technology Research and Development. https://link.springer.com/article/10.1007/s11423-023-10337-7
9. *Gamification and motivation in adolescents. Systematic review from Physical Education.* PMC. https://pmc.ncbi.nlm.nih.gov/articles/PMC11973368/
10. Cyr, D., & Trevor-Smith, H. (2004) — kültür ve web tasarımı. **Tam künye doğrulanmadı**, ikincil kaynaklardan aktarıldı.

**Sektörel / normatif**
11. Nielsen Norman Group — *The Aesthetic-Usability Effect.* https://www.nngroup.com/articles/aesthetic-usability-effect/
12. Nielsen Norman Group — *UX Design for Teenagers (Ages 13-17)* raporu (100 katılımcı, 3 tur, 124 kılavuz). https://www.nngroup.com/reports/teenagers-on-the-web/
13. Nielsen Norman Group — *Teenager's UX: Designing for Teens.* https://www.nngroup.com/articles/usability-of-websites-for-teenagers/
14. Nielsen Norman Group — *Designing Empty States in Complex Applications: 3 Guidelines.* https://www.nngroup.com/articles/empty-state-interface-design/
15. Nielsen Norman Group — *Modify Your Design for Global Audiences: Crosscultural UX Design.* https://www.nngroup.com/articles/crosscultural-design/
16. Material Design 3 — *Bidirectionality & RTL.* https://m3.material.io/foundations/layout/bidirectionality-rtl
17. Android Developers — *Authentication & Onboarding patterns.* https://developer.android.com/design/ui/mobile/guides/patterns/onboarding
18. W3C — WCAG 2.1 SC 1.4.3 (Contrast Minimum), 1.4.11 (Non-text Contrast), 1.4.1 (Use of Color), 2.3.3 (Animation from Interactions); WCAG 2.2 SC 2.5.8 (Target Size Minimum).
19. Apple — Human Interface Guidelines (44×44 pt dokunma hedefi).
20. Appcues — *12 Mobile Onboarding Best Practices.* https://www.appcues.com/blog/mobile-onboarding-best-practices (sektörel, kontrollü deney değil)
21. Mode Analytics — *Facebook's "Aha" Moment Was Simpler Than You Think.* https://mode.com/blog/facebook-aha-moment-simpler-than-you-think/ (şirket anlatısı, akademik kaynak değil)
22. SimpleLocalize — *Why text expansion breaks your UI and how to fix it.* https://simplelocalize.io/blog/posts/text-expansion-ui-localization/ (yüzdeler sektörel tahmin)

**Bulunamayan / doğrulanmayan konular (dürüstlük notu)**
- Spor ve başarı bağlamına özgü, ülkeler arası renk anlamı karşılaştırması: **kaynak bulunamadı.**
- Türkçe ve Arapça için güvenilir metin genişleme yüzdesi (birincil kaynaklı): **bulunamadı.**
- 13-18 yaş grubunun *estetik tercihinin* diğer yaşlardan farkını doğrudan ölçen çalışma:
  **bulunamadı.** NN/g raporu davranış/kullanılabilirlik farkını gösteriyor, estetik
  tercih farkını değil. Reinecke & Gajos'ta yaş bir değişken ama ergen kırılımı
  **doğrulanmadı.**
- Onboarding ekran sayısı ile retention arasındaki ilişkinin kontrollü deneyle ölçüldüğü
  hakemli çalışma: **bulunamadı** — mevcut veriler ürün şirketi vaka çalışmaları.
- BeReal özelinde arayüz deseni araştırması: **kaynak bulunamadı** (ürün henüz akademik
  literatüre yeterince girmemiş).
