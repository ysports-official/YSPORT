# Google Play başvuru dosyası

Hazırlanma: 29 Aralık 2026. Kurallar aynı gün Google'ın resmî sayfalarından okundu (kaynaklar en altta).
Eski liste: `docs/hukuk/03_magaza_gereklilikleri.md` (7 Ağustos 2026). Çelişirse bu dosya geçerli.

## 1. Mağaza metni

**Uygulama adı (30 harf sınırı):** Y SPORTS: Sporcu Kartı

**Kısa açıklama (80 harf sınırı):** Ölçümlerini kaydet, sporcu kartını oluştur, sponsorların seni görsün.

**Tam açıklama:**

Y SPORTS, sporcuların gelişimini kaydettiği ve kendini tanıttığı ücretsiz bir uygulamadır. 76 spor dalı vardır.

SPORCU
• Sporcu kartını oluştur: dal, il, kulüp, tanıtım notu
• Test ve yarışma sonuçlarını kaydet, kendi geçmişinle karşılaştır
• Telefon kamerasıyla hareket say; kamera görüntüsü telefondan çıkmaz
• Dalının ajanına sor: yaş grupları, lisans, kurallar. Cevap federasyon belgelerinden gelir, kaynağı yazar

KULÜP, FEDERASYON VE İL TEMSİLCİSİ
• Sporcularını listele, takım sonuçlarını gir, yoklama al
• Sporcuya hedef ver, duyuru yayınla

SPONSOR
• Branşa ve ile göre sporcu bul, paketleri incele

18 YAŞ ALTI
• Veli onayı gelene kadar hesap kısıtlıdır
• 18 yaş altı sporcuların videoları genel akışta görünmez
• Uygunsuz içeriği bildirebilir, kullanıcıyı engelleyebilirsin

Y SPORTS sporcudan ücret istemez, transfer aracılığı yapmaz, sponsor bulma sözü vermez ve yetenek tahmini yapmaz. Ölçümler bilgi içindir, sağlık değerlendirmesi değildir.

**Kategori:** Spor. **Reklam:** Yok. **Uygulama içi satın alma:** Yok.

## 2. Bağlantılar

| Alan | Adres |
|---|---|
| Gizlilik politikası | https://ysports-31e37.web.app/gizlilik.html |
| Hesap silme | https://ysports-31e37.web.app/hesap-silme.html |

İkisi de 29.12.2026'da açıldı (200).

## 3. Hedef kitle ve içerik

- Yaş grupları: **13-15, 16-17, 18 ve üzeri**. 12 ve altı seçilmez. AÇIK: uygulama 15 yaş altına yeni kayıt almıyor; avukat cevabından (a sorusu, 5651) sonra 13-15 seçimi yeniden bakılmalı.
- Yaş, kayıtta doğum tarihiyle sorulur.
- Mağaza görsellerinde çocuk yüzü ve çizgi karakter kullanılmaz.

## 4. Veri güvenliği formu

| Veri | Toplanır | Paylaşılır | Zorunlu | Amaç |
|---|---|---|---|---|
| Ad, e-posta | Evet | Hayır* | Evet | Hesap |
| Veli e-postası | Evet | Hayır | 18 altında | Veli onayı |
| Doğum tarihi | Evet | Hayır | Evet | Yaş kuralı |
| Fotoğraf, video, ses | Evet | Hayır* | Hayır | Uygulama işlevi |
| Spor ölçümleri (sağlık ve fitness) | Evet | Hayır* | Hayır | Uygulama işlevi |
| Uygulama içi mesaj: destek sorusu | Evet | Hayır | Hayır | Destek |
| Konum, rehber, reklam kimliği | Hayır | | | |
| Ödeme bilgisi | Hayır | | | |

\* Kullanıcının kendi isteğiyle öteki kullanıcılara (kulüp, sponsor) görünen bilgi. Google'ın "paylaşım" tanımındaki istisnaya uyup uymadığı form doldurulurken okunmalı; emin olunmazsa "Evet" seçilir.

- Aktarımda şifreleme: Evet. Silme isteği: Evet (uygulama içi ve web).
- Silinmeyip saklanan kayıtlar gizlilik sayfasının 8. bölümünde yazılı.
- `package.json`da reklam, analiz ve konum paketi yok (29.12.2026).

## 5. İçerik derecelendirme (IARC) cevapları

Şiddet, cinsellik, kumar, uyuşturucu: Hayır. Kullanıcı içeriği paylaşımı: **Evet**. Kullanıcılar arası etkileşim: **Evet**. Konum paylaşımı: Hayır. Dijital satın alma: Hayır.

## 6. Kural kontrolü

| Kural | Durum |
|---|---|
| Hedef API 36 | Uyuyor (React Native 0.85 sürüm dosyası) |
| Uygulama içi ve web'den hesap silme | Var |
| İçerik bildirme ve engelleme | Var (`SikayetSheet.js`) |
| İçerik yüklemeden önce güvenlik hatırlatması | Var (`guvenlikHatirlatma.js`), Huawei'de fotoğrafta denendi |
| Ön inceleme | Var, yönetici onaylar |
| Çocuk güvenliği standartları sayfası | "Sosyal" ve "Tanışma" kategorileri için zorunlu; Spor kategorisi seçilirse istenmiyor. Yine de yazılması önerilir |
| 12 testçi, 14 gün kesintisiz kapalı test | 13.11.2023 sonrası açılmış KİŞİSEL hesapta zorunlu |
| AAB paketi | Hazır (29.12.2026): sürüm 1.0.0, sürüm kodu 2, 62 MB, imzalı. Masaüstü `YSPORTS_MAGAZA/ysports-1.0.0-2.aab`. Telefonda denenmedi, mağazaya GÖNDERİLMEDİ. Sonraki derlemede gereksiz görünen SYSTEM_ALERT_WINDOW ve eski depolama izinleri çıkarılabilir mi bakılmalı |
| Yayın imza anahtarı | Expo hesabında saklanan anahtar (Build Credentials J0FKInRInJ). Yedeği alınmalı; kaybolursa güncelleme yayınlamak zorlaşır |

## 7. Sahibinin yapacakları

1. Play Console hesabının türü (kişisel mi, kuruluş mu) ve ödeme.
2. İnceleme ekibi için deneme hesabı.
3. Avukat onayı: gizlilik sayfası kendi içinde "avukat onayından geçmemiştir" diyor.
4. 12 testçi bulmak (hesap kişiselse).

## 8. Gizlilik sayfasında uygulamayla uyuşmayan yerler (avukata)

- Veli onayı "72 saat geçerli bağlantı" diye anlatılıyor; uygulamada veli kendi e-postasıyla girip onaylıyor.
- "13 yaşından küçüklere kapalı" yazıyor; uygulama 15 yaş altına yeni kayıt açmıyor.
- Rol listesinde sponsor yok.
- Destek soruları ve veli e-postasıyla giriş veri tablosunda anlatılmıyor.

## Görseller

`gorsel/ikon-512.png` (512x512), `gorsel/one-cikan-1024x500.png`, `gorsel/ekran-*.png` (1080x1920).

## Kaynaklar (29.12.2026'da okundu)

support.google.com/googleplay/android-developer/answer/ : 11926878 (API), 14151465 (testçi), 14747720 (çocuk güvenliği), 9866151 (görseller), 13327111 (hesap silme), 9876937 (kullanıcı içeriği)

## AAB için güncelleme kanalı

Mağaza paketi `production` kanalını dinler; bugüne kadarki OTA'lar `preview` kanalına gitti. Mağazadan indirenlere güncelleme için `eas update --branch production` gerekir.
