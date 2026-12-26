# Keşif ve otomasyon ajanları (26 Aralık 2026)

Ana ilke: **ajan öneri yazar, karar yöneticinin.** Para hareketi, sözleşme, hukuk ve pay oranı hiçbir ajanda yok.

## Keşif ajanı (kulüp)
- Ekran: Kulüp paneli → **Sporcu ara**. Ölçütler: branş, il, yaş aralığı, mevki, ölçüm eşikleri (10/20/30 m sprint, CMJ), "yalnız onaylı ölçümler".
- Görünürlük `sponsorGorunum.js` ile aynı: açık profil; 18 yaş altı yalnız veli onaylı; yaşı bilinmeyen çocuk sayılır.
- Kart izin listesiyle kurulur: ad, branş, il, yaş, mevki, yaş grubu, doğrulanmış sosyal, ölçüm özeti. Sağlık, kilo, boy, doğum tarihi, iletişim, kulüp **hiç** gitmez (test eder).
- Ölçüm özeti `kesifOzet`: sunucu (`kesifOzetGuncelle`) performans kayıtlarından yazar. Sporcu da kurum da yazamaz (kural testi). Kulüp/temsilci onaylı ölçüm önce gelir ve "onaylı" diye işaretlenir.
- Haftalık liste: `kesifHaftalik`, pazartesi 07:00. Kriter kaydeden onaylı her kulübe `kulupler/{uid}/kesif/haftalik`; bu hafta yeni uyanlar önce.
- Transfer aracılığı yok; ekranda yazar.
- Kod: `src/services/kesifKurallari.js` (+ test), `SporcuAraScreen.js`, `functions/index.js`.

## Otomasyon ajanları (yönetici)
Her gün 06:00 `ajanlarGunluk` çalışır, `ajanOnerileri/{anahtar}` olarak "bekliyor" yazar (aynı öneri tekrar yazılmaz, karar ezilmez). Yönetici paneli → **Ajan önerileri**: onayla / reddet, not yaz.

| Ajan | Ne bakar | Ne önerir | Onaylanınca |
|---|---|---|---|
| Kayıt | 3 günden uzun bekleyen veli onayı, branşı/ili boş profil | Veliye/sporcuya hatırlatma metni | Hiçbir şey gönderilmez; metni sen gönderirsin |
| Temsilci | İldeki onay bekleyen ve 30 gündür ölçümsüz sporcular | Temsilciye görev listesi | Görev `ilTemsilcileri/{uid}/gorevler`e yazılır |
| Destek | `destekSorulari` | SSS'den taslak cevap; para/hukuk/şikâyet ya da emin değilse "yöneticiye sor" | Cevap (senin notun, yoksa taslak) soruya yazılır |
| Sponsor | Sponsorun branş/il tercihi, istemediği branşlar | 5 sporcuyla teklif TASLAĞI (sponsor görünüm kuralıyla) | Gönderilmez; tutar ve koşul senin kararın |
| Muhasebe | Geçen ayın `odemeler` kayıtları (ayın 1'i) | İki seçenekle pay raporu: sözleşme 80/12/5/3 ve kod 75/10/5/5/5, farklar | Yalnız "okudum"; para hareketi yok |

Kurallar (`firestore.rules`): öneriyi yalnız sunucu yazar; yönetici yalnız `durum`, `yoneticiNotu`, `kararTarihi` değiştirir, bir kez. Destek sorusunu kişi yalnız kendi adına yazar, cevabı yalnız sunucu yazar. Kural testi 250/250.

## Eksikler / sıradakiler
- Sporcunun **mevki** seçeceği alan profil ekranında yok (kural ve arama hazır).
- Uygulamada destek sorusu yazma ekranı yok (şimdi e-posta); `destekSorulari`ne yazan küçük bir form gerekli.
- Sponsor tercihleri (`users/{uid}.sponsorTercih`: branslar, iller, istenmeyenBranslar) için ekran yok.
- `odemeler` koleksiyonu henüz yok; ödeme sağlayıcısı bağlanınca rapor dolar.
- Cloud Functions yayını Blaze planı ister: `firebase deploy --only functions,firestore:rules` (kullanıcı onayıyla).
