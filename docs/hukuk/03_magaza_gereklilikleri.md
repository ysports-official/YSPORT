# Y SPORTS — MAĞAZA YAYIN GEREKLİLİKLERİ

**Hazırlanma tarihi:** 7 Ağustos 2026
**Kapsam:** Google Play (Android, `com.kaldirimmuhendisi.ysports`) + ileride Apple App Store
**Geliştirici:** Yalçın Perik Yazılım ve Danışmanlık — Samsun, Türkiye
**Hedef pazar:** Tüm dünya
**Kritik bağlam:** Kullanıcıların önemli kısmı 18 yaş altı. Uygulamada video yükleme (UGC),
performans ölçümü ve kulüp/sponsor eşleşmesi var.

> **UYARI — TARİH DUYARLILIĞI.** Google Play politikaları sık değişir. Bu belgedeki her
> madde, 7 Ağustos 2026'da erişilen resmi Google/Apple destek sayfalarına dayanır.
> Başvurudan önce §F'deki kaynakların **yeniden okunması zorunludur**.
> Emin olunamayan noktalar "**doğrulanmadı**" olarak işaretlenmiştir; bulunamayan
> bilgiler "**kaynak bulunamadı**" olarak yazılmıştır. Politika metni uydurulmamıştır.

---

## (a) PLAY STORE ÇOCUK / AİLE POLİTİKASI — GEREKLİLİK LİSTESİ

### a.0 Families Policy ne zaman devreye girer?

Google Play Console'daki **"Target audience and content" (Hedef kitle ve içerik)** bölümünde
geliştirici, uygulamanın hedef yaş grubunu/gruplarını seçer. Seçenekler "5 yaş ve altı"ndan
"18 ve üzeri"ne kadar uzanır. **Hedef kitle olarak çocukları içeren bir yaş grubu seçilirse
Families Policy Requirements devreye girer.**

Google'ın kendi ifadesiyle, birden fazla yaş grubu ancak uygulama **her seçilen grup için
tasarlandıysa ve uygun olduğuna emin olunduysa** seçilmelidir.

**"Karışık kitle" (mixed audience) durumu — Y SPORTS'un durumu budur.**
Uygulama hem 18 altı sporculara hem yetişkinlere (kulüp, sponsor, izci/scout, il temsilcisi)
hitap ediyor. Karışık kitle uygulamalarında Google:
- **Nötr bir yaş kapısı (neutral age screen)** zorunlu kılar. Çocuk-onaylı olmayan SDK'lar
  ve kişiselleştirilmiş reklam yalnızca yaş kapısını yetişkin olarak geçenlere gösterilebilir.
- Yaşı bilinmeyen veya çocuk olan kullanıcılardan **AAID, SIM Serial, Build Serial, BSSID,
  MAC, SSID, IMEI, IMSI** aktarılmasını yasaklar.

**Ayrıca "çocuklara hitap etme" (appeal to children) riski:** uygulama çocuklara yönelik
olmasa bile mağaza görselleri/pazarlama materyali çocuklara hitap ediyorsa Google
uygulamayı reddedebilir; ya çocuğa hitap eden unsurlar kaldırılır ya da hedef kitleye
13 altı eklenir. **Y SPORTS için gerçek risk budur** — "genç sporcu" temalı görseller.

**"Designed for Families" programı** ayrı ve **isteğe bağlı** bir opt-in programdır
(Play Console > Families). Y SPORTS'un bu programa girmesi gerekmez ve önerilmez;
gereken şey Families **Policy Requirements**'a uymaktır. *(Programın Y SPORTS'a özel
ek şartları bu araştırmada ayrıntılı incelenmedi — doğrulanmadı.)*

---

### a.1 Gereklilik tablosu — "bizde var mı?"

