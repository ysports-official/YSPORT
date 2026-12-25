# Y SPORTS — Küresel Açılımda Çocuk Verisi: Araştırma Notu

**Tarih:** 7 Ağustos 2026
**Kapsam:** Platformun Türkiye + Tunus dışına, tüm dünyaya açılması kararı sonrası
çocuk rıza yaşı, veri yerleşimi ve biyometrik veri riskleri.

> ## ⚠️ BU BİR HUKUKİ GÖRÜŞ DEĞİLDİR
> Bu belge bir **araştırma notudur**. Yazarı avukat değildir, hukuki danışmanlık
> yetkisi yoktur. Buradaki hiçbir cümle hukuki görüş, tavsiye veya uygunluk beyanı
> olarak kullanılamaz. Ürün kararı vermeden önce belgenin (f) bölümündeki sorular
> yetkili bir veri koruma avukatına sorulmalıdır.
>
> **Doğrulama notu:** Kanun maddesi, yaş ve tarihler açık kaynaklardan alınmıştır;
> her satırın yanında kaynak durumu belirtilmiştir. "doğrulanmadı" yazan satırlar
> ikincil kaynaktan gelmiştir ve birincil metinden teyit edilmemiştir.

---

## (a) ÜLKE / YAŞ TABLOSU

### a.1 — AB: GDPR md. 8 temel kuralı

GDPR md. 8(1): bilgi toplumu hizmetlerinin doğrudan çocuğa sunulmasında, **rıza
hukuki sebebine dayanıldığında**, çocuğun rızası **en az 16 yaşındaysa** geçerlidir.
16'nın altında rıza, velayet hakkı sahibi tarafından verilmeli veya onaylanmalıdır.
Üye devletler kanunla **daha düşük bir yaş belirleyebilir, ancak 13'ün altına
inemez**. (Kaynak: gdpr-info.eu md.8 tam metni — doğrulandı.)

Kritik iki nüans:

1. **Md. 8 yalnızca RIZA hukuki sebebi için geçerlidir.** Veri işleme sözleşmenin
   ifasına (md. 6/1-b) veya meşru menfaate (md. 6/1-f) dayanıyorsa md. 8'in yaş
   eşiği doğrudan uygulanmaz. Ancak küçükle **sözleşme kurma ehliyeti** ayrı bir
   konudur ve ulusal medeni hukuka tabidir (bkz. a.6).
2. Md. 8, "makul çabayı göstererek" velinin onayının doğrulanmasını ister —
   mevcut teknoloji dikkate alınarak. Yöntem belirtilmez.

### a.2 — AB üye devletlerinin fiilen seçtiği yaşlar

Aşağıdaki tablo ikincil bir derlemeden (EuConsent) alınmıştır; her satırın ulusal
kanun atfı verilmiştir ama **birincil metinlerden tek tek teyit edilmemiştir.**

| Ülke | Dijital rıza yaşı | Belirtilen dayanak | Teyit |
|---|---|---|---|
| Avusturya | 14 | DSG §4(4) | doğrulanmadı |
| Belçika | 13 | 30.07.2018 Kanunu md.7 | doğrulanmadı |
| Bulgaristan | 14 | PDPA md.25c | doğrulanmadı |
| Hırvatistan | 16 | GDPR Uygulama Kanunu md.19 | doğrulanmadı |
| Kıbrıs (Rum kesimi) | 14 | 125(I)/2018 md.8(1) | doğrulanmadı |
| Çekya | 15 | 110/2019 §7 | doğrulanmadı |
| Danimarka | 13 | Kanun No. 502/2018 §6(2) | doğrulanmadı |
| Estonya | 13 | PDPA 2018 §8(1) | doğrulanmadı |
| Finlandiya | 13 | Veri Koruma Kanunu 1050/2018 §5 | doğrulanmadı |
| **Fransa** | **15** | 78-17 sayılı Kanun md.45 | doğrulanmadı |
| **Almanya** | **16** | BDSG (federal düzeyde indirim yok) | doğrulanmadı |
| Yunanistan | 15 | 4624/2019 md.21 | doğrulanmadı |
| Macaristan | 16 | Infotv. | doğrulanmadı |
| **İrlanda** | **16** | Data Protection Act 2018 §31(1) | doğrulanmadı |
| **İtalya** | **14** | Kişisel Veri Kodu md.2-quinquies | doğrulanmadı |
| Letonya | 13 | Kişisel Veri Koruma Kanunu §33 | doğrulanmadı |
| Litvanya | 14 | Kişisel Veri Kanunu md.6 | doğrulanmadı |
| Lüksemburg | 16 | 01.08.2018 Kanunu | doğrulanmadı |
| Malta | 13 | Data Protection Act | doğrulanmadı |
| **Hollanda** | **16** | UAVG md.5 | doğrulanmadı |
| **Polonya** | **16** | 10.05.2018 Kanunu | doğrulanmadı |
| Portekiz | 13 | 58/2019 md.16 | doğrulanmadı |
| Romanya | 16 | 190/2018 | doğrulanmadı |
| Slovakya | 16 | 18/2018 §15 | doğrulanmadı |
| Slovenya | 15 veya 16 | 94/07 — kaynakta çelişkili | **belirsiz** |
| **İspanya** | **14** | LOPDGDD 3/2018 md.7 | doğrulanmadı |
| **İsveç** | **13** | Veri Koruma Kanunu 2018:218 Böl.2 §4 | doğrulanmadı |
| **Birleşik Krallık** | **13** | Data Protection Act 2018 §9 | doğrulanmadı |

> **Uyarı:** İlk yaptığım aramada bir kaynak İrlanda için 13, İspanya için 13
> demişti; yukarıdaki tablo İrlanda 16, İspanya 14 diyor. **İki kaynak
> çelişiyor.** Bu tabloyu koda gömmeden önce her ülke için birincil kanun metni
> teyit edilmelidir. Ürün kararı bu tablonun tek başına doğruluğuna
> dayandırılmamalıdır.

**Pratik sonuç:** AB içinde eşik **13 ile 16 arasında değişiyor**. Yani "18 yaş
altı = veli onayı" kuralı AB'de *çok katı* (yani hukuken güvenli tarafta) ama
ticari olarak gereksiz sürtünme yaratıyor; **eksik kalmıyor.** Asıl sorun ters
yönde değil — bkz. (d).

### a.3 — ABD: COPPA

- **Yaş: 13'ün altı.** COPPA yalnızca 13 yaşından küçük çocukları kapsar.
  13–17 yaş aralığı COPPA kapsamı dışıdır (federal düzeyde; eyalet kanunları ayrı).
