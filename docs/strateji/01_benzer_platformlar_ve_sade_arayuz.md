# Y SPORTS — Benzer Platformlar ve Sade Arayüz Raporu

Tarih: 2026-11-07
Kaynak: web araştırması + telefonda (Galaxy S25 Ultra) mevcut uygulamanın incelenmesi.
Arayüz kıyası (WHOOP, Oura, Strava, Sorare) zaten `docs/tasarim/01_kiyaslama.md`'de var; burada tekrar edilmedi.

---

## 1. Dünyada benzer işi yapanlar

| Platform | Ne yapıyor | Para nereden | Y SPORTS'a dersi |
|---|---|---|---|
| **aiScout** (İngiltere; Chelsea, Burnley, MLS kulüpleri kullanıyor) | Oyuncu telefonla **standart drilleri** çekiyor (sıçrama, 10 m sprint, şınav, top tekniği). AI puan veriyor, puan **kulübün kendi akademi oyuncularıyla** kıyaslanıyor. İyi çıkan oyuncu gerçek seçmeye çağrılıyor. | Sporcu için **ücretsiz**; **kulüpler** seçme (trial) açmak için lisans ödüyor. | En yakın model bu. Videoyu serbest değil **"görev/drill"** olarak almalıyız. Parayı sporcudan değil kurumdan almalıyız. |
| **Transfermarkt** | Futbolcu **piyasa değeri** (€). Algoritma değil: topluluk tartışıyor, editör ekip karar veriyor. Akademik çalışmalar bu değerin gerçek transfer bedeliyle iyi örtüştüğünü ama şeffaf olmadığını söylüyor. | Reklam. | "Piyasa değeri" tek bir formülle değil, **ölçüm + uzman (il temsilcisi/koç) görüşü** ile oluşmalı. Değer **tahmini** olduğu açıkça yazılmalı. |
| **Opendorse** (ABD, 80.000+ sporcu) | Markalar sponsorluk ilanı açıyor, sporcular başvuruyor, marka seçiyor. Sözleşme, ödeme ve uyum kaydı platformda. Okullara özel "marketplace" açıyorlar. | Kurumlar (okul/üniversite) + işlem başına. | Sponsor akışı **ilan → başvuru → teklif → sözleşme → ödeme** olarak tek hatta kurulmalı. Her ile/kulübe ayrı vitrin açılabilir. |
| **FieldLevel** (ABD üniversite seçmesi) | Sporcunun tam profilini ve iletişim bilgisini **kendi koçu onaylayınca** üniversite koçu görebiliyor. Koç hep sürecin içinde. | Kurum abonelikleri. | Bizim **il temsilcisi = koç** fikrinin birebir karşılığı. Sponsor/scout sporcuya **temsilci üzerinden** ulaşmalı. Bu, çocuk güvenliğini de çözer. |
| **Hudl** (dünya genelinde) | Takımlar maç videosu yüklüyor, koç analiz ediyor, oyuncu highlight çıkarıyor. | Kulüp/okul aboneliği. | Video, koçun iş aracı olmalı, sadece vitrin değil. |