| # | Google Play gerekliliği | Kaynak | Bizde durum | Ne yapılmalı |
|---|---|---|---|---|
| 1 | Hedef kitle ve içerik anketinin doldurulması (yaş grubu seçimi) | Play Console Help 9867159 | ⬜ **Bilinmiyor** — Console'da yapılır, kodda izi yok | Başvuruda "13–17" + "18 ve üzeri" seçilecek; 12 ve altı **seçilmemeli** (kod `MIN_AGE = 13`) |
| 2 | Uygulamada çocuklara erişilebilir içerik çocuklara uygun olmalı | Families Policy | ⚠️ **Kısmen** — UGC video var, moderasyon insan eliyle | §a.2'ye bak |
| 3 | Nötr yaş kapısı (karışık kitle) | Families Policy | ✅ **Var** — `RegisterScreen.js` + `ProfilTamamlaScreen.js` doğum tarihi soruyor, `AuthService.MIN_AGE = 13` altı reddediliyor | Yaş kapısının "nötr" olduğu teyit edilmeli: kullanıcıyı doğru cevaba yönlendirmemeli (ör. "18+ misin?" evet/hayır yerine doğum tarihi — **bizde doğum tarihi var, bu doğru biçim**) |
| 4 | Çocuk/yaş bilinmeyen kullanıcıdan AAID, IMEI, MAC, SSID, BSSID, SIM/Build Serial aktarımı yasak | Families Policy | ✅ **Muhtemelen uyumlu** — bağımlılık listesinde reklam/attribution SDK'sı yok (Firebase, Google Sign-In, Expo modülleri) | Firebase Analytics'in AAID toplaması **doğrulanmadı**. Firebase Analytics kullanılıyorsa `google_analytics_adid_collection_enabled=false` yapılmalı |
| 5 | Yalnızca çocuklara yönelik uygulamalarda **konum izni yasak** | Families Policy | ✅ **Sorun yok** — `app.json` izinleri yalnızca `CAMERA`, `RECORD_AUDIO`; kodda `expo-location` yok | — |
| 6 | Yalnızca "Google Play Families Self-Certified Ads SDK" listesindeki reklam SDK'ları | Families Policy | ✅ **Sorun yok** — uygulamada reklam SDK'sı yok | Reklam eklenirse bu madde yeniden değerlendirilecek |
| 7 | Çocuklara ilgi-tabanlı / remarketing reklam yasak | Families Policy | ✅ **Sorun yok** (reklam yok) | — |
| 8 | Reklam duvarı, aldatıcı reklam biçimi, sarsıcı içerik yasak | Families Policy | ✅ **Sorun yok** | — |
| 9 | Çocuk-onaylı olmayan SDK kullanımı (child-only uygulamada yasak; karışık kitlede yaş kapısı arkasında) | Families Policy | ⚠️ **Denetlenmedi** — Firebase/Google Sign-In'in "approved for child-directed services" statüsü **doğrulanmadı** | Firebase'in COPPA/child-directed beyanı kontrol edilmeli |
| 10 | Sosyal özelliklerde: çocuk kullanıcı medya paylaşmadan önce **güvenlik hatırlatması** gösterilmeli | Families Policy | ❌ **YOK** — `VideoService.js` yüklemeden önce uyarı göstermiyor | Video yükleme ekranına 18 altı için "yüzün/okulun/adresin görünmesin, kişisel bilgi paylaşma" uyarısı eklenecek |
| 11 | Kişisel bilgi paylaşımından önce **yetişkin doğrulaması** | Families Policy | ⚠️ **Kısmen** — veli onayı sistemi var (`ConsentService`, `consentRules.js`, jeton 72 saat, cayma 24 saat) ama "kişisel bilgi paylaşımı öncesi ayrı yetişkin doğrulaması" yok | Sponsor/kulüp ile iletişim ve profil görünürlüğü akışında veli onayına bağlanmalı |
| 12 | Anonim sohbet uygulamalarının çocukları hedeflemesi yasak (**26 Ağustos 2026'da yürürlüğe giriyor**) | Families Policy | ✅ **Sorun yok** — anonim sohbet yok; `SocialService.js` yalnızca gönderi bildirimi | Sohbet/DM eklenirse tekrar bakılacak |
| 13 | COPPA, GDPR ve yürürlükteki mevzuata uyum beyanı | Families Policy | ⚠️ **Kısmen** — KVKK metni var (`legal/06_KVKK_Aydinlatma_ve_Acik_Riza.md`), COPPA/GDPR-K karşılığı yok | Tüm dünya hedefi için COPPA (ABD) + GDPR m.8 (AB) metinleri gerekiyor |
| 14 | Gizlilik politikası (veri toplama pratiklerini doğru yansıtan) | Families Policy + Data safety | ❌ **YOK** — repoda gizlilik politikası dosyası ve URL'si bulunamadı | **En kritik eksik.** §a.3'e bak |
| 15 | Play Console beyanlarının doğruluğu | Families Policy | ⬜ Başvuru anında | — |
| 16 | IARC içerik derecelendirme anketi | Play Console Help 9859455 | ⬜ **Yapılmadı** | Zorunlu; doldurulmazsa uygulama "Unrated" kalır ve **Play'den kaldırılabilir** |

**Özet: kritik eksikler —** #14 gizlilik politikası (yok), #10 medya paylaşımı güvenlik
hatırlatması (yok), #2/#17 UGC moderasyonu (yetersiz), #13 COPPA/GDPR metinleri (yok).

---

### a.2 UGC (kullanıcı ürettiği içerik) ve video yükleme

**Mevcut durum (kod incelemesi):**
- `ysports-mobile/src/services/VideoService.js:82` — yüklenen her video `reviewStatus: 'pending'`
  ile kaydediliyor. Yorumda "AI onayı henüz yok — insan/otomasyon sonradan 'approved' yazar".
- `ysports-mobile/src/services/videoRules.js` — yalnızca boyut (200 MB) ve süre (min 15 sn)
  doğrulaması yapıyor; **içerik denetimi yok**.
- `ysports-mobile/src/screens/main/KesfetScreen.js:158` — "18 yaş altı sporcuların videoları
  gizlilik gereği bu akışta yer almaz" (iyi bir koruma).
- `storage.rules` — `videos/{uid}/{file}` yolunu **giriş yapmış herkes okuyabiliyor**.
  Yorumda bu bilinçli bir tercih olarak açıklanmış: adresi yalnızca Firestore alt
  koleksiyonu taşıyor. **Ancak bu "güvenlik belirsizlik yoluyla" (security through obscurity)
  demektir** — 18 altı bir sporcunun videosunun URL'si sızarsa herhangi bir hesap izleyebilir.

**Yönetici onay kuyruğu yeterli mi?**
Google Play'in UGC politikası (Kullanıcı Tarafından Oluşturulan İçerik) genel olarak şunları
ister: (i) içerik moderasyonu, (ii) uygunsuz içeriği **kullanıcıların bildirebilmesi**,
(iii) istismarcı kullanıcıyı engelleme, (iv) bildirimlere göre işlem yapma.
*(Bu maddelerin tam metni bu araştırmada resmi UGC politika sayfasından satır satır
doğrulanmadı — **doğrulanmadı**; başvuru öncesi §F'deki UGC bağlantısı okunmalı.)*

Buna göre:
- ✅ Ön onay kuyruğu (`reviewStatus: 'pending'`) — **iyi ve muhtemelen gerekli minimum**
- ❌ **Kullanıcı bildirim (report) mekanizması** — kodda bulunamadı. Kritik eksik.
- ❌ **Kullanıcı engelleme (block)** — kodda bulunamadı.
- ❌ Moderasyon ekibi/politika belgesi, yanıt süresi taahhüdü — yok.
- ⚠️ Çocuk cinsel istismarı içeriği (CSAM) için **sıfır tolerans + bildirim yükümlülüğü**:
  18 altı kullanıcıların video yüklediği bir platformda bu kaçınılmaz bir gerekliliktir.
  Bugün otomatik tarama yok. En az bir hash/otomatik tarama katmanı (ör. Cloud Vision
  SafeSearch, PhotoDNA) düşünülmelidir.

**Sonuç: yönetici onay kuyruğu tek başına yeterli DEĞİL.** En az "bildir" düğmesi +
"engelle" + yazılı moderasyon politikası eklenmeli.

---

### a.3 Gizlilik politikası

- **Zorunlu mu?** Evet. Data safety formu ve Families Policy, veri toplama pratiklerini
  doğru yansıtan bir gizlilik politikası ister. Play Console'da store listing içinde
  **herkese açık bir URL** olarak girilir.
- **Nerede barındırılmalı?** Kimlik doğrulaması gerektirmeyen, herkese açık, kalıcı bir
  URL. Şirketin kendi alan adı önerilir (ör. `ysports.com.tr/gizlilik`). Sözleşmelerde
  `destek@ysports.com.tr` adresi geçtiğine göre alan adı mevcut görünüyor —
  **doğrulanmadı**.
- **Mevcut durum:** Repoda gizlilik politikası bulunamadı. `legal/` klasöründe sporcu,
  kulüp, il temsilcisi sözleşmeleri ve KVKK aydınlatma metni var; bunlar **mağaza için
  gereken gizlilik politikasının yerine geçmez**.
- **İçermesi gerekenler:** geliştirici kimliği ve iletişim, toplanan veri türleri,
  kullanım amaçları, paylaşılan üçüncü taraflar (Firebase/Google), saklama süresi,
  silme talebi yolu, çocuk verisi için özel bölüm (COPPA + GDPR m.8 + KVKK).

---

## (b) DATA SAFETY (VERİ GÜVENLİĞİ) FORMU — DOLDURULACAK ALANLAR

Google'ın ifadesi: *"You alone are responsible for making complete and accurate
declarations in your app's store listing on Google Play."* Yanlış beyanın sonucu:
düzeltme zorunluluğu; uyulmazsa **güncellemelerin bloke edilmesi veya uygulamanın
Play'den kaldırılması**.
(Kaynak sayfanın son güncellenme notu: **5 Aralık 2023** — UPI rozeti bölümü eklenmesi.)

Form, uygulamanın **tüm sürümleri ve tüm dünyada** geçerli olacak biçimde; **üçüncü taraf
SDK/kütüphanelerin** topladığı veriler de dahil doldurulur.

### Y SPORTS için beklenen beyan taslağı

| Veri türü | Toplanıyor mu | Paylaşılıyor mu | Zorunlu mu | Amaç | Kod dayanağı |
|---|---|---|---|---|---|
| Ad, soyad | Evet | Evet (kulüp/sponsor eşleşmesi) | Zorunlu | Uygulama işlevi, hesap yönetimi | `RegisterScreen`, `ProfilTamamla` |
| E-posta adresi | Evet | Hayır | Zorunlu | Hesap yönetimi | Firebase Auth |
| **Veli e-posta adresi (üçüncü kişi verisi)** | Evet | Hayır | 18 altı için zorunlu | Veli onayı | `ProfilTamamlaScreen.js` |
| Doğum tarihi / yaş | Evet | Hayır (yaş bandı paylaşılabilir) | Zorunlu | Yaş kapısı, veli onayı tetikleme | `AuthService.ageFromBirthDate` |
| Videolar | Evet | Evet (herkese açık seçilirse) | İsteğe bağlı | Uygulama işlevi | `VideoService.js` |
| Fotoğraflar | Evet (galeri erişimi) | Duruma göre | İsteğe bağlı | Uygulama işlevi | `expo-image-picker` |
| Ses kaydı | Evet (video ile birlikte) | Videoyla birlikte | İsteğe bağlı | Uygulama işlevi | `RECORD_AUDIO` izni |
| Sağlık ve fitness (performans ölçümleri) | Evet | Evet (kulüp/sponsor) | İsteğe bağlı | Uygulama işlevi | `SgdService.js`, `PerformansGirisScreen` |
| Uygulama etkileşimleri | **Doğrulanmadı** — Firebase Analytics kullanımı teyit edilmeli | — | — | Analitik | — |
| Çökme günlükleri / tanılama | **Doğrulanmadı** — Crashlytics teyit edilmeli | — | — | Analitik | — |
| Konum | **Hayır** | — | — | — | `expo-location` yok, izin yok |
| Kişiler / mesajlar | Hayır | — | — | — | — |
| Ödeme bilgisi | Hayır (ödeme platformdan geçmiyor — sözleşme m.8.1) | — | — | — | `legalTexts.js` |
| Cihaz kimlikleri (AAID vb.) | **Doğrulanmadı** — Firebase varsayılanı kontrol edilmeli | Hayır olmalı | — | — | Families Policy #4 |

### Güvenlik pratikleri bölümü (beyan edilecek)
- **Aktarımda şifreleme:** Evet (Firebase HTTPS/TLS).
- **Veri silme talebi:** Kullanıcı silme yolu sunuluyor mu? **Kodda hesap silme akışı
  bulunamadı — eksik.** Google, hesap silme talebi için uygulama içi yol **ve** web
  bağlantısı ister (hesap silme politikası ayrı bir Play gerekliliğidir).
- **Bağımsız güvenlik denetimi (MASA) rozeti:** isteğe bağlı, alınmadı.
- **Families policy uyum rozeti:** isteğe bağlı; Families Policy'e uyulduğunda görünür.

---

## (c) ÜRETİM ERİŞİMİ YOL HARİTASI

### c.1 Kural (7 Ağustos 2026 itibarıyla resmi Play Console Help)
- **13 Kasım 2023'ten sonra oluşturulan KİŞİSEL (personal) geliştirici hesapları**,
  üretime yayın yapmadan önce:
  - En az **12 test kullanıcısı** (kapalı testte opt-in etmiş),
  - **Kesintisiz 14 gün** boyunca opt-in kalmış olmalı.
  - Google'ın ifadesi: 14 günden az test edip çıkan, sonra tekrar giren testçiler
    sayılmaz; **14 gün ardışık olmalıdır**.
- **Katılım (engagement) şartı:** Google artık testçilerin gerçekten kullandığını
  ister — hangi özelliklerin kullanıldığı, üretim kullanıcılarına benzer kullanım
  deseni, alınan geri bildirimin özeti ve bu geri bildirime göre yapılan değişiklikler
  başvuru formunda sorulur.
- **Muafiyet:** 13 Kasım 2023'ten **önce** açılmış kişisel hesaplar ve
  **organizasyon (kuruluş) hesapları** bu şarttan muaftır.
- Sayı **11 Aralık 2024'te 20'den 12'ye düşürüldü** (üçüncü taraf kaynaklar; Google'ın
  kendi sayfası bugün 12 diyor).
- İnceleme süresi: üretim erişimi kararı ~7 gün veya daha az.

### c.2 Kişisel hesap vs. organizasyon hesabı — Y SPORTS için karar

| | Kişisel hesap | Organizasyon hesabı |
|---|---|---|
| 12 testçi / 14 gün şartı | **Uygulanır** (13 Kas 2023 sonrası açıldıysa) | **Muaf** |
| D-U-N-S numarası | Gerekmez | **Zorunlu** (Dun & Bradstreet, ücretsiz, ~30 güne kadar sürebilir) |
| Kimlik doğrulama | Kimlik + adres | Şirket belgeleri + yetkili kimliği + D-U-N-S |
| Mağazada görünen ad | Kişi adı olabilir | Şirket unvanı — kurumsal güven |

**Öneri:** Şirket (Yalçın Perik Yazılım ve Danışmanlık) kurulu olduğuna göre
**organizasyon hesabına geçmek net avantaj**: 12 testçi/14 gün şartından muafiyet,
kurumsal görünürlük, sponsor/kulüp güveni. Bedeli D-U-N-S başvurusu (~30 güne kadar)
ve kimlik doğrulama süreci.

> **⚠️ ÖNEMLİ UYARI — doğrulanmadı:** Mevcut kişisel hesabın organizasyona
> "dönüştürülüp dönüştürülemeyeceği" bu araştırmada teyit edilmedi. Google'ın hesap
> türü değiştirme (account type change) desteği sınırlıdır ve yeni hesap açmak
> gerekebilir. **Kaldırım Mühendisi zaten aynı hesapta ve kapalı test sürecinde
> olduğu için hesapla oynamadan önce Google Play destek ile teyit alınmalı.**
> Yanlış hamle Kaldırım Mühendisi'nin 15 Ağustos yeniden başvurusunu da riske atar.

### c.3 Y SPORTS için önerilen sıra

1. **Şimdi (Ağustos):** D-U-N-S numarası başvurusu yap (ücretsiz, 30 güne kadar sürüyor).
   Paralel yürüsün — beklerken diğer işler ilerler.
2. **Şimdi:** Gizlilik politikasını yaz ve `ysports.com.tr` altında yayınla. (§a.3)
3. **Şimdi:** Eksik güvenlik özelliklerini ekle: video yükleme öncesi 18 altı uyarısı,
   içerik bildir/engelle, hesap silme akışı. (§a.1 #10, §a.2)
4. **Sonra:** Play Console'da hedef kitle anketi (13–17 + 18+), IARC anketi, Data safety
   formu doldur.
5. **Sonra:** Kapalı test aç. Organizasyon hesabı hazır değilse **12 testçi × 14 gün
   kesintisiz** kuralına göre planla; testçilere "uygulamayı 14 gün boyunca en az
   2–3 kez aç, özellikleri gez, geri bildirim yaz" talimatı ver — Kaldırım Mühendisi'nin
   reddi büyük olasılıkla **katılım yetersizliğinden** kaynaklandı.
6. **Sonra:** Geri bildirim kaydını yazılı tut (kim, ne dedi, ne değiştirdik) — başvuru
   formunda soruluyor.
7. **En son:** Üretim erişimi başvurusu → ~7 gün karar → üretim incelemesi.

**Gerçekçi takvim:** organizasyon hesabıyla ~4–6 hafta (D-U-N-S beklemesi baskın);
kişisel hesapla ~3 hafta test + inceleme, ama ret riski daha yüksek.

---

## (d) ULUSLARARASI YAYIN GEREKLİLİKLERİ

- **IARC içerik derecelendirmesi — zorunlu.** Play Console'daki anket doldurulur; IARC
  bunu ülke bazlı yerel derecelendirmelere (ESRB, PEGI, USK, ClassInd, GRAC vb.) çevirir.
  Doldurulmazsa uygulama "Unrated" görünür ve **Play'den kaldırılabilir**.
  UGC (video yükleme) ve kullanıcılar arası etkileşim ankette **beyan edilmelidir**;
  bu, derecelendirmeyi yükseltir.
- **Ülkeye özel kısıtlar:** Play Console'da uygulamanın dağıtılacağı ülkeler tek tek
  seçilir. Belirli ülkelerin (ör. çocuk verisi mevzuatı katı olan) ek şartları bu
  araştırmada ülke ülke incelenmedi — **doğrulanmadı**.
- **Bilinen ve Y SPORTS'u doğrudan ilgilendiren mevzuat:**
  - **COPPA** (ABD) — 13 yaş altı; bizde `MIN_AGE = 13` olduğu için 13 altı kullanıcı
    kabul edilmiyor, bu COPPA yükünü büyük ölçüde azaltır. Ancak yaş kapısı beyana
    dayalı olduğundan "actual knowledge" riski sürer.
  - **GDPR m.8** (AB) — dijital hizmetler için rıza yaşı üye devlete göre **13–16**
    arasında değişir. Bazı ülkelerde 16 altı için veli onayı gerekir; bizim veli onayı
    sistemimiz 18 altını kapsadığı için **bu eşiğin üstünde koruma sağlıyor** — iyi.
  - **UK Age Appropriate Design Code (Children's Code)** — Birleşik Krallık'ta 18 altı
    için varsayılan yüksek gizlilik ayarı ister. Bizde 18 altı profillerin varsayılan
    kısıtlı görünürlükte olması (kulüp sözleşmesi m.6.5) ve `KesfetScreen`'de 18 altı
    videolarının akışta yer almaması bu yönde. **Kodda profil görünürlüğü varsayılanı
    ayrıca doğrulanmadı.**
  - **KVKK** (Türkiye) — mevcut metin var.
- **Gizlilik politikası kaç dilde olmalı?**
  Google'ın **her mağaza dilinde çeviri zorunlu tuttuğuna dair açık bir kural bu
  araştırmada bulunamadı — kaynak bulunamadı.** Ancak GDPR ve genel tüketici mevzuatı,
  bilgilendirmenin kullanıcının anladığı dilde olmasını ister. **Pratik öneri:**
  en az Türkçe + İngilizce; mağaza listesi çevirisi yapılan her dil için de çeviri
  eklenmesi güvenli taraftır.

---

## (e) APPLE APP STORE NOTU (ileride iOS)

Apple App Review Guidelines, **Guideline 1.3 (Kids Category)** ve **5.1.4 (Kids and Data)**:

- **Kids Category'ye girmek zorunlu değildir.** Y SPORTS'un kitlesi karışık ve sponsor/kulüp
  tarafı yetişkin olduğu için **Kids Category'ye girmemesi önerilir**; yaş derecelendirmesi
  üzerinden yönetilmelidir. Kids Category'ye girildiğinde aşağıdaki katı kurallar bağlar:
- Kids Category uygulamalarında **üçüncü taraf analitik ve üçüncü taraf reklam
  bulunmamalıdır**. Sınırlı hallerde analitik, IDFA'yı veya çocuğa dair tanımlayıcı
  bilgiyi (ad, doğum tarihi, e-posta), konumunu veya cihazını toplamıyor/aktarmıyorsa
  izin verilebilir. — **Firebase Analytics bu şartla çelişme riski taşır.**
- Kids Category uygulamaları **kişisel olarak tanımlanabilir bilgiyi veya cihaz bilgisini
  üçüncü taraflara gönderemez.**
- **Ebeveyn kapısı (parental gate):** uygulamadan dışarı link verme, izin isteme veya
  satın alma sunma işlemleri ebeveyn kapısı arkasında olmalıdır.
- Dünya genelinde çocuklardan veri toplanmasına ilişkin gizlilik mevzuatına uyum zorunlu.
- Bu şartlar yalnızca yeni uygulamalara değil, **kategoride bulunan mevcut uygulamalara da**
  uygulanır.

Ayrıca iOS için (Play'den bağımsız): App Privacy "nutrition label" beyanı, hesap silme
zorunluluğu ve gizlilik politikası URL'si gerekir.

---

## (f) KAYNAKÇA

Tümüne **7 Ağustos 2026** tarihinde erişildi.

1. Google Play — Families Policy Requirements:
   https://support.google.com/googleplay/android-developer/answer/9893335
   *(sayfada açık "son güncelleme" tarihi bulunamadı; içeride 26 Ağustos 2026'da
   yürürlüğe girecek anonim sohbet kuralı belirtiliyor)*
2. Google Play — Manage target audience and app content settings:
   https://support.google.com/googleplay/android-developer/answer/9867159
   *(sayfada telif yılı 2026; net son güncelleme tarihi bulunamadı)*
3. Google Play — Provide information for Google Play's Data safety section:
   https://support.google.com/googleplay/android-developer/answer/10787469
   *(sayfada belirtilen son güncelleme: 5 Aralık 2023)*
4. Google Play — Requirements for new personal developer accounts (12 testçi / 14 gün):
   https://support.google.com/googleplay/android-developer/answer/14151465
5. Google Play — Choose a developer account type (organizasyon / D-U-N-S):
   https://support.google.com/googleplay/android-developer/answer/13634885
6. Google Play — Verify your developer identity information:
   https://support.google.com/googleplay/android-developer/answer/10841920
7. Google Play — Content ratings / IARC:
   https://support.google.com/googleplay/android-developer/answer/9859455
8. Google Play — Preview: Families Policies (yaklaşan değişiklikler):
   https://support.google.com/googleplay/android-developer/answer/17122218
9. Google Play — Policy announcement: July 15, 2026:
   https://support.google.com/googleplay/android-developer/answer/17134731
10. Apple — App Review Guidelines (1.3 Kids Category, 5.1.4):
    https://developer.apple.com/app-store/review/guidelines/
11. Apple — App Updates in the Kids Category (duyuru):
    https://developer.apple.com/news/?id=091202019a

**Doğrudan resmi kaynaktan doğrulanamayan, üçüncü taraf bloglara dayanan tek bilgi:**
testçi sayısının 11 Aralık 2024'te 20'den 12'ye düşürüldüğü tarihi. Güncel sayı (12)
resmi Google sayfasından teyit edildi.

**Bu araştırmada resmi kaynaktan satır satır okunmayan, başvuru öncesi okunması gereken:**
Play UGC (User Generated Content) politikası, Designed for Families programının ek
şartları, hesap silme (account deletion) politikası, ülke bazlı dağıtım kısıtları.
