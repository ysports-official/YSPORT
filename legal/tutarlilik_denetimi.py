"""
Sozlesmeler arasi tutarlilik denetimi.  Calistir:  python legal/tutarlilik_denetimi.py

NEDEN VAR: bes ayri metin var ve hepsi ayni ticari gercegi anlatiyor. Biri
guncellenip digeri unutuldugunda ortaya CELISKI cikiyor ve celiskili hukum,
duzenleyen (platform) aleyhine yorumlanir (TBK m.23).

Gercek ornek (Agu 2026): federasyona kulup metni eslenmisti; metin federasyona
%5 pay vaat ediyordu, oysa sporcu sozlesmesi "federasyon payi kaldirilmistir"
diyordu. Gozle fark edilmedi.

Bu betik uslup denetlemez, YALNIZCA olgusal celiskileri arar.
"""

import pathlib
import re
import sys

HERE = pathlib.Path(__file__).parent
METINLER = {p.name: p.read_text(encoding="utf-8") for p in sorted(HERE.glob("[0-9][0-9]_*.md"))}

hatalar = []
uyarilar = []


def hukum_satirlari(metin):
    """Yalnizca HUKUM satirlari.

    '>' ile baslayan bloklar gerekcedir: kaldirilmis bir v1 hukmunu anlatmak
    icin adini anmak zorundalar. Bunlari hukum sanmak yanlis alarm uretiyordu
    (sporcu sozlesmesindeki 'v1'deki Escrow Hesabi ... kaldirilmistir' notu).
    Bu metinlerde isleyen hicbir hukum blok alintisi icinde yazilmaz.
    """
    return [r for r in metin.splitlines() if not r.lstrip().startswith(">")]


def hata(m):
    hatalar.append(m)


def uyari(m):
    uyarilar.append(m)


# ── 1. Gelir dagilimi her metinde AYNI olmali ────────────────────────
# Pay tablosu gecen her metinde dort oran da ayni olmali.
BEKLENEN = {"sporcu": "%80", "platform": "%12", "kulup": "%5", "temsilci": "%3"}
for ad, m in METINLER.items():
    if "%80" not in m and "%12" not in m:
        continue  # pay tablosu icermeyen metin (orn. KVKK, federasyon protokolu)
    for taraf, oran in BEKLENEN.items():
        if oran not in m:
            hata(f"{ad}: pay tablosu var ama {taraf} orani {oran} gecmiyor")

# ── 2. Federasyon payi HICBIR metinde yeniden dogmamali ──────────────
for ad, m in METINLER.items():
    for satir in m.splitlines():
        d = satir.lower()
        if "federasyon" in d and re.search(r"%\s?\d", d) and "kaldiril" not in d and "kaldırıl" not in d:
            hata(f"{ad}: federasyona pay veriyor gibi gorunen satir -> {satir.strip()[:90]}")

# ── 3. Sporcudan ucret alinmaz ilkesi ────────────────────────────────
# Taraf sozlesmelerinin hepsinde bu taahhut bulunmali.
TARAF_SOZLESMELERI = [a for a in METINLER if not a.startswith("06_")]
for ad in TARAF_SOZLESMELERI:
    m = METINLER[ad].lower()
    if "sporcudan" not in m or "ücret" not in m:
        uyari(f"{ad}: 'sporcudan ucret talep edilmez' ilkesi gecmiyor")

# ── 4. Sorumluluk sinirlamasi ────────────────────────────────────────
# Sinirlama koymak zorunlu degil; ama koyulduysa TBK m.115 istisnalari
# YAZILMALI, yoksa hukmun tamami gecersiz sayilabilir.
for ad, m in METINLER.items():
    d = m.lower()
    sinirli = "sorumluluk" in d and ("sınırlı" in d or "sinirli" in d)
    if not sinirli:
        continue
    istisna_var = ("ağır ihmal" in d or "agir ihmal" in d) and ("kast" in d)
    if not istisna_var:
        hata(f"{ad}: sorumluluk sinirlamasi var ama kast/agir ihmal istisnasi yok (TBK m.115)")