Kaynaklar:
- [aiScout — oyuncular için](https://www.ai.io/aiscout/aiscout-for-players), [aiScout — kulüpler için](https://www.ai.io/aiscout/aiscout-for-clubs), [The Hustle](https://thehustle.co/news/will-ai-find-soccers-next-mvp)
- [Football Benchmark — değer kıyası](https://footballbenchmark.com/w/market-value-face-off-top-20-players-across-football-benchmark-transfermarkt-and-cies), [Coates & Parshakov](https://hcapps.holycross.edu/hcs/RePEc/fek/Session08.2-Coates.pdf)
- [Opendorse ile anlaşma](https://biz.opendorse.com/?p=234661), [Kansas Athletics](https://kuathletics.com/kansas-athletics-launches-opendorse-nil-marketplace/)
- [FieldLevel nasıl çalışır](https://support.fieldlevel.com/en/articles/811842-what-is-fieldlevel-and-how-does-it-work), [FieldLevel mesajlaşma](https://intercom.help/fieldlevel/en/articles/811873-how-can-i-message-contact-recruits-directly)

> Not: aiScout ve Opendorse'un başarı iddiaları çoğunlukla kendi sayfalarından. Bağımsız doğrulama sınırlı.

---

## 2. Bize katkısı: Y SPORTS'un iş akışı nasıl olmalı

```
Sporcu kayıt ──► İl temsilcisi (koç) onaylar ──► Sporcu "görev videoları" çeker
      │                                                │
      │                                   AI ölçer (tekrar, tempo, sıçrama)
      │                                                │
      └──────────── SGD puanı + Temsilci değerlendirmesi ──► PİYASA DEĞERİ (₺ bandı)
                                                       │
                     Sponsor ilan açar ──► Temsilci sporcuyu önerir ──► Sözleşme ──► Ödeme
```

1. **Görev bazlı video (aiScout dersi):** Her dal için 4–6 sabit görev olmalı. Sporcu "Görevi çek" butonuna basar, ekranda çekim talimatı çıkar, AI ölçer. Serbest video sadece Keşfet vitrini içindir.
2. **Piyasa değeri = 3 parça (Transfermarkt dersi):**
   - **%50 Ölçüm:** SGD yüzdeliği ve gelişim hızı (Δ). Hesabı sunucu yapar, sporcu yazamaz.
   - **%30 Uzman:** İl temsilcisi ve kulüp değerlendirmesi (1–5 puan, gerekçeli).
   - **%20 İlgi:** Keşfet izlenmeleri, scout beğenisi, sponsor teklifleri.

   Sonuç tek bir sayı değil, **band** olarak gösterilir (ör. "₺20–35 bin/yıl sponsorluk potansiyeli") ve "tahmini" ibaresi yazılır.
3. **Temsilci kapısı (FieldLevel dersi):** Sponsor/scout sporcunun iletişim bilgisini göremez. Teklif önce temsilciye gider; 18 yaş altında temsilci ve veli onayı gerekir.
4. **Para kurumdan (aiScout + Opendorse dersi):** Sporcu ücretsiz kalır. Gelir kaynakları şunlar:
   - sponsor paketleri,
   - kulüp ve federasyon aboneliği,
   - anlaşma başına komisyon (temsilci payı buradan ödenir).
5. **Keşfet kuralı:** Sadece onaylı sporcu hesabı video yükleyebilir. İzleyici hesabında yükleme butonu **hiç görünmez** ve kural dosyası da reddeder.

---

## 3. Arayüzü nasıl sade yaparız

### Telefonda görülen sorunlar (bugünkü durum)
- **6 alt sekme var:** Ana Sayfa, Piyasa, Keşfet, Yetenek Avı, Spor Dalları, Canlı. Bu çok fazla. Oura bile 5 sekmeden 3'e indi.
- Ana sayfada aynı anda **4 sayı** var (SGD, Video, Sözleşme, Skor) ve hepsi 0. Yeni kullanıcı ne yapacağını bilmiyor.
- "Canlı" sekmesi boş ("aktif maç yok"). Boş sekme güven kaybettirir.
- Yetenek Avı'nda isimsiz "?" kartı çıkıyor; Piyasa başlığı kesik; filtre yazıları okunmuyor.

### Kurallar
1. **Role göre 3 sekme:** Herkes aynı uygulamayı görmesin.

   | Rol | Sekmeler |
   |---|---|
   | Sporcu | **Ben** (puan + sıradaki görev) · **Keşfet** · **Teklifler** |
   | İzleyici | **Keşfet** · **Dallar** · **Hesap** |
   | Temsilci/Koç | **Sporcularım** · **Onaylar** · **Teklifler** |
   | Sponsor | **Sporcu Bul** · **İlanlarım** · **Sözleşmeler** |

2. **Ekran başına tek büyük iş ("one big thing"):** Sporcunun ana ekranında tek bir büyük SGD halkası ve altında tek bir buton olur: **"Sıradaki görev: Dikey sıçrama — Çek"**. Diğer her şey ikinci katmana gider.
3. **Boş ekran hep bir adım söyler:** "0" yerine "İlk görevini çek, puanın 4 görevde oluşur (1/4)" yazar.
4. **Boş özellik gizlenir:** Canlı, Market gibi verisi olmayan bölümler veri gelene kadar menüde görünmez.
5. **Büyük dokunma alanı, az yazı:** Her kartta en fazla bir başlık ve bir alt satır olur; ikonlar emoji değil, tek tip ikon seti.
6. **İlk açılış 3 adım:** Rol seç → Dal ve il seç → İlk görevi çek. Sözleşmeler tek ekranda toplanır.

---

## 4. Öncelik sırası

| # | İş | Neden önce |
|---|---|---|
| 1 | Rol atamasını admine bağla; `sgdScore`'u sunucu yazsın | Güvenlik açığı + sahte piyasa değeri riski |
| 2 | Sadece sporcu video yüklesin (kural + arayüz) | Senin temel kuralın |
| 3 | Role göre 3 sekmeli sade arayüz | Kullanıcı ilk günden kaybolmasın |
| 4 | Dal başına görev videoları + otomatik AI ölçümü | Piyasa değerinin veri kaynağı |
| 5 | Temsilci paneli (il × dal ataması, sporcularım, onay) | Koç modelinin omurgası |
| 6 | Piyasa değeri bandı (ölçüm + uzman + ilgi) | Ürünün ana vaadi |
| 7 | Sponsor ilan → teklif → sözleşme → ödeme akışı | Gelir |
| 8 | Pilot: 1 il × 2 dal, gerçek sporcularla | Boş platformla satış yapılamaz |
