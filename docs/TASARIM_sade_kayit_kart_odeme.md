# Y SPORTS — Sade Kayıt, Sporcu Kartı ve Otomatik Ödeme Dağıtımı (Tasarım)
Tarih: 2026-12-18 · Durum: ONAYLANDI — oranlar ve 10 gün kararı verildi; sağlayıcı (iyzico/PayTR) seçimi bekliyor

## 1. Sade arayüz ilkesi
- Her rol tek ana ekran görür; en fazla 3 sekme.
- Sporcu: **Kartım · Keşfet · Teklifler**
- Sponsor: **Keşfet · Tekliflerim · Ödemeler**
- Kulüp / Federasyon / Temsilci: **Sporcularım · Onaylar · Gelirlerim**

## 2. Sporcu kaydı (3 adım, ~1 dakika)
1. **Telefon + SMS kodu** (şifre yok). Ad, soyad, doğum tarihi.
2. **Branş + il + kulüp** (listeden seç; kulüp yoksa "Kulübüm yok").
3. **Kart fotoğrafı** (1 adet) → kayıt biter, kart oluşur.
- 18 yaş altı: 1. adımdan sonra veli telefonu istenir; veli SMS ile onaylamadan kart **gizli** kalır (mevcut OnayKapisi akışı korunur).
- Geri kalan her şey (sosyal medya, video, fotoğraflar) kayıttan SONRA "Kartını tamamla %40" çubuğuyla istenir — kaydı uzatmaz.

