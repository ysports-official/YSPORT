# Sorun çıkınca kim çözer

`ysports-mobile/scripts/nobetci.py` bakar, bulduğunu çözeniyle birlikte defter klasöründeki `SORUNLAR.md` dosyasına yazar. Kod değiştirmez, yayınlamaz, onay vermez.

| Sorun | Bulan | Çözen |
|---|---|---|
| Yavaş bağlantı, bir kez geçmeyen test | Nöbetçi | Nöbetçi ikinci kez dener |
| Bozuk sayfa, çökme, geçmeyen test, denetçi sınavı | Nöbetçi | Claude, onarım turu: nedeni bulur, düzeltir, testini ekler |
| Ajanın yanlış cevabı, değişen kanun metni, dolan kuyruk | Saatlik eğitim | Claude, eğitim turu |
| Düzeltmenin telefona gitmesi | | Yayın oturumu, bütün testler geçince |
| Hukuk, para, sözleşme, şifre, KVKK onayı | Denetçiler | Yönetici; gerekirse avukat ve mali müşavir |

Düzelen sorun sonraki bakışta kendiliğinden kapanır; bakılamayan yerin sorunu açık kalır.
Telefonda yalnız o an açık olan hesabın sayfalarına bakılır; başka uygulama açıksa telefona dokunulmaz.

## Ajan bilmediğini nasıl öğrenir

1. **Kişi seçer:** Ajan emin değilse seçenek sunar. Kişinin seçtiği konu o telefonda hatırlanır, aynı soruda bir daha sorulmaz.
2. **Yönetici öğretir:** Kişi "Yöneticiye sor"a dokunur. Yönetici cevabı gönderince öğretme formu dolu açılır; onaylayınca bütün telefonlar cevabı güncelleme beklemeden alır.
3. **Eğitim turu:** Saatlik sınavın bulduğu eksikler her gün koda işlenir.

Güvenlik, sağlık ve para süzgeci her zaman önce gelir. Kod: `src/services/anindaOgrenme.js`.