- 13 yaş altı çocuktan kişisel veri toplanmadan önce **doğrulanabilir ebeveyn
  rızası (VPC)** alınmalıdır.
- FTC 2025 değişiklikleri: Federal Register'da 22 Nisan 2025'te yayımlandı,
  23 Haziran 2025'te yürürlüğe girdi, uyum son tarihi **22 Nisan 2026**
  (doğrulandı — birden fazla hukuk bürosu duyurusu).
- 2025 değişiklikleriyle gelen başlıcaları:
  - **Biyometrik tanımlayıcılar açıkça "kişisel veri" tanımına eklendi.**
    (Y SPORTS için doğrudan ilgili — bkz. (c).)
  - Üçüncü taraflara (hedefli reklam vb.) aktarım için **ayrı** VPC gerekiyor.
  - "Online contact information" tanımına cep telefonu numarası eklendi;
    yalnızca veli rızası için SMS gönderme amacıyla — "text plus" yöntemi
    (16 CFR 312.5(b)(2)(ix) olarak anıldı; madde numarası doğrulanmadı).

**VPC yöntemleri (16 CFR 312.5(b)(2)):** posta/faks/tarama ile imzalı form;
kredi/banka kartı veya online ödeme sistemiyle işlem; eğitimli personelin
yanıtladığı ücretsiz telefon hattı; görüntülü görüşme; devlet kimliğiyle doğrulama;
bilgi tabanlı kimlik doğrulama (KBA); "email plus"; "text plus".

**"Email plus" — bizim için kritik nokta:** Sadece e-posta **tek başına yeterli
değildir.** Email plus yalnızca **"sliding scale"** kapsamında, yani operatör
çocuğun verisini **yalnızca kendi iç kullanımı için** topluyorsa ve **üçüncü
taraflara ifşa etmiyorsa** kabul edilir. Ayrıca e-postaya **ek bir adım**
gerekir: rıza alındıktan sonra teyit e-postası gönderme, ya da posta adresi/telefon
alıp mektup veya telefonla teyit.

> **Y SPORTS için sonuç:** Platformun iş modeli tam olarak **üçüncü taraflara
> ifşadır** (sponsor eşleşmesi, kulüp erişimi, genel keşif akışında yayın). Bu
> durumda ABD'de 13 yaş altı için email plus **kullanılamaz**; daha güçlü VPC
> gerekir. Bu değerlendirme avukata teyit ettirilmelidir.

### a.4 — Birleşik Krallık: Children's Code (Age Appropriate Design Code)