# ── 5. Vaat edilen delil kaydi ile KODUN yaptigi ────────────────────
# Metin "IP saklanir" diyorsa bu bir TAAHHUTTUR; kodda karsiligi yoksa
# "sozlesmede yazip yapmamak" uyusmazlikta aleyhe karinedir.
# Bu yuzden metni degil, ConsentService.js'i okuyup karsilastiriyoruz.
KOD = pathlib.Path(__file__).parent.parent / "ysports-mobile" / "src" / "services" / "ConsentService.js"
if not KOD.exists():
    uyari(f"ConsentService.js bulunamadi ({KOD}) — delil denetimi yapilamadi")
else:
    kod = KOD.read_text(encoding="utf-8")
    ip_kaydediliyor = "onayIp" in kod or "ipAdresi" in kod
    cihaz_kaydediliyor = "onayCihazi" in kod
    sunucu_saati = "serverTimestamp" in kod

    for ad, m in METINLER.items():
        for satir in hukum_satirlari(m):
            d = satir.lower()
            # Yalnizca DELIL maddesindeki vaatler; KVKK'nin "islenen veriler"
            # tablosunda IP gecmesi normaldir, orada vaat degil bildirimdir.
            if "kayıtta saklananlar" not in d and "kayıt:" not in d:
                continue
            if " ip" in d and not ip_kaydediliyor:
                hata(f"{ad}: delil maddesi IP saklandigini soyluyor ama kod IP KAYDETMIYOR")
            # Metinler "cihaz" demiyor, "isletim sistemi ve surumu" diyor.
            # Yanlis kelimeyi aradigi icin kodda kayit silindiginde denetim
            # susuyordu; iki ifade de kabul ediliyor.
            if ("işletim sistemi" in d or "cihaz" in d) and not cihaz_kaydediliyor:
                hata(f"{ad}: delil maddesi cihaz/isletim sistemi bilgisi vaat ediyor "
                     "ama ConsentService kaydetmiyor")
            if "tek kullanımlık" in d or "otp" in d:
                hata(f"{ad}: delil maddesi OTP vaat ediyor — kodda OTP yok (e-posta/parola)")

    if not sunucu_saati:
        hata("ConsentService.js sunucu saati (serverTimestamp) kullanmiyor — "
             "cihaz saati delil olamaz, kullanici geri alabilir")

# ── 6. Otomatik yenileme hicbir metinde olmamali ─────────────────────
# SATIR bazinda: belge genelinde arayinca, metnin baska bir yerindeki
# "yoktur" kelimesi denetimi susturuyordu.
for ad, m in METINLER.items():
    for satir in hukum_satirlari(m):
        d = satir.lower()
        if "otomatik" in d and "yenile" in d and "yoktur" not in d and "değildir" not in d:
            hata(f"{ad}: otomatik yenileme hukmu var gibi gorunuyor -> {satir.strip()[:80]}")

# ── 7. Escrow / platform hesabinda para tutma kalintisi ──────────────
# SATIR bazinda: 05'te baska bir maddede gecen "kaldirir" kelimesi, belge
# genelinde arandigi icin escrow denetimini tamamen susturuyordu.
for ad, m in METINLER.items():
    for satir in hukum_satirlari(m):
        d = satir.lower()
        if "escrow" in d and "kaldırıl" not in d and "kaldiril" not in d:
            hata(f"{ad}: escrow hukmu kalmis (6493 s. Kanun riski) -> {satir.strip()[:80]}")

# ── 8. Yetenek tahmini yasagi ────────────────────────────────────────
for ad, m in METINLER.items():
    d = m.lower()
    if re.search(r"(yetenek|başarı|basari)\s+(tahmini|öngörüsü|ongorusu)\s+yapı", d) and "yapılmaz" not in d:
        hata(f"{ad}: yetenek/basari tahmini vaat ediliyor — platform ilkesine aykiri")

# ── Sonuc ────────────────────────────────────────────────────────────
print(f"Denetlenen metin: {len(METINLER)} ({', '.join(METINLER)})\n")
for u in uyarilar:
    print(f"  uyari  {u}")
for h in hatalar:
    print(f"  HATA   {h}")
print()
if hatalar:
    print(f"{len(hatalar)} CELISKI VAR.")
    sys.exit(1)
print(f"Celiski yok{f', {len(uyarilar)} uyari' if uyarilar else ''}.")
