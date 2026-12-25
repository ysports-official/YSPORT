# 06 — AI'yi Kim Çalıştıracak, Veri Nerede Duracak, Maliyet Ne Olacak

**Tarih:** 3 Eylül 2026
**Fiyat kaynağı:** https://firebase.google.com/pricing — 3 Eylül 2026'da okundu.
**Not:** Aşağıdaki para tutarları FİYATLARDAN hesaplanmıştır; kullanım varsayımları
açıkça yazılıdır. Varsayım değişirse sonuç değişir, formül aynı kalır.

---

## 1. AI'yi kim çalıştıracak

**Cihaz. Sunucu yok, üçüncü taraf AI servisi yok.**

| | |
|---|---|
| Model | MediaPipe Pose / BlazePose — **Apache-2.0** |
| Alternatif | MoveNet (TensorFlow) — **Apache-2.0** |
| Nerede çalışır | Kullanıcının telefonunda, WebView içinde |
| Çıkarım maliyeti | **0 ₺.** Kullanıcının pili ve işlemcisi harcanır, bizim faturamız yok |

**Kullanılamayacak olan:** Ultralytics YOLO (v5/v8/v11) **AGPL-3.0**'dır. Ticari kapalı
kaynak üründe kullanılırsa tüm kaynak kodu açmak zorunda kalırız; kaçınmak için ücretli
Enterprise lisansı gerekir. `aiProfilleri.test.mjs` bunun kazayla eklenmesini engelliyor.

**Neden bulut AI değil:** bulut modeli çağırmak için API anahtarı gerekir; sunucumuz
olmadığı için anahtar istemciye gömülür ve sızar. Ayrıca çocuk videosunu üçüncü taraf
sunucuya göndermek KVKK açısından ayrı bir açık rıza ve aktarım dayanağı ister.

---

## 2. Veri nerede duracak

| Veri | Yer | Not |
|---|---|---|
| Sporcu kaydı, ölçümler, SGD | Cloud Firestore, bölge **`eur3`** (Avrupa) | KVKK metninde doğrulanmış. **Firestore bölgesi sonradan DEĞİŞTİRİLEMEZ** |
| Videolar | Cloud Storage, `videos/{uid}/` | En fazla 200 MB/video, yalnızca `video/*` |
| Profil fotoğrafı | Cloud Storage, `profil/{uid}/` | En fazla 5 MB, yalnızca jpeg/png/webp |
| Onay ve rıza kayıtları | Firestore `users/{uid}` | Sunucu saatiyle, 5 yıl saklanır |
| Pose çıktısı (iskelet) | **Hiçbir yerde** | Yalnızca türetilen sayısal ölçüm yazılır; ham iskelet saklanmıyor |

**18 yaş altı koruması:** `visibility` alanı `restricted` olur; hem Firestore hem Storage
kuralları bu tek alanı okur. Video ve fotoğraf yalnızca sporcunun kendisi, kurum hesapları
veya profili açık olanlar tarafından görülebilir.

---

## 3. Maliyet

### Doğrulanmış fiyatlar (3 Eyl 2026)

| Kalem | Ücretsiz sınır | Sonrası |
|---|---|---|
| Firestore depolama | 1 GiB | Google Cloud fiyatı |
| Firestore okuma | 50.000/gün | ~$0,06 / 100.000 |
| Storage depolama | 5 GB (eski bucket) / 1 GiB (yeni) | **$0,026 / GB / ay** |
| Storage indirme | 1 GB/gün (eski) / 100 GB/ay (yeni) | **$0,12 / GB** |
| Cloud Functions | 2M çağrı, 400K GB-sn, 200K CPU-sn | $0,40 / milyon çağrı |
| Giden ağ (Functions) | 5 GB/ay | $0,12 / GB |

### Varsayımlar

- **1.000 aktif sporcu**
- Sporcu başına **ayda 4 video** (Sporcu Sözleşmesi m.4.1'deki hedef)
- Video ortalama **50 MB** (60 sn, sıkıştırılmış 1080p)
- Her videoyu ortalama **20 kez** izleyen olur (sporcu + kulüp + temsilci + keşif)
- Sporcu başına günde **100 Firestore okuması**

### Aylık fatura

| Kalem | Hesap | Ay 1 | Ay 12 (birikimli) |
|---|---|---|---|
| Video depolama | 1.000 × 4 × 50 MB = 200 GB/ay birikir | **$5** | 2,4 TB → **$62** |
| **Video indirme** | 200 GB × 20 izlenme = **4 TB/ay** | **$480** | **$480** |
| Fotoğraf | 1.000 × 1 MB | ~$0 | ~$0 |
| Firestore okuma | 3M/ay, 1,5M'i ücretsiz sınır dışı | ~$1 | ~$1 |
| Cloud Functions | Ücretsiz sınırın altında | $0 | $0 |
| **AI çıkarımı** | Cihaz üstünde | **$0** | **$0** |
| **TOPLAM** | | **~$486/ay** | **~$543/ay** |

### Tek cümlelik sonuç

> **AI bedava, video bandı pahalı.** Faturanın %90'ından fazlası tek kalemden geliyor:
> videoların indirilmesi. Yapay zekâ maliyeti tam olarak sıfır.

### Bandı düşürmenin üç yolu (etkiye göre)

1. **Küçük önizleme + istek üzerine tam video.** Keşif akışında 3 sn'lik, 480p, ~2 MB
   önizleme göster; tam videoyu yalnızca kart açıldığında indir. Tahmini tasarruf: **%80–90.**
2. **Yükleme sırasında yeniden kodlama.** 1080p yerine 720p/2 Mbps: dosya ~%50 küçülür,
   ölçüm doğruluğu etkilenmez (pose 720p'de de çalışır). Hem depolama hem bant yarıya iner.
3. **Saklama süresi.** Sözleşme "sözleşme bitiminde talep üzerine 90 gün içinde silinir"
   diyor. Kullanılmayan eski videolar için otomatik arşiv/silme kuralı, depolamanın
   birikimli büyümesini durdurur.

Üçü birlikte uygulanırsa 1.000 sporculuk fatura **~$486 → ~$60/ay** aralığına iner.

### Ölçek eşikleri

| Sporcu | Aylık (önlem alınmadan) | Aylık (üç önlem uygulanmış) |
|---|---|---|
| 100 | ~$49 | ~$6 |
| 1.000 | ~$486 | ~$60 |
| 10.000 | ~$4.860 | ~$600 |

**Kritik eşik:** ücretsiz Spark planında Storage indirme sınırı yeni bucket'larda
**100 GB/ay**. Yukarıdaki varsayımlarla bu sınır **~25 sporcuda** aşılır. Yani Blaze
planına geçiş, ürün büyümeden önce zorunlu olacak — bu bir sürpriz olmasın.

---

## 4. Bunun ürün kararına etkisi

Video bandı maliyetin tamamıysa, "64 dala kamera analizi" fikri yalnızca teknik olarak
değil **finansal olarak da** yanlıştır: kamera olmayan 60 dal, bant maliyeti üretmeden
EUROFIT bataryası ve resmî sonuçla ölçülüyor. Üç halka modeli maliyeti de üçe bölüyor.

| Halka | Dal | Video maliyeti |
|---|---|---|
| 1 — derin | 4 | Var |
| 2 — resmî veri | 28 | Yok |
| 3 — kayıt defteri | 32 | Yok |