- ICO'nun çıkardığı, **15 standarttan** oluşan yasal statülü uygulama kodu
  (dünyadaki ilk çocuk verisi uygulama kodu, 2021'de yürürlüğe girdi).
- **Kapsam eşiği "hedef kitle" değil, "çocuklar tarafından erişilmesi muhtemel"
  hizmettir.** Yani hizmet çocuklara yönelik olmasa bile, 18 yaş altının erişmesi
  muhtemelse kod uygulanır. Y SPORTS zaten açıkça genç sporculara yöneliktir —
  kapsamda olduğu neredeyse kesindir.
- Kapsam **18 yaş altının tamamıdır** (dijital rıza yaşı olan 13 değil).
- Öne çıkan zorunluluklar (araştırmada teyit edilen başlıklar):
  - Varsayılan ayarlar **"yüksek gizlilik"** olmalı (zorlayıcı gerekçe yoksa).
  - **Veri minimizasyonu** — yalnızca gereken kadar.
  - Çocuk verisi kural olarak **paylaşılmamalı**.
  - **Konum servisleri varsayılan olarak kapalı**.
  - **Nudge (dürtme) teknikleriyle** çocuğun gizlilik ayarını zayıflatmaya veya
    gereksiz veri vermeye teşvik etmek yasak.
  - **Yaşa uygun uygulama:** kullanıcının yaşını tanımada **risk temelli**
    yaklaşım.
- Tam 15 standardın listesi bu notta teyit edilmedi — ICO'nun kod metni
  okunmalıdır.

### a.5 — Diğer ülkeler

| Ülke | Eşik / kural | Not | Teyit |
|---|---|---|---|
| **Brezilya (LGPD md.14)** | Çocuk = **12 yaş altı**; en az bir ebeveyn/vasinin **özel ve belirgin (specific and prominent)** rızası. Tüm işleme **"çocuğun üstün yararına"** yapılmalı. | 12–17 "adolescente" için md.14 metni tartışmalı; ANPD kamuoyu istişaresi açtı. Ayrıca "Digital ECA" adlı çocuk çevrimiçi güvenlik kanunu süreci var. | kısmen doğrulandı |
| **Kanada (PIPEDA)** | OPC görüşü: **13 yaş altı** çocuk anlamlı rıza veremez → ebeveyn/vasi rızası gerekir. | Bu kanun metninde sayı olarak yazmaz; **düzenleyici yorumdur**. OPC ayrı bir çocuk gizlilik kodu için istişare yürütüyor. | kısmen doğrulandı |
| **Avustralya** | İki ayrı şey var: (1) **Children's Online Privacy Code** (OAIC, hazırlıkta/yeni), (2) **Online Safety Amendment (Social Media Minimum Age) Act 2024** — 10 Aralık 2025'ten itibaren belirlenen sosyal medya platformlarında **16 yaş altı hesap açamaz; VELİ ONAYI BU YASAĞI KALDIRMAZ.** Ceza 50 milyon AUD'ye kadar. | Şu an listelenen platformlar: Facebook, Instagram, Kick, Reddit, Snapchat, Threads, TikTok, Twitch, X, YouTube. **Y SPORTS listede değil**, ancak listeye alınma kriteri "yaş kısıtlı sosyal medya platformu" tanımıdır — keşif akışı + profil + etkileşim taşıyan Y SPORTS'un ileride kapsama girme riski gerçektir. | doğrulandı (liste ve tarih) |
| **Japonya (APPI)** | 10 Temmuz 2026'da kabul edildiği belirtilen değişiklikle **16 yaş altı** için veli rızası ve veliye bildirim zorunluluğu geliyor; işletmelerin küçüğün üstün yararını gözetme çabası isteniyor. | Yürürlük tarihi bu notta **doğrulanmadı**. Değişiklik öncesi APPI'de sayısal eşik kanunda değil, PPC kılavuzlarında (12–15 aralığı) yer alıyordu. | kısmen doğrulandı |
| **Güney Kore (PIPA)** | **14 yaş altı** → yasal temsilcinin rızası zorunlu. Rızayı almak için gereken asgari bilgi doğrudan çocuktan alınabilir. Çocuklara yapılan bilgilendirme **çocuğun anlayacağı dilde** olmalı. | PIPC'in çocuk ve ergen kişisel verisi kılavuzu var. | kısmen doğrulandı |
| **Tunus** | Bu notta araştırılmadı. Kanun 2004-63 ve INPDP rejimi ayrıca incelenmelidir. | — | **araştırılmadı** |

### a.6 — Türkiye (KVKK)

- **KVKK'da çocuklar için sayısal bir dijital rıza yaşı YOKTUR.** Kanunda da,
  Kurul kararlarında da belirlenmiş bir eşik bulunmuyor. (Birden fazla Türk hukuk
  kaynağı bunu açıkça söylüyor — doğrulandı.)
- Bu boşluk nedeniyle uygulamada **TMK m.11 (erginlik 18 yaşın doldurulmasıyla
  başlar)** ölçü alınır. Mevcut kodun 18 eşiği bu yorumla uyumludur.
- Kodda atıf yapılan **TMK m.16** (sınırlı ehliyetsizlerin yasal temsilci onayı
  olmadan borç altına girememesi) sözleşme ehliyeti bakımından ayrıca geçerlidir —
  yani KVKK'da eşik olmasa bile, **sözleşme** için 18 eşiği savunulabilir kalır.
- **Yaklaşan değişiklik:** Adalet Bakanlığı bünyesinde hazırlanan taslakta
  "çocukların kişisel verileri" ve **"dijital rıza yaşı"** düzenlemesi olacağı
  basına yansıdı. Kabul edilirse Türkiye için eşik 18'in altına inebilir.
  **Takip edilmeli.** (Taslak metni ve tarih doğrulanmadı.)

---

## (b) VERİ YERLEŞİMİ (DATA RESIDENCY)

### b.1 — AB verisi AB'de kalmak zorunda mı?

**Hayır — zorunlu değildir.** GDPR bir "veri yerelleştirme" (localization) kanunu
değildir. AB dışına aktarım GDPR Bölüm V'e (md. 44–50) uygun bir mekanizmayla
yapılabilir:

- **Yeterlilik kararı** (md. 45) — Komisyon'un o ülke için karar vermiş olması.
- **Uygun güvenceler** (md. 46) — Standart Sözleşme Hükümleri (SCC), Bağlayıcı
  Şirket Kuralları (BCR) vb.
- İstisnalar (md. 49) — dar yorumlanır, sistematik aktarım için uygun değildir.

> Not: Bu bölümdeki madde numaraları genel bilgidir, bu araştırmada birincil
> metinden tek tek teyit edilmemiştir — **doğrulanmadı**.

Pratikte Google Cloud/Firebase için aktarım mekanizması Google'ın veri işleme
sözleşmesi (CDPA) ve SCC'leri üzerinden kurulur. Bizim yapmamız gereken, bu
sözleşmeyi **kabul etmiş olmak ve aydınlatma metninde beyan etmek**.

**Ancak:** yerleşim zorunlu olmasa da, AB kullanıcısı için verinin AB'de tutulması
(i) aktarım tartışmasını büyük ölçüde ortadan kaldırır, (ii) gecikmeyi düşürür,
(iii) denetimde savunmayı kolaylaştırır. Yani hukuki zorunluluk değil, **risk
azaltıcı tercih**.

### b.2 — Firebase/Firestore bölgeleri ve DEĞİŞTİRİLEMEZLİK

**Bu bölüm proje için en kritik teknik bulgudur.**

- Firestore veritabanı örneği oluşturulduktan sonra **konumu DEĞİŞTİRİLEMEZ.**
  (Google Firebase dokümantasyonu — doğrulandı: "Once you provision a database
  instance, you cannot change its location setting.")
- Avrupa çok-bölgeli konum `eur3`: yazma-okuma bölgeleri **europe-west1
  (Belçika)** ve **europe-west4 (Hollanda)**, tanık bölge **europe-north1
  (Finlandiya)**. (doğrulandı)
- Tek bölgeli Avrupa seçenekleri arasında `europe-west3` (Frankfurt) da vardır.
- Dikkat: `eur3` seçildiğinde `europe-west1`'e kurulan Cloud Functions **aynı
  bölge sayılmaz** (europe-west1 tek başına Firestore barındırmıyor) — gecikme ve
  maliyet etkisi olabilir.

**ysports-31e37 için durum:**
- `legal/06_KVKK_Aydinlatma_ve_Acik_Riza.md` satır 65 barındırma bölgesini
  **europe-west3 (Frankfurt)** olarak beyan ediyor.
- **Bu depodan doğrulanamadı.** `firebase.json` bölge bilgisi içermiyor,
  istemci config'inde bölge yer almaz. Beyanın doğruluğu **Firebase Console →
  Firestore → veritabanı konumu** ekranından teyit edilmelidir.
- Eğer gerçekten europe-west3 ise: AB verisi zaten AB'dedir, bu iyi haber.
  Eğer `nam5`/`us-central` gibi bir ABD bölgesiyse: **konum değiştirilemez**,
  tek çıkış yolu **yeni bir proje/veritabanı kurup veri taşımaktır** ve
  aydınlatma metnindeki beyan **yanlıştır** (bu ayrıca başlı başına bir uyum
  sorunudur).

> **Yapılacak (kod değil, doğrulama):** Firestore ve Cloud Storage kova
> bölgelerini konsoldan teyit et; sonucu bu belgeye ve `06_...md`'ye işle.

### b.3 — Türkiye: KVKK yurt dışına aktarım (2024 sonrası)

- **7499 sayılı Kanun** (RG: 12 Mart 2024, sayı 32487), md. 34 ile KVKK'nın
  **md. 9**'unu ("Kişisel verilerin yurt dışına aktarılması") değiştirdi;
  değişiklik **1 Haziran 2024**'te yürürlüğe girdi. (doğrulandı)
- Yeni rejimde uygun güvence yöntemleri olarak **standart sözleşmeler** ve
  **bağlayıcı şirket kuralları** öngörüldü — yani AB modeline yaklaşıldı.
  Eski rejimdeki "her aktarım için Kurul izni / taahhütname" darboğazı gevşedi.
- Kurul'un **04.06.2024 tarih ve 2024/959** sayılı kararıyla standart sözleşme
  metinleri, BCR başvuru formları ve kılavuzlar kabul edildi. (doğrulandı)
- **Yurt Dışına Aktarılmasına İlişkin Usul ve Esaslar Hakkında Yönetmelik**
  10.07.2024 tarihli, 32598 sayılı RG'de yayımlanarak yürürlüğe girdi.
  (doğrulandı)
- **Bizim için kritik yükümlülük:** standart sözleşme imzalandığında **Kurul'a
  bildirim** yapılması gerekir (imzadan itibaren belirli bir süre içinde;
  sürenin gün sayısı bu notta **doğrulanmadı** — 5 iş günü olduğu yönünde
  ikincil kaynak var, teyit edilmeli). Bildirim yapılmazsa idari para cezası
  gündeme gelir.

**Sonuç:** Firestore Frankfurt'ta ise Türkiye→AB aktarımı vardır ve KVKK m.9
kapsamında **standart sözleşme + Kurul bildirimi** yolu izlenmelidir. Mevcut
aydınlatma metni bunu "açık rıza" seçeneğiyle de sunuyor (Bölüm B, madde 6) —
ancak açık rıza sistematik/sürekli aktarım için zayıf bir dayanaktır ve KVKK
Rehberi de bunu istisnai görür. **Standart sözleşme tercih edilmelidir.**

---

## (c) BİYOMETRİK VERİ DEĞERLENDİRMESİ

### c.1 — İskelet noktaları GDPR md.9 / KVKK md.6 anlamında biyometrik mi?

**Cevap: BELİRSİZ. Bu belgede kesin bir cevap verilemiyor ve verilmemelidir.**

Analiz:

- **GDPR md.4(14)** biyometrik veriyi, gerçek kişinin fiziksel/fizyolojik/
  davranışsal özelliklerine ilişkin, **"benzersiz kimlik tespitine izin veren
  veya bunu teyit eden"** özel teknik işlemeden kaynaklanan veri olarak
  tanımlar. **GDPR md.9 yasağı, biyometrik verinin "gerçek kişiyi benzersiz
  şekilde TEŞHİS ETME AMACIYLA" işlenmesine bağlıdır.** (Madde metni bu notta
  birincil kaynaktan doğrulanmadı — kavramsal olarak yerleşiktir.)
- Y SPORTS'ta poz tahmininin amacı **teşhis değil, ölçümdür** (sıçrama
  yüksekliği, eklem açısı, tekrar sayısı). Bu amaç farkı, md.9 kapsamına
  girmemek için **en güçlü argümandır.**