## 3. Sporcu kartı
| Alan | Kural |
|---|---|
| Tanıtım videosu | **Tam 1 adet**, en fazla 60 sn, dikey. Yenisi eskisinin yerine geçer. |
| Fotoğraflar | En fazla **6** adet. |
| Sosyal medya | Instagram, TikTok, YouTube, X — kullanıcı adı veya bağlantı. Mevcut `sosyalRules.baglantiyiDenetle` ile biçim denetimi. |
| Rozetler | "Temsilci doğruladı", "Kulüp onaylı", SGD puanı |
- **Sosyal hesap doğrulama:** Sporcu, hesabının biyografisine kartta gösterilen 6 haneli kodu yazar; temsilci/yönetici bakıp "Doğrulandı" der. (Instagram/TikTok API'si bunu otomatik yapmaya izin vermiyor — sahte "AI doğruladı" gösterilmez.)
- **Sponsor görünümü:** Video en üstte otomatik oynar (sessiz), altında fotoğraflar, sosyal hesap düğmeleri (uygulamayı açar), takipçi sayısı (sporcunun girdiği + doğrulama rozeti), SGD puanı, "Teklif ver" düğmesi.
- **KARAR (2026-12-18):** 18 yaş altı kart sponsora **yalnızca veli SMS onayıyla** görünür; onay yoksa gizli. Parası veli IBAN'ına gider. (`sponsorGorebilirMi`)

## 4. Otomatik ödeme dağıtımı (en önemli kısım)

> **GEÇERSİZ (karar 28.12.2026):** Sözleşmedeki düzen seçildi: sponsor bedeli doğrudan sporcuya öder, Y SPORTS %12'yi sponsora fatura eder, kulüp %5, il temsilcisi %3, federasyon pay almaz. Aşağıdaki bölüştürme, oran ve 10 gün bekleme kuralları uygulanmaz.

### 4.1 Temel karar: parayı Y SPORTS tutmaz
Para toplayıp dağıtmak Türkiye'de **ödeme kuruluşu lisansı** ister (6493 sayılı Kanun). Bu yüzden lisanslı bir **pazaryeri / bölünmüş ödeme** altyapısı kullanılır:
- **iyzico Pazaryeri** veya **PayTR Pazaryeri** (ikisi de "alt üye işyeri" + otomatik bölme destekler).
- Sponsor kartla/havaleyle öder → para sağlayıcıda bekler → sözleşme koşulu sağlanınca sağlayıcı **her alıcının kendi IBAN'ına** otomatik böler.
- Y SPORTS sadece **talimat verir ve kayıt tutar**; paraya dokunmaz.

### 4.2 Alıcılar (alt üye işyeri)
Her alıcı bir kez kayıt olur; kimlik/vergi doğrulamasını **sağlayıcı** yapar (KYC):
| Alıcı | Kayıt bilgisi |
|---|---|
| Sporcu (18+) | TCKN, IBAN (kendi adına) |
| Sporcu (18 altı) | **Veli** TCKN + veli IBAN'ı |
| Kulüp | Vergi no, kurum IBAN'ı |
| Federasyon | Vergi no, kurum IBAN'ı |
| İl temsilcisi | TCKN/vergi no, IBAN |
| Y SPORTS | Platform komisyonu (sağlayıcı otomatik keser) |
IBAN'ı onaylanmamış alıcıya ödeme planlanamaz → sözleşme imzalanamaz.

### 4.3 Dağıtım oranları
- **KARAR (2026-12-18):** **Sporcu %75 · Kulüp %5 · Federasyon %5 · İl temsilcisi %5 · Y SPORTS %10**
- **KARAR:** Para, sponsor ödemesinden **10 gün sonra** otomatik dağıtılır (bu sürede itiraz açılabilir; itiraz varsa bekletilir).
- Branş/federasyon bazında şablon değiştirilebilir; sözleşmede taraflar görür ve **dijital onaylar**.
- Kurallar (kodda test edilecek saf fonksiyon `odemeDagit()`):
  - Oranların toplamı tam 100 olmalı, aksi hâlde sözleşme kaydedilmez.
  - Hesap **kuruş (tam sayı)** üzerinden yapılır; yuvarlama artığı platform payına eklenir → toplam her zaman ödenen tutara eşit.
  - Kulübü olmayan sporcuda kulüp payı sporcuya geçer.
  - Bir alıcı yoksa/IBAN'ı yoksa dağıtım **başlamaz** (sessizce başkasına aktarılmaz).

### 4.4 Akış
```
Sponsor teklif verir → Sporcu (ve 18 altıysa veli) + kulüp onaylar
→ Sözleşme: tutar, taksit/hedefler, dağıtım oranları kilitlenir
→ Sponsor öder (sağlayıcıda bekletilir)
→ Hedef gerçekleşince (ör. ay sonu, maç, paylaşım) temsilci "Tamamlandı" der
   veya tarih gelince otomatik
→ Sunucu, sağlayıcıya "onayla/böl" talimatı verir
→ Sağlayıcı herkesin IBAN'ına yatırır → webhook gelir → defter güncellenir
→ Her taraf "Gelirlerim"de dekontu görür
```
- Anlaşmazlık: temsilci "itiraz" açarsa ödeme bekletilir, yönetici karar verir; iade sağlayıcı üzerinden.

### 4.5 Güvenlik ve doğruluk (otomasyonun "doğru" olması için)
- Ödeme komutlarını **sadece sunucu** (Firebase Cloud Functions) verir; uygulama asla doğrudan para işlemi yapmaz.
- Firestore `odemeler`, `defter` koleksiyonlarına **istemci yazamaz** (security rules); sadece fonksiyon yazar.
- Her işlem **idempotent** (aynı webhook iki kez gelirse çift ödeme olmaz — işlem kimliğiyle kontrol).
- **Değiştirilemez defter:** her hareket yeni satır; silme/düzenleme yok. Günlük mutabakat: defter toplamı = sağlayıcı raporu; fark varsa yöneticiye bildirim.
- Webhook imzası doğrulanır; API anahtarları Secret Manager'da.

### 4.6 Vergi/fatura (muhasebeciyle netleşmeli)
- Sponsorluk geliri için fatura/serbest meslek makbuzu ve stopaj yükümlülükleri alıcıya göre değişir; sistem her ödeme için **belge kaydı** üretir, vergi hesabını muhasebeci onaylar. Uygulama vergi danışmanlığı yapmaz.

## 5. Uygulama sırası
1. Sade kayıt (3 adım) + 3 sekmeli rol ekranları.
2. Sporcu kartı: 1 video, 6 fotoğraf, sosyal hesaplar + kod ile doğrulama; sponsor kart görünümü.
3. `odemeDagit()` saf fonksiyonu + testleri (kuruş, yuvarlama, eksik alıcı).
4. Sağlayıcı seçimi + **sandbox** hesabı (iyzico/PayTR test ortamı) → Cloud Functions: alt üye kaydı, ödeme, bölme, webhook, defter.
5. Gelirlerim ekranları + günlük mutabakat görevi.
6. Canlıya geçiş: sağlayıcı sözleşmesi, şirket evrakı, KVKK aydınlatma metni.

## 6. Kullanıcıdan karar gereken noktalar
- Ödeme sağlayıcısı: iyzico mu PayTR mi?
- Varsayılan dağıtım oranları.
- Ödeme ne zaman bölünsün: peşin mi, aylık mı, hedefe bağlı mı?

## 7. Bot testinden sonra eklenen kurallar (2026-12-18)
- **İade:** iade edilen ödeme hiç dağıtılmaz (`dagitilabilirMi({ iadeEdildi })`).
- **İtiraz süresi:** 14 gün çözülmeyen itiraz admin'e yükselir; sistem kendisi karar vermez (`itirazYukseltilsinMi`).
- **Tek uyarı:** aynı ödeme + aynı hata için admin'e yalnızca bir bildirim (`uyariGonderilsinMi`).
- **Sosyal medya:** sahipliği bio koduyla doğrulanmamış hesap sponsora gösterilmez (`gosterilecekHesaplar`).
- **Paylaşılabilir kart linki:** `ysports.app/sporcu/<ad>-<id>` (`kartLinki`).
- Açık kalanlar (kod değil, karar/iş): federasyon sponsorluk izni, kulüp onayı, sponsor logosu/rozeti, sponsor görünürlük raporu, fatura/stopaj (muhasebeci).
