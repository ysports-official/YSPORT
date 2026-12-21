# TASLAK — Genel İzleme (uyku, antrenman yükü, ağrı, nabız) Aydınlatma ve Açık Rıza Ek Metni

> **DURUM: TASLAK — AVUKAT ONAYINDAN GEÇMEDİ. Uygulamaya bağlanmadı.**
> Bu dosya bilerek `legal/` altında değil: oraya konan her metin `build_legal.py` ile
> sürüm alır ve tüm kullanıcılardan yeniden onay ister. Hukuk onayından sonra
> `legal/06_KVKK_Aydinlatma_ve_Acik_Riza.md` içine işlenecek.
> Hazırlayan: Claude (yapay zekâ), 21 Aralık 2026. Teknik tanım: `data/build_catalog.py` → `GENEL_IZLEME`.

---

## Hukuka sorulacaklar (önce bunlar)

1. **Mevcut metinle çelişki.** `06_KVKK…md` §2 "İşlenmeyen veriler: sağlık raporu, sakatlık
   geçmişi…" diyor. Ağrı bölgesi/şiddeti, dinlenik nabız ve uyku süresi **sağlık verisi**
   (KVKK m.6, özel nitelikli) sayılabilir. Bu özellik açılırsa §2 tablosu ve "işlenmeyen
   veriler" cümlesi değişmeli. Hangisi sağlık verisi sayılır — uyku ve antrenman süresi de mi?
2. **Hukuki sebep.** Taslak açık rızaya dayanıyor (m.6/2). 2024 değişikliğinden sonra
   başka bir şart uygulanabilir mi, yoksa açık rıza tek yol mu?
3. **VERBİS.** Aynı metin §1, özel nitelikli veri işlenince kaydın zorunlu hale
   gelebileceğini söylüyor. Özellik açılmadan önce kayıt gerekiyor mu?
4. **Kim görür?** Firestore kuralına göre ölçüm kayıtlarını yalnız sporcu ve platform
   personeli (`isStaff`) okuyabiliyor. Personel erişimi gerekli mi, yoksa sağlık
   kayıtları ayrı bir alt koleksiyonda yalnız sporcu (ve 18 yaş altında veli) için mi tutulmalı?
   Antrenörün görmesi ayrı bir rıza mı olmalı?
5. **Ölçülü olma (m.4).** Altı alanın hepsi gerekli mi? Örneğin dinlenik nabız çıkarılabilir.
6. **18 yaş altı.** Veli onayı yeterli mi, yoksa çocuğun kendi onayı da (12+) alınmalı mı?
7. **Saklama süresi.** Taslakta 12 ay yazıldı; uygun mu?
8. **Ayrı ekran.** Bu rıza, kayıt sırasında değil, genel izleme ilk açıldığında ayrı bir
   ekranda istenmeli mi?

---

## A. Aydınlatma ek metni (kullanıcıya gösterilecek)

**Ne kaydediyoruz?** İstersen günlük ya da haftalık olarak şunları kaydedebilirsin:
uyku süren, antrenman süren ve seansın zorluğu (0-10), ağrı ya da sakatlık bölgen ve
şiddeti (0-10), istersen dinlenik nabzın.

**Neden?** Yalnız kendi gidişatını görmen için. Bu kayıtlar:
- **puana girmez,** sıralamada kullanılmaz,
- **kimseyle karşılaştırılmaz,** hedef ya da "olması gereken" değer gösterilmez,
- yetenek ya da gelecek tahmini için kullanılmaz.

**Ne kaydetmiyoruz?** Kilo, vücut yağı, kalori ve beslenme bilgisi istemiyoruz.

**Kim görür?** Sen (18 yaşından küçüksen velin de). **Sponsorlar ve kulüpler göremez.**
Verin üçüncü kişilere aktarılmaz. *(Hukuk §4 cevabına göre güncellenecek.)*

**Hukuki sebep:** Sağlıkla ilgili kişisel veri olduğu için yalnız **açık rızanla**
işlenir (KVKK m.6). Rıza vermezsen bu bölüm kapalı kalır; uygulamanın geri kalanı
aynen çalışır.

**Ne kadar saklanır?** Kayıt tarihinden itibaren **12 ay** *(öneri)*; rızanı geri
alırsan ya da hesabını silersen 30 gün içinde silinir.

**Önemli:** Bu bölüm tıbbi bir hizmet değildir. Ağrın birkaç gün sürüyor ya da
artıyorsa antrenörüne ve bir sağlık uzmanına başvur.

**Haklarını** (KVKK m.11) uygulama içi ayarlardan ya da yalcinperik@gmail.com
üzerinden kullanabilirsin.

---

## B. Açık rıza beyanı (ayrı kutu; önceden işaretli OLMAZ)

**7. Genel izleme (uyku, antrenman yükü, ağrı, nabız)**
☐ Uyku sürem, antrenman sürem ve zorluğu, ağrı/sakatlık bölgem ve şiddeti ile isteğe
bağlı dinlenik nabzımın, yalnız kendi gidişatımı görmem amacıyla kaydedilmesine ve
saklanmasına **açık rıza veriyorum.**
*(Bu rıza verilmezse genel izleme bölümü kapalı kalır; başka hiçbir hizmet etkilenmez.)*

**18 yaşından küçükler için (veli):**
☐ Velisi olduğum çocuğun yukarıdaki verilerinin aynı amaçla kaydedilmesine **açık rıza
veriyorum.** Bu verilerin sponsorlara ve kulüplere gösterilmeyeceği bana bildirildi.

**Rızayı geri alma:** İstediğin zaman ayarlardan geri alabilirsin; kayıtların 30 gün
içinde silinir.

---

## C. Koda bağlanırken (hukuk onayından sonra)

- `legalTexts.js` → `RIZALAR` listesine anahtar: `saglik_izleme`, `sonucu: 'Verilmezse
  genel izleme bölümü kapalı kalır.'`
- Kayıt yeri: `sporcular/{uid}/izleme/{docId}`; kural: okuma yalnız `isSelf(uid)` (+ veli);
  sponsor ve kulüp için okuma yok. Rıza yoksa yazma reddedilir.
- Rıza geri alınınca ya da hesap silinince alt koleksiyon temizlenir (silme fonksiyonuna eklenmeli).