- **Karşı argüman:** yürüyüş/hareket örüntüsü (gait) literatürde kimlik
  ayırt edici sayılır. Yeterli çözünürlükte, zaman serisi hâlinde saklanan
  iskelet dizileri **teorik olarak** kişiyi ayırt edebilir. Bir denetim
  otoritesi "benzersiz teşhise izin veriyor" diyebilir. Bu risk sıfır değildir.
- Ayrıca: iskelet noktaları md.9 kapsamına girmese bile **hâlâ kişisel
  veridir** ve çocuğa ait olduğu için Children's Code / LGPD "üstün yarar" /
  APPI gibi rejimlerde ayrıca yüksek hassasiyetle ele alınır.
- **KVKK md.6**: biyometrik veri özel nitelikli veriler arasında sayılır. KVKK'nın
  tanımı GDPR'ınki kadar "teşhis amacı" şartına bağlanmamıştır; bu, **Türkiye'de
  riskin AB'dekinden daha yüksek** olabileceği anlamına gelir. Kurul'un bu konuda
  poz tahminine dair bir kararı bu araştırmada **bulunamadı**.
- **Mevcut çelişki:** `06_KVKK_Aydinlatma_ve_Acik_Riza.md` satır 32 "İşlenmeyen
  veriler" arasında **"biyometrik kimlik verisi"** sayıyor, ama satır 26
  "Performans" kategorisinde **"eklem açısı"** işlendiğini yazıyor. İfade
  "biyometrik **kimlik** verisi" diyerek amaç ayrımını yapmaya çalışmış — bu
  savunulabilir bir ifadedir ama **avukatın onaylaması gerekir**, çünkü karşı
  taraf bunu "biyometrik veriyi biyometrik değil diye adlandırdılar" şeklinde
  okuyabilir.

### c.2 — ABD / Illinois BIPA riski

**Evet, kayda değer bir risk var.**

- BIPA'nın "biometric identifier" tanımı sınırlı bir listedir: parmak izi, retina/
  iris taraması, **el veya yüz geometrisi taraması**, ses izi. **"Vücut iskeleti"
  veya "poz" bu listede AÇIKÇA YOKTUR.** Bu bizim lehimize.
- Ancak: BIPA, GDPR'dan farklı olarak **amaca bakmaz** — yüz geometrisinin
  çıkarılıp çıkarılmadığına bakar. Videodan **yüz** hatlarını da işleyen bir
  boru hattı (ör. kişi tespiti için yüz kullanan bir model) BIPA kapsamına
  girebilir.
- BIPA dava hacmi çok yüksektir (2019 Rosenbach kararından bu yana 1.500+ dava),
  kişi başı kanuni tazminat öngörür ve bu onu **Illinois'te varoluşsal bir risk**
  yapar.
- **Ayrıca:** FTC'nin 2025 COPPA değişiklikleri **biyometrik tanımlayıcıları
  açıkça "kişisel veri" tanımına ekledi.** Yani 13 yaş altı ABD kullanıcısı için
  poz/biyometrik veri artık net biçimde COPPA kapsamındadır.
- Illinois dışında Texas (CUBI) ve Washington'da da biyometrik kanunlar vardır;
  BIPA'dan farkı bireysel dava hakkının olmamasıdır (doğrulanmadı).

### c.3 — Video hiç sunucuya yüklenmezse risk kalkar mı?

**Kısmen kalkar — ama TAMAMEN ortadan kalkmaz.** Bu, en yüksek getirili tek
mimari karardır.

Kalkan riskler:
- Sunucuda çocuk videosu **saklanmaz** → veri ihlali durumunda ifşa olacak en
  hassas varlık ortadan kalkar. Bu en büyük kazanç.
- Sunucuya iskelet dizisi değil yalnızca **skaler metrik** (ör. "sıçrama 42 cm")
  yazılırsa, sunucuda tutulan veri biyometrik olmaktan çıkıp basit bir
  performans sayısına dönüşür. Bir ölçüm sonucunun kişiyi benzersiz teşhis
  ettiğini iddia etmek çok zordur.
- Sınır ötesi aktarım tartışması küçülür (video hiç aktarılmıyor).
- Children's Code'un veri minimizasyonu standardıyla doğrudan uyumlu.

Kalkmayan riskler:
- **Cihaz üstü işleme de "işlemedir."** GDPR/KVKK anlamında veri sorumlusu
  hâlâ bizsek (işlemeyi biz tasarlıyor ve yönetiyorsak), aydınlatma ve hukuki
  sebep yükümlülüğü devam eder. "Cihazda oldu, biz görmedik" bir muafiyet
  değildir. (Bu değerlendirme **avukata teyit ettirilmeli.**)
