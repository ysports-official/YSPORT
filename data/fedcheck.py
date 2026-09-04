"""
Federasyon adresi doğrulayıcı.  Çalıştır:  python data/fedcheck.py

NEDEN VAR
federations.py'nin kuralı: "uydurma YOK, adres yalnızca siteye gerçekten
bağlanıp federasyon adı görüldüyse yazılır." Bu betik o kuralı UYGULANABİLİR
kılar. Docstring'de adı geçiyordu ama dosya depoda yoktu — 4 Eyl 2026'da
yeniden yazıldı.

Geçmişte neden gerekti: eski ekranda 49 dal uydurma bir federasyona düşüyordu
ve tbf.org.tr üç ayrı dala (Basketbol/Bisiklet/Badminton) birden atanmıştı.
Kısaltmalar Türkiye'de çakışıyor:
    taf.org.tr = ATLETIZM      taf.gov.tr = ATICILIK
    tkf.gov.tr = KÜREK         tkf.org.tr = KAYAK
    tgf.org.tr = GOLF          tgf.tr     = GÜREŞ
Yani "adres açılıyor" kanıt DEĞİLDİR; sayfanın KİME ait olduğu kanıttır.

ÇIKTI DURUMLARI
  TAMAM      sayfa metninde federasyonun ayırt edici kelimesi bulundu
  ENGELLI    site 403/JS duvarı döndü — adres yanlış demek değil, okunamadı
  ZAYIF      ad başlıkta değil ama gövdede geçiyor — insan bakmalı
  DNS_YOK    alan adı çözülmüyor -> adres YANLIŞ, düzeltilmeli
  UYUSMAZ    sayfa açıldı ama başka bir kuruma ait -> ACIL, yanlış yönlendirme
"""

import html
import re
import socket
import sys
import urllib.error
import urllib.request

sys.path.insert(0, str(__import__("pathlib").Path(__file__).parent))
from federations import DOGRULANMIS, KATALOG_DISI  # noqa: E402

BASLIK = re.compile(r"<title[^>]*>(.*?)</title>", re.I | re.S)
UA = "Mozilla/5.0 (compatible; ysports-fedcheck/1.0)"

# Adın ayırt edici kelimesi. "Türkiye" ve "Federasyonu" her isimde geçiyor,
# onlara bakmak hiçbir şey ayırt etmez.
# "spor" TEKIL hali genel: "... Spor Federasyonu" kalibi onlarca isimde var
# (Bedensel Engelliler Spor, Gorme Engelliler Spor, Ozel Sporcular Spor...).
# "sporlari" COGUL hali AYIRT EDICI ve listede DEGIL: "Hava Sporlari
# Federasyonu"nu "Turk Hava Kurumu"ndan ayiran tek kelime odur.
GENEL = {"turkiye", "federasyonu", "federasyon", "baskanligi", "ve", "spor"}

# Türkçe I sorunu: "SUALTI".lower() Python'da "sualti" (NOKTALI i) verir, ama
# federasyon adındaki kelime "Sualtı" (NOKTASIZ ı). İkisi eşleşmez ve araç
# doğru siteye "UYUSMAZ" der. Karşılaştırmadan önce iki tarafı da ASCII'ye
# indiriyoruz; kimlik kontrolü için bu yeterli, aksan bilgisi gerekmiyor.
_HARF = str.maketrans({
    "ı": "i", "İ": "i", "I": "i", "i": "i",
    "ş": "s", "Ş": "s", "ğ": "g", "Ğ": "g",
    "ü": "u", "Ü": "u", "ö": "o", "Ö": "o", "ç": "c", "Ç": "c", "â": "a", "î": "i", "û": "u",
})


def sadelestir(metin):
    return metin.translate(_HARF).lower()


def ayirt_edici(ad):
    return [k for k in re.split(r"[\s,]+", sadelestir(ad)) if k and k not in GENEL]


def getir(alan):
    istek = urllib.request.Request(f"https://{alan}", headers={"User-Agent": UA})
    with urllib.request.urlopen(istek, timeout=15) as y:
        ham = y.read(200_000)
    for kod in ("utf-8", "windows-1254", "iso-8859-9"):
        try:
            return ham.decode(kod)
        except UnicodeDecodeError:
            continue
    return ham.decode("utf-8", "replace")


