# Firestore dizinleri — hangi giriş hangi sorgu için

`firestore.indexes.json` JSON olduğu için yorum alamıyor; açıklama burada.

## Neden gerekti

Dosya **hiç yoktu**. Firestore, bir alanda eşitlik filtresi + BAŞKA bir alanda
`orderBy` birleşimini otomatik dizinle karşılayamaz. O sorgular çalışma anında
`The query requires an index` hatası verir ve ekran boş gelir.

Uygulama telefonda hiç çalıştırılmadığı için fark edilmemişti; kaynak
taramasıyla bulundu (5 Ağustos 2026).

## Bileşik dizinler

| Koleksiyon | Alanlar | Kaynak sorgu |
|---|---|---|
| `matches` | `scoutId` ASC, `matchedAt` DESC | `ScoutFeedScreen.js:487`, `ScoutListScreen.js:50` — scout'un eşleşmeleri |
| `matches` | `athleteId` ASC, `status` ASC, `createdAt` DESC | `SporcuDashboardScreen.js:71` — sporcunun bekleyen teklifleri |
| `pendingAthletes` | `il` ASC, `createdAt` DESC | `IlTemsilcisiPanelScreen.js:86` |
| `duyurular` | `il` ASC, `createdAt` DESC | `IlTemsilcisiPanelScreen.js:99` |
| `haberler` | `kulup` ASC, `createdAt` DESC | `KulupPanelScreen.js:113` |
| `sporcular` | `sporDali` ASC, `visibility` ASC | `SportDetailScreen.js:31` — iki eşitlik filtresi |

## Koleksiyon grubu kapsamı (`fieldOverrides`)

`collectionGroup()` sorguları, otomatik dizinlerin **kapsamadığı** bir kapsam
ister (`COLLECTION_GROUP`). Elle açılması gerekir.

| Koleksiyon grubu | Alan | Kaynak sorgu |
|---|---|---|
| `videolar` | `visibility` | `KesfetScreen.js:75` — herkese açık video akışı |
| `videolar` | `reviewStatus` | `AdminPanelScreen.js:60` — video onay kuyruğu |
| `sosyalGonderiler` | `reviewStatus` | `AdminPanelScreen.js:60` — sosyal gönderi kuyruğu |

**Dikkat:** `fieldOverrides` bir alanın otomatik dizinlerinin YERİNE geçer.
Bu yüzden her girişte `COLLECTION` kapsamlı ASC/DESC de yazıldı — yalnızca
`COLLECTION_GROUP` yazılsaydı o alandaki normal koleksiyon sorguları bozulurdu.

## Kural

Yeni bir `where()` + `orderBy()` birleşimi yazarsan buraya da giriş ekle.
Sorguyu silersen dizini de sil — kullanılmayan dizin yazma maliyetini artırır.

## Dizinlerden kaçınan yerler

`KesfetScreen.js:73` ve `AdminPanelScreen.js:66` bilerek `orderBy` KULLANMIYOR;
sıralamayı cihazda yapıyorlar. Bu, bileşik dizin ihtiyacını ortadan kaldıran
bilinçli bir tercih — bozmayın.

## Yayınlama

```
firebase deploy --only firestore:indexes --project ysports-31e37
```

Dizin oluşumu anında bitmez; Firebase konsolunda "Building" durumundan
"Enabled"a geçmesini bekleyin.