- BIPA "topladı/sakladı/kullandı" fiillerine bakar; cihazda çıkarım yapıp
  hemen atmak korumayı zayıflatır ama otomatik olarak muaf kılmaz.
- Kullanıcı videoyu **paylaşmayı seçerse** (keşfet akışı, sponsora gönderme)
  video zaten sunucuya çıkar. Yani "video hiç yüklenmez" mimarisi ancak
  **ölçüm hattı** için geçerlidir; paylaşım hattı ayrı ele alınmalıdır.

**Öneri:** "Ölçüm için video asla yüklenmez" ilkesini **mimari bir taahhüt**
hâline getirmek, hem hukuken en savunulabilir hem de pazarlama olarak en güçlü
konumdur. Ayrıca ham iskelet dizisini **cihazda bile kalıcı saklamamak**
(hesapla, metriği yaz, at) ek koruma sağlar.

---

## (d) MEVCUT KODUN ULUSLARARASI KULLANIMDA NEREDE YANLIŞ OLDUĞU

Madde madde, kaynak dosya referanslarıyla:

**D1. Sabit `18` eşiği kodun içine gömülü, ülke boyutu yok.**
`AuthService.js:59` (`isMinor`), `:130`, `:163` — hepsi `age < 18`.
Ülke bilgisi hiçbir yerde tutulmuyor. Eşik değiştirilemez.
→ *Etkisi:* AB'de aşırı katı (13–16 yeterliyken 18 istiyoruz: ticari sürtünme,
gereksiz veli verisi topluyoruz → **veri minimizasyonu ihlali argümanı**).
Japonya/Kore/Brezilya'da farklı eşikler var. Kural tek yönlü katı olduğu için
"eksik koruma" riski düşük, ama "gereksiz veri toplama" riski gerçek.

**D2. `MIN_AGE = 13` küresel olarak yanlış olabilir.**
`AuthService.js:63`. 13 yaş, COPPA'dan esinlenmiş klasik bir eşik. Ancak:
- Avustralya'da belirlenen sosyal medya platformlarında **16 yaş altı hesap
  açamaz ve veli onayı bu yasağı kaldırmaz.** Y SPORTS şu an listede değil ama
  keşif akışı + profil + etkileşim taşıdığı için kapsama girme ihtimali var.
  Kapsama girerse `MIN_AGE=13` + veli onayı **doğrudan ihlaldir.**
- ABD'de 13 yaş **altı** kabul edilmiyor olması iyi; ancak 13 yaşındaki bir
  ABD kullanıcısı COPPA dışı kalsa da eyalet kanunları (ör. çeşitli eyaletlerin
  "age-appropriate design" kanunları) devrede olabilir. **Araştırılmadı.**

**D3. Yaş bilgisi tamamen beyana dayalı, hiçbir doğrulama yok.**
`ProfilTamamlaScreen.js:76-83` — gün/ay/yıl serbest metin. Çocuk "1990" yazarsa
yetişkin olur ve tüm kapı devre dışı kalır.
→ *Etkisi:* Children's Code "yaşa uygun uygulama" standardı **risk temelli yaş
tanıma** istiyor. Saf beyan, yüksek riskli bir hizmet için (çocuk + video +
yetişkin kulüp/sponsor teması) muhtemelen yetersizdir. COPPA'da da "gerçekte
bildiğimiz" (actual knowledge) testine karşı savunma değildir.

**D4. Veli onayı e-posta + 8 karakterlik jetondan ibaret — "veli olduğu"
hiçbir yerde doğrulanmıyor.**
`AuthService.js:317-374` (`submitParentalConsent`), jeton `:83-90`.
Çocuk, veli e-postası alanına **kendi ikinci e-posta adresini** yazıp jetonu
kendisi girerek onayı kendi kendine verebilir. Sistem bunu ayırt edemez.
→ *Etkisi:* COPPA anlamında bu, en iyi ihtimalle "email plus"ın **eksik**
hâlidir: teyit e-postası veya telefon/posta teyidi gibi **ikinci adım yok**.
GDPR md.8'in "makul çaba" ölçütü için de zayıftır. Bkz. (e) ve (f).