def kontrol(ad, alan):
    try:
        socket.gethostbyname(alan)
    except OSError:
        return "DNS_YOK", "alan adı çözülmüyor"

    try:
        sayfa = getir(alan)
    except urllib.error.HTTPError as e:
        return "ENGELLI", f"HTTP {e.code}"
    except Exception as e:                                   # noqa: BLE001
        return "ENGELLI", type(e).__name__

    m = BASLIK.search(sayfa)
    # HTML varlıkları çözülmeli: tssf.gov.tr başlığı "T&Uuml;RK&#304;YE SUALTI..."
    # olarak geliyordu ve "sualtı" kelimesi eşleşmiyordu. Site doğruydu, araç
    # yanlış "UYUSMAZ" diyordu — yanlış alarm, gerçek hatadan daha zararlıdır.
    baslik = re.sub(r"\s+", " ", html.unescape(m.group(1))).strip() if m else ""
    # Kimlik iddiası BAŞLIKTADIR. Gövdeyi taramak fazla hoşgörülü:
    # thk.org.tr (Türk Hava Kurumu) gövdesinde hem "hava" hem "sporları"
    # geçtiği için "Türkiye Hava Sporları Federasyonu" sanılıyordu. Gövdeye
    # yalnızca başlık hiç yoksa (JS ile kurulan sayfalar) bakılıyor.
    govde = sadelestir(html.unescape(sayfa[:40_000]))
    bas_sade = sadelestir(baslik)
    kelimeler = ayirt_edici(ad)

    # TÜM ayırt edici kelimeler aranır, biri değil. thk.org.tr (Türk Hava
    # KURUMU) sayfasında "hava" geçtiği için "Hava Sporları Federasyonu"
    # sanılıyordu; tek kelime eşleşmesi aracın amacını boşa çıkarır.
    if kelimeler and all(k in bas_sade for k in kelimeler):
        return "TAMAM", baslik[:60]

    # Başlıkta yok ama GÖVDEDE tamamı var: site büyük olasılıkla doğru ama
    # kimliğini başlıkta ilan etmiyor (ttf.org.tr başlığı yalnızca "Anasayfa").
    # Buna "yanlış adres" demek haksız, "doğrulandı" demek fazla cömert.
    if kelimeler and all(k in govde for k in kelimeler):
        return "ZAYIF", f"{baslik[:40] or '(başlık yok)'} — ad yalnızca gövdede"

    if not baslik:
        return "ENGELLI", "başlık yok — içerik JS ile geliyor olabilir"
    eksik = [k for k in kelimeler if k not in bas_sade and k not in govde]
    return "UYUSMAZ", f"{baslik[:45]} (eksik: {', '.join(eksik)})"


def main():
    sayac = {}
    # Katalog dışı federasyonlar da denetleniyor: bugün bir dala bağlı
    # olmamaları, adreslerinin çürümesini görmezden gelmeyi gerektirmez.
    hepsi = [(a, ad, alan, "katalog") for a, (ad, alan) in DOGRULANMIS.items()]
    hepsi += [(a, ad, alan, kap) for a, (ad, alan, kap) in KATALOG_DISI.items()]
    print(f"{len(hepsi)} federasyon adresi kontrol ediliyor "
          f"({len(DOGRULANMIS)} katalogda + {len(KATALOG_DISI)} katalog dışı)...")
    print()
    for anahtar, ad, alan, kapsam in sorted(hepsi):
        durum, aciklama = kontrol(ad, alan)
        sayac[durum] = sayac.get(durum, 0) + 1
        print(f"  {durum:9} {anahtar:18} {alan:26} {kapsam:9} {aciklama}")

    print("\nÖZET:", ", ".join(f"{k}={v}" for k, v in sorted(sayac.items())))
    # DNS_YOK ve UYUSMAZ gerçek hatadır; ENGELLI yalnızca okunamadı demektir.
    hatali = sayac.get("DNS_YOK", 0) + sayac.get("UYUSMAZ", 0)
    if hatali:
        print(f"\n{hatali} ADRES HATALI — sporcu yanlış siteye yönlendirilir.")
        return 1
    print("\nYanlış adres yok.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