**D5. `parentTc` alanı — Türkiye'ye özgü kimlik numarası, küresel şemada.**
`AuthService.js:317, 363`. T.C. kimlik numarası. Yabancı veli bunu giremez;
girse bile bu alan **ulusal kimlik numarasıdır** ve birçok rejimde ayrıca
korunan bir tanımlayıcıdır (FTC 2025 değişikliği "government-issued
identifiers"ı COPPA kişisel veri tanımına ekledi). Küresel açılımda ya
kaldırılmalı ya da ülkeye göre koşullu ve açıkça isteğe bağlı olmalı.

**D6. Veli onayı için `signInAnonymously()` kullanılıyor.**
`AuthService.js:321, 413`. Onayı veren kişinin **hiçbir kimliği yok**. Kanıt
kaydında yalnızca velinin beyan ettiği ad var. Denetimde "bu onayı velinin
verdiğini nasıl biliyorsunuz?" sorusuna verilecek cevap yok.

**D7. `onayKaniti` bilinçli olarak IP adresi ve cihaz bilgisini saklamıyor.**
`consentRules.js:114-143`. KVKK veri minimizasyonu gerekçesiyle yapılmış,
tutarlı bir tercih. **Ancak** `06_KVKK_...md` satır 166 ve 170 beyan formunda
**"IP: ......"** alanı var — belge IP topladığımızı söylüyor, kod toplamıyor.
Belge ile kod çelişiyor. Ayrıca COPPA denetiminde rıza kaydının doğrulanabilir
olması beklenir; hangisinin doğru olduğuna karar verilmeli.

**D8. `isMinor(birthDate)` bilinmeyende `true` dönüyor ama `MIN_AGE` kontrolü
`hesapProfiliniAc` içinde ayrıca yapılıyor — ülke bilgisi eklenirse bu iki
katmanın senkron kalması gerekir.** Şu an mantık üç yerde tekrarlanıyor
(`signUp`, `hesapProfiliniAc`, `ProfilTamamlaScreen.gecerli`). Ülke boyutu
eklenince bu tekrar **kesinlikle bir yerde unutulacaktır** — geçmişte tam bu
olmuş (Google giriş yolu kapıyı atlamış, `ProfilTamamlaScreen.js:5-8`).

**D9. 72 saatlik jeton + 24 saatlik cayma penceresi tek ve küresel.**
`consentRules.js:20, 27`. Bunlar hukuken zorunlu sayılar değil, ürün
tercihleri — sorun değil. **Ancak** 24 saatten sonra veli "destek@ysports.com.tr
adresine yazın" deniyor (`AuthService.js:431-433`). GDPR/KVKK'da **rıza her
zaman, kolayca geri alınabilir olmalıdır.** E-posta yazmaya zorlamak
"vermek kadar kolay geri almak" ilkesine aykırı okunabilir. Bu, uluslararası
kullanımda değil **şu anda bile** bir risktir.

**D10. Konum: aydınlatma metni "il düzeyinde" diyor; Children's Code konum
servislerinin varsayılan KAPALI olmasını istiyor.** Kodda konumun varsayılan
durumu bu notta incelenmedi — **kontrol edilmeli**.

**D11. Aydınlatma metnindeki barındırma bölgesi beyanı (europe-west3)
depodan doğrulanamıyor.** Bkz. (b.2). Yanlışsa bu, yanıltıcı aydınlatma
metnidir.

---

## (e) ÖNERİLEN TEKNİK ÇÖZÜM

> Kod bu notta **değiştirilmemiştir**. Aşağıdakiler öneridir.

### e.1 — Ülke → eşik tablosunu tek bir veri dosyasında tut

Yeni dosya: `ysports-mobile/src/data/ageThresholds.js` (veya JSON).
Kural mantığı **kodda değil veride** olmalı ki avukat düzeltmesi kod değişikliği
gerektirmesin ve OTA ile dağıtılabilsin.

Her ülke için tek bir kayıt, üç ayrı alan (bunlar farklı şeylerdir, tek sayıya
sıkıştırılmamalı):

- `dijitalRizaYasi` — bu yaşın altında veri işleme için veli **rızası** gerekir.
- `sozlesmeYasi` — bu yaşın altında **sözleşme** için yasal temsilci onayı
  gerekir (TR'de 18).
- `minKayitYasi` — bu yaşın altında platform hiç hesap açmaz (AU örneğinde 16).

Ayrıca ülke bazında bayraklar: `cocukKoduVar` (UK/AU tarzı tasarım kodu),
`ucuncuTarafIfsasiIcinAyriOnay` (COPPA 2025), `biyometrikOzelNitelikli` (TR).

**Efektif eşik = max(dijitalRizaYasi, sozlesmeYasi).** Y SPORTS sözleşme
kuruyor (sporcu sözleşmesi) — yani AB'de dijital rıza yaşı 13 olsa bile
sözleşme ehliyeti nedeniyle veli onayına yine ihtiyaç olabilir. **Bu tam olarak
avukata sorulacak sorudur** (bkz. f). Kod bu iki ekseni ayrı tuttuğu sürece
cevap ne olursa olsun uyum sağlanabilir.

**Bilinmeyen ülke → en katı varsayılan** (18 / 18 / 13). Mevcut davranış zaten
budur; korunmalı.

### e.2 — Yaş mantığını TEK fonksiyona indir

`AuthService.js` içinde `yasKapisi({ birthDate, ulke })` → `{ kayitOlabilir,
veliOnayiGerekli, gerekce, esikler }`. `signUp`, `hesapProfiliniAc` ve
`ProfilTamamlaScreen` **yalnızca** bunu çağırsın. D8'deki üç ayrı kopya
tekrarı böyle biter. Firebase'e bağımlı olmadığı için `consentRules.js` gibi
node ile test edilebilir olmalı.

### e.3 — Ülke nasıl belirlenmeli?

Üç sinyal var, hiçbiri tek başına yeterli değil:

| Sinyal | Güvenilirlik | Hukuki savunulabilirlik | Not |
|---|---|---|---|
| **Kullanıcı beyanı** (ülke seçimi) | Düşük (çocuk yalan söyleyebilir) | **En yüksek** | Şeffaf, kullanıcı kontrolünde, GDPR'ın doğruluk ilkesiyle uyumlu |
| **IP / GeoIP** | Orta (VPN ile aşılır) | Orta | IP'nin kendisi kişisel veridir; saklamak ek yükümlülük getirir |
| **Cihaz yerel ayarı / bölgesi** | Orta | Orta | Sürtünmesiz; ama göçmen/çok dilli kullanıcıda yanılır |

**Önerilen: beyan birincil, diğerleri çelişki tespiti için.**

1. Kullanıcı kayıtta ülkesini **açıkça seçer** (varsayılan boş — otomatik
   doldurma "nudge" sayılabilir).
2. Cihaz bölgesi ve/veya GeoIP **yalnızca çelişki kontrolü** için okunur.
   Çelişki varsa **iki ülkeden hangisi daha katıysa o uygulanır** ("en katı
   kazanır" kuralı). Bu, hem hukuken savunulabilir hem de VPN oyununu
   ödüllendirmez.
3. **IP adresi saklanmaz**, sadece anlık ülke koduna çevrilip atılır. Bu,
   `onayKaniti`'nın mevcut minimizasyon felsefesiyle tutarlıdır.
4. Ülke değişikliği **sonradan sıkılaştırabilir ama gevşetemez** — kullanıcı
   veli onayı kapısını aşmak için ülkesini değiştiremesin. Değişiklik
   kaydedilmeli (audit log).

**Kaydedilecek alan:** `users/{uid}.jurisdiction = { ulke, kaynak: 'beyan' |
'cihaz' | 'catisma_en_kati', karar: 'TR', kararTarihi }`. Denetimde "neden bu
eşiği uyguladınız" sorusunun cevabı bu alandır.

### e.4 — Doğrulanabilir ebeveyn rızasını katmanlı yap

Mevcut (jeton + çocuğun e-postası + 72 saat) **korunsun**, üstüne risk
seviyesine göre katman eklensin:

**Katman 0 (bugün var):** 8 karakterlik jeton + çocuk e-postası eşleşmesi.
31^8 ≈ 8.5×10^11 — kaba kuvvete karşı yeterli. Bu iyi bir tasarım.

**Katman 1 — veli e-postasının GERÇEKTEN velinin kontrolünde olduğunu kanıtla
(hemen yapılmalı, ucuz):**
Jeton çocuğun ekranında gösterilmesin veya **yalnız orada gösterilmesin** —
**veli e-postasına gönderilsin**. Şu an çocuk jetonu ekranda görüyor ve veli
e-postasını da kendisi yazıyor; bu iki uçlu bir sistem değil. Jeton yalnızca
veli e-postasına giderse, çocuk "veli" alanına kendi adresini yazmadıkça
onayı kendi veremez.

**Katman 2 — COPPA "email plus"ın eksik ikinci adımı (gerekli):**
Onay verildikten sonra veli adresine **teyit e-postası** ("Onayınız kaydedildi,
siz değilseniz şu bağlantıdan iptal edin"). Bu, FTC'nin email plus tanımında
açıkça sayılan ek adımdır ve uygulaması ucuzdur. **Mevcut kodda yok.**

**Katman 3 — yüksek riskli işlemler için güçlü VPC (ABD 13 yaş altı ve
üçüncü taraf ifşası için muhtemelen ZORUNLU):**
Sponsor eşleşmesi / genel keşif akışında yayın / ödeme gibi **üçüncü tarafa
ifşa** içeren adımlar açılmadan önce ek doğrulama: küçük tutarlı kart işlemi
(iade edilir), devlet kimliğiyle doğrulama, veya görüntülü görüşme.
COPPA'nın "internal use only" sliding scale istisnası bize **uymuyor** çünkü
iş modelimiz ifşaya dayalı.
→ Mimari öneri: **iki aşamalı onay**. Katman 1+2 hesabı açar (yalnızca kendi
verisini görür, ölçüm yapar, hiçbir şey yayınlanmaz); Katman 3 **yayın/eşleşme/
ödeme** yeteneklerini açar. Bu zaten mevcut `consentStatus` + `visibility`
mimarisine doğal oturur: `consentStatus: 'pending' | 'approved_basic' |
'approved_full'`.

**Katman 4 — cayma:** D9'daki e-posta zorunluluğu kaldırılmalı; veli 24 saatten
sonra da uygulama içinden tek dokunuşla geri alabilmeli (kimlik doğrulaması
gerekiyorsa jeton+e-posta yeterli).

### e.5 — Video mimarisi: taahhüt hâline getir

- Ölçüm için video **hiçbir koşulda sunucuya yüklenmez**; cihazda işlenir,
  yalnızca skaler metrikler yazılır.
- Ham iskelet dizisi cihazda da kalıcı saklanmaz.
- Video ancak kullanıcı **açıkça paylaşmayı seçtiğinde** yüklenir ve bu ayrı bir
  rızadır (aydınlatma metninde zaten ayrı — iyi).
- Bu ilke koda yorum olarak değil, **testle** sabitlenmeli (ölçüm hattında
  storage upload çağrısı olmadığını doğrulayan bir test).

### e.6 — Children's Code varsayılanları

Küresel açılımdan bağımsız, bugün yapılabilir:
- Küçük hesaplarda konum varsayılan **kapalı** (aydınlatma "il düzeyinde" diyor,
  varsayılan durum kontrol edilmeli).
- `visibility: 'restricted'` zaten var — **iyi**, korunmalı.
- Yetişkinden küçüğe doğrudan mesaj engeli — aydınlatma metninde vaat ediliyor
  (satır 99); kodda uygulandığı **doğrulanmadı, kontrol edilmeli**.
- Profilleme ile reklam yok — vaat ediliyor (satır 101); teyit edilmeli.

---

## (f) AVUKATA SORULMALI

1. **Y SPORTS bir "sözleşme" kuruyor (sporcu sözleşmesi). AB'de dijital rıza
   yaşı 13–16 olsa bile, sözleşme ehliyeti nedeniyle her AB ülkesinde yine
   18 (veya o ülkenin rüşt yaşı) mı esas alınmalı?** Eğer evet ise, mevcut sabit
   18 kuralı AB için doğrudur ve tabloya gerek yoktur — bu tek soru projenin
   yönünü belirler.
2. **Sözleşmeyi ertelersek?** Yani küçük, veli onayı olmadan yalnızca "ölçüm
   yapan, hiçbir şey yayınlamayan" bir hesap açabilir mi — bu sözleşme sayılır
   mı, yoksa yalnızca veri işleme mi?
3. **Poz tahminiyle üretilen iskelet noktaları:** (a) GDPR md.9, (b) KVKK md.6
   kapsamına girer mi? Amaç "teşhis değil ölçüm" savunması yeterli mi?
   KVKK'nın tanımı GDPR'dan daha geniş olduğu için Türkiye'de ayrı bir sonuç
   çıkar mı?
4. **Cihaz üstü işleme:** video sunucuya hiç gitmezse ve yalnızca skaler metrik
   yazılırsa, biz hangi işlemenin veri sorumlusuyuz? Bu, aydınlatma ve hukuki
   sebep yükümlülüğünü değiştirir mi?
5. **BIPA:** boru hattımızda yüz geometrisi çıkarımı yoksa (yalnızca vücut
   iskeleti), Illinois riski kabul edilebilir mi? Illinois kullanıcılarını
   tamamen dışlamak (geo-block) ticari olarak daha akılcı mı?
6. **COPPA VPC:** iş modelimiz üçüncü taraf ifşası içerdiğine göre, "email plus"
   kesin olarak yetersiz mi? Katman 3 (kart/kimlik/video) hangi noktada
   tetiklenmeli — hesap açılışında mı, ilk yayında mı?
7. **İki aşamalı onay** (e.4) modeli COPPA ve GDPR bakımından savunulabilir mi,
   yoksa "rıza alınmadan veri toplandı" olarak mı okunur?
8. **Ülke belirleme:** beyan + "çelişkide en katı kazanır" yaklaşımı denetimde
   yeterli özen sayılır mı? IP'yi hiç saklamamak lehimize mi aleyhimize mi?
9. **Yaş doğrulama:** saf beyan, UK Children's Code'un "risk temelli yaş tanıma"
   standardını karşılar mı? Karşılamıyorsa asgari ne gerekir?
10. **KVKK m.9:** Firestore AB'deyse, standart sözleşme yolu için Kurul'a
    bildirim süresi tam olarak kaç gündür ve bugüne kadar yapılmadıysa sonuç
    nedir? Aydınlatma metnindeki "açık rıza ile yurt dışına aktarım" seçeneği
    (Bölüm B md.6) sistematik aktarım için geçerli bir dayanak mı?
11. **Aydınlatma metnindeki "biyometrik kimlik verisi işlenmez" ifadesi** (satır
    32), eklem açısı işlenirken (satır 26) yanıltıcı sayılır mı?
12. **Avustralya:** Y SPORTS, Online Safety Amendment (Social Media Minimum Age)
    Act kapsamında "age-restricted social media platform" tanımına girer mi?
    Girmiyorsa hangi özellik eklenirse girer? (Keşif akışı buna en yakın özellik.)
13. **VERBİS:** özel nitelikli veri işlendiği kabul edilirse (bkz. soru 3) VERBİS
    kaydı zorunlu hale gelir mi? `06_...md` satır 13-17 bunu açık bırakıyor.
14. **Tunus:** Kanun 2004-63 ve INPDP rejiminde çocuk verisi için özel bir eşik
    veya izin yükümlülüğü var mı? (Bu notta hiç araştırılmadı.)
15. **Rızayı geri alma:** 24 saatten sonra e-posta yazma zorunluluğu (D9)
    "vermek kadar kolay geri alma" ilkesine aykırı mı?

---

## (g) KAYNAKÇA

**Doğrulanan birincil/yarı-birincil kaynaklar**
- GDPR md. 8 tam metni — https://gdpr-info.eu/art-8-gdpr/
- Cloud Firestore locations (bölge listesi, eur3 bileşimi, konumun
  değiştirilemezliği) — https://firebase.google.com/docs/firestore/locations
- 16 CFR Part 312 — COPPA Rule (eCFR) — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312
- 16 CFR 312.5 — Parental consent — https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312/section-312.5
- FTC — COPPA final rule değişiklikleri duyurusu — https://www.ftc.gov/news-events/news/press-releases/2025/01/ftc-finalizes-changes-childrens-privacy-rule-limiting-companies-ability-monetize-kids-data
- Federal Register — Children's Online Privacy Protection Rule (22.04.2025) — https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
- ICO — Introduction to the Children's code — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/introduction-to-the-childrens-code/
- ICO — Age appropriate design: a code of practice — https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/
- KVKK — Yurt Dışına Aktarım — https://www.kvkk.gov.tr/Icerik/2053/Yurtdisina-Aktarim
- KVKK — Kişisel Verilerin Yurt Dışına Aktarılması Rehberi (Yayın No: 48) — https://www.kvkk.gov.tr/Icerik/8142/Kisisel-Verilerin-Yurt-Disina-Aktarilmasi-Rehberi
- KVKK — Standart sözleşme metinlerinin İngilizce çevirisi duyurusu — https://www.kvkk.gov.tr/Icerik/7998/Standart-Sozlesme-Metinlerinin-Ingilizce-Cevirisine-Iliskin-Duyuru
- LGPD md. 14 metni — https://lgpd-brazil.info/chapter_02/article_14
- OAIC — Social Media Minimum Age — https://www.oaic.gov.au/privacy/your-privacy-rights/social-media-minimum-age
- eSafety Commissioner — Social media age restrictions — https://www.esafety.gov.au/about-us/industry-regulation/social-media-age-restrictions
- OPC Kanada — Guidelines for obtaining meaningful consent — https://www.priv.gc.ca/en/privacy-topics/collecting-personal-information/consent/gl_omc_201805/
- OPC Kanada — Collecting from kids? Ten tips — https://www.priv.gc.ca/en/privacy-topics/business-privacy/bus_kids/02_05_d_62_tips/

**İkincil kaynaklar (tablolar ve yorumlar — teyit gerekir)**
- EuConsent — Digital Age of Consent under the GDPR (a.2 tablosunun kaynağı) — https://euconsent.eu/digital-age-of-consent-under-the-gdpr/
- Library of Congress — Children's Online Privacy and Data Protection in Selected European Countries — https://tile.loc.gov/storage-services/service/ll/llglrd/2021680641/2021680641.pdf
- White & Case — Unpacking the FTC's COPPA amendments — https://www.whitecase.com/insight-alert/unpacking-ftcs-coppa-amendments-what-you-need-know
- Davis Wright Tremaine — COPPA Rule amended — https://www.dwt.com/blogs/privacy--security-law-blog/2025/05/coppa-rule-ftc-amended-childrens-privacy
- Securiti — FTC's 2025 COPPA Final Rule Amendments — https://securiti.ai/ftc-coppa-final-rule-amendments/
- İBK Hukuk — 7499 Sayılı Yasa ile KVKK'da Yapılan Değişiklikler — https://www.ibkhukuk.com/7499-sayili-yasa-ile-kvkkda-yapilan-degisiklikler/
- CottGroup — Standart Sözleşme Bildirim Yükümlülüğü ve Yaptırımları — https://www.cottgroup.com/tr/blog/kvkk-gdpr/item/standart-sozlesme-bildirim-yukumlulugu-ve-yaptirimlari
- Eralp Hukuk — Çocuk Verilerinin KVKK ve GDPR'a göre İşlenmesi — https://www.eralp.av.tr/kvkk-ve-gdpra-gore-cocuk-verilerinin-islenmesi/
- Prof. Dr. M. V. Dülger — GDPR ve KVKK bakımından çocukların kişisel verileri — https://www.hukukihaber.net/gdpr-ve-kvkk-bakimindan-cocuklarin-kisisel-verilerinin-korunmasi-ve-konuya-iliskin-kurul-kararinin-degerlendirilmesi
- CNN Türk — "dijital rıza yaşı" düzenlemesi haberi (taslak, yasa değil) — https://www.cnnturk.com/turkiye/yeni-duzenleme-yolda-cocuklarin-verileri-dijital-riza-yasi-ile-korunacak-3450912
- Kim & Chang — PIPC çocuk ve ergen kişisel verisi kılavuzu — https://www.kimchang.com/en/insights/detail.kc?sch_section=4&idx=25476
- Mori Hamada — Japonya APPI değişiklikleri (2026) — https://www.morihamada.com/en/insights/newsletters/138006
- IAPP — Brezilya LGPD'de çocuk verisi ve zorunlu rıza — https://iapp.org/news/a/can-mandatory-consent-be-optional-processing-childrens-personal-data-under-brazils-lgpd
- Inside Privacy — ANPD kamuoyu istişaresi (küçüklerin verisi) — https://www.insideprivacy.com/childrens-privacy/brazils-anpd-launches-public-consultation-on-the-processing-of-minors-personal-data/
- Ashurst — Australia's Children's Online Privacy Code — https://www.ashurstperkinscoie.com/en/insights/the-kids-are-online-what-australias-childrens-online-privacy-code-means-for-you/
- National Law Review — 2025 biyometrik gizlilik davaları derlemesi (BIPA) — https://natlawreview.com/article/2025-year-review-biometric-privacy-litigation
- Epstein Becker Green — Biometric Backlash: BIPA and Beyond — https://www.commerciallitigationupdate.com/biometric-backlash-the-rising-wave-of-litigation-under-bipa-and-beyond

**Araştırılmayan / eksik kalan**
- Tunus (Kanon 2004-63, INPDP) — hiç araştırılmadı.
- ABD eyalet düzeyi "age-appropriate design" kanunları (CA AADC vb.) —
  araştırılmadı.
- Çin (PIPL md. 31, 14 yaş) — araştırılmadı.
- Hindistan (DPDP Act 2023, 18 yaş + doğrulanabilir veli rızası) —
  araştırılmadı; eğer doğruysa Y SPORTS'un mevcut 18 kuralıyla uyumlu olur.
- ICO Children's Code'un 15 standardının tam listesi — okunmadı.
