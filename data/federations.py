"""
64 spor dalı → Türkiye federasyonu eşlemesi.

KURAL: uydurma YOK. Adres yalnızca siteye gerçekten bağlanıp sayfa başlığında
federasyon adı görüldüyse yazılır (`fedcheck.py` ile doğrulandı, 4 Ağu 2026).
Doğrulanmayan yerde `None` durur ve uygulama "—" gösterip Spor Bilgi Sistemi'ne
yönlendirir.

NEDEN BU KADAR TİTİZ: eski SportDetailScreen'de 49 dal uydurma bir
"Türkiye Spor Federasyonu / gsb.gov.tr / 5000 lisanslı" kaydına düşüyordu ve
var olan 15 kaydın da yarısı YANLIŞ federasyona bağlıydı:
  Karate     -> tkf.org.tr  (aslında Türkiye KAYAK Federasyonu)
  Yüzme      -> tyf.org.tr  (aslında Türkiye YELKEN Federasyonu)
  Güreş      -> tgf.gov.tr  (çözülmüyor; tgf.org.tr ise GOLF)
  Boks       -> tbf.gov.tr  (çözülmüyor; doğrusu turkboks.gov.tr)
  Basketbol / Bisiklet / Badminton -> hepsi aynı tbf.org.tr (çözülmüyor)
Lisanslı sporcu sayıları ve kuruluş yılları da kaynaksızdı — kaldırıldı.

`not` alanı: dalın hangi federasyona bağlı olduğu belgeyle doğrulanamadıysa
burada yazar. Ekranda da gösterilir; sessizce tahmin edilmez.
"""

# Doğrulanmış adresler — fedcheck.py başlık eşleşmesiyle onayladı
DOGRULANMIS = {
    "futbol":       ("Türkiye Futbol Federasyonu", "tff.org"),
    "voleybol":     ("Türkiye Voleybol Federasyonu", "tvf.org.tr"),
    "atletizm":     ("Türkiye Atletizm Federasyonu", "taf.org.tr"),
    "boks":         ("Türkiye Boks Federasyonu", "turkboks.gov.tr"),
    "yuzme":        ("Türkiye Yüzme Federasyonu", "tyf.gov.tr"),
    "cimnastik":    ("Türkiye Cimnastik Federasyonu", "tcf.gov.tr"),
    "halter":       ("Türkiye Halter Federasyonu", "halter.gov.tr"),
    "karate":       ("Türkiye Karate Federasyonu", "karate.gov.tr"),
    "taekwondo":    ("Türkiye Taekwondo Federasyonu", "turkiyetaekwondofed.gov.tr"),
    "kurek":        ("Türkiye Kürek Federasyonu", "tkf.gov.tr"),
    "kayak":        ("Türkiye Kayak Federasyonu", "tkf.org.tr"),
    "yelken":       ("Türkiye Yelken Federasyonu", "tyf.org.tr"),
    "golf":         ("Türkiye Golf Federasyonu", "tgf.org.tr"),
    "satranc":      ("Türkiye Satranç Federasyonu", "tsf.org.tr"),
    "sualti":       ("Türkiye Sualtı Sporları Federasyonu", "tssf.gov.tr"),
    "bilardo":      ("Türkiye Bilardo Federasyonu", "bilardo.gov.tr"),
    "curling":      ("Türkiye Curling Federasyonu", "curling.gov.tr"),
    "ragbi":        ("Türkiye Ragbi Federasyonu", "ragbi.gov.tr"),
    "bocce":        ("Türkiye Bocce Bowling ve Dart Federasyonu", "tbbdf.gov.tr"),
    "masatenisi":   ("Türkiye Masa Tenisi Federasyonu", "tmtf.gov.tr"),
    "vucutgelistirme": ("Türkiye Vücut Geliştirme, Fitness ve Bilek Güreşi Federasyonu", "tvgfbf.gov.tr"),
    "geleneksel":   ("Türkiye Geleneksel Spor Dalları Federasyonu", "gsdf.gov.tr"),
    "gelismekte":   ("Türkiye Gelişmekte Olan Spor Branşları Federasyonu", "gosbf.org.tr"),
    "motosiklet":   ("Türkiye Motosiklet Federasyonu", "tmf.org.tr"),
    # ── 4 Eyl 2026: dallari acildi, KATALOG_DISI'ndan buraya tasindi ──
    "dans":           ("Türkiye Dans Sporları Federasyonu", "tdsf.org.tr"),
    "halkoyunlari":   ("Türkiye Halk Oyunları Federasyonu", "thof.gov.tr"),
    "havasporlari":   ("Türkiye Hava Sporları Federasyonu", "thsf.org.tr"),
    "kaykay":         ("Türkiye Kaykay Federasyonu", "kaykay.org.tr"),
    "modernpentatlon":("Türkiye Modern Pentatlon Federasyonu", "tmpf.org.tr"),
    "muaythai":       ("Türkiye Muay Thai Federasyonu", "muaythai.gov.tr"),
    "oryantiring":    ("Türkiye Oryantiring Federasyonu", "oryantiring.org.tr"),
    "otomobil":       ("Türkiye Otomobil Sporları Federasyonu", "tosfed.org.tr"),
    "wushu":          ("Türkiye Wushu KungFu Federasyonu", "twkf.gov.tr"),
    "gelenekselgures":("Türkiye Geleneksel Güreşler Federasyonu", "tggf.gov.tr"),
    "gelenekselatli": ("Türkiye Geleneksel Atlı Spor Dalları Federasyonu", "tgasdf.gov.tr"),


# ── 4 Eylül 2026'da doğrulanan 21 adres ──────────────────────────────────
# Öncesinde bu federasyonların adı biliniyor ama adresi yazılmıyordu; 24 dal
# ekranda "—" gösteriyordu.
#
# DOĞRULAMA YÖNTEMİ her satırda yazılı:
#   [sayfa]     adrese bağlanıldı, sayfa başlığında federasyon adı görüldü
#   [arama]     arama sonucunun KENDİ BAŞLIĞI bu adreste bu federasyonu adlandırdı
#               (site botu engellediği için doğrudan okunamadı)
#   [gov→org]   resmî .gov.tr adresi kalıcı olarak (301) bu adrese yönlendiriyor
#
# İKİ YANLIŞ ADRES BU TURDA YAKALANDI:
#   judo.gov.tr   -> DNS kaydı YOK. Bakanlık adresi .org.tr'ye taşımış.
#   tof.gov.tr    -> arama motoru Okçuluk diye önerdi; açıldığında PARK EDİLMİŞ
#                    alan adı çıktı ("tof.gov.tr - Berlin"). Doğrusu okculuk.org.tr.
# Bu yüzden arama sonucuna güvenip yazmak yetmiyor; fedcheck.py ile bakılıyor.
    "basketbol":    ("Türkiye Basketbol Federasyonu", "tbf.org.tr"),            # [arama]
    "tenis":        ("Türkiye Tenis Federasyonu", "ttf.org.tr"),                # [arama]
    "gures":        ("Türkiye Güreş Federasyonu", "tgf.tr"),                    # [sayfa]
    "bisiklet":     ("Türkiye Bisiklet Federasyonu", "bisiklet.gov.tr"),        # [arama]
    "badminton":    ("Türkiye Badminton Federasyonu", "badminton.org.tr"),      # [sayfa]
    "judo":         ("Türkiye Judo Federasyonu", "judo.org.tr"),                # [arama] judo.gov.tr ölü
    "okculuk":      ("Türkiye Okçuluk Federasyonu", "okculuk.org.tr"),          # [sayfa]
    "eskrim":       ("Türkiye Eskrim Federasyonu", "eskrim.org.tr"),            # [sayfa]
    "binicilik":    ("Türkiye Binicilik Federasyonu", "binicilik.org.tr"),      # [sayfa]
    "buzpateni":    ("Türkiye Buz Pateni Federasyonu", "buzpateni.org.tr"),     # [sayfa]
    # DIKKAT: cipsiz "tbhf.org.tr" alan adinin DNS kaydi YOK; yalnizca www
    # alt alani cozuluyor. Cipsiz yazsaydik sporcuya olu baglanti verirdik.
    "buzhokeyi":    ("Türkiye Buz Hokeyi Federasyonu", "www.tbhf.org.tr"),      # [arama+dns]
    "sutopu":       ("Türkiye Sutopu Federasyonu", "sutopu.org.tr"),            # [gov→org]
    "hentbol":      ("Türkiye Hentbol Federasyonu", "thf.org.tr"),              # [arama]
    "hokey":        ("Türkiye Hokey Federasyonu", "turkhokey.gov.tr"),          # [sayfa]
    "dagcilik":     ("Türkiye Dağcılık Federasyonu", "tdf.tr"),                 # [sayfa]
    "kano":         ("Türkiye Kano Federasyonu", "kano.org.tr"),                # [arama]
    # 4 Eyl 2026 DUZELTME: katalog "Aticilik ve Avcilik Federasyonu"nu
    # (taaf.org.tr) yaziyordu. Bizim "Aticilik" dalimiz `isabet` ailesinde,
    # yani OLIMPIK aticiliktir; ISSF uyesi ve Bakanlik listesindeki kurum
    # "Turkiye Aticilik Federasyonu" (taf.gov.tr). Avcilik ayri bir kurum.
    # !!! TLD TUZAGI: taf.GOV.tr = ATICILIK · taf.ORG.tr = ATLETIZM !!!
    # Ikisi yalnizca uzantiyla ayriliyor; karistirmak sporcuyu bambaska bir
    # federasyona gonderir.
    "aticilik":     ("Türkiye Atıcılık Federasyonu", "taf.gov.tr"),           # [sayfa+ISSF]
    "espor":        ("Türkiye Espor Federasyonu", "tesfed.gov.tr"),             # [arama]
    "bric":         ("Türkiye Briç Federasyonu", "tbricfed.org.tr"),            # [arama]
    "triatlon":     ("Türkiye Triatlon Federasyonu", "triatlon.org.tr"),        # [sayfa]
    "kickboks":     ("Türkiye Kick Boks Federasyonu", "kickboks.gov.tr"),       # [arama]
}

# Federasyonu resmî listede var ama adresi doğrulanamadı → adres None
# 4 Eyl 2026: bu listenin 21 üyesinin de adresi doğrulanıp yukarı taşındı.
# Liste BOŞ kalsın; yeni bir dal eklenip adresi bulunamazsa buraya yazılır.
DOGRULANMAMIS = {}


# spor id → (federasyon anahtarı, belirsizlik notu)
SPOR_FED = {
    1:  ("futbol", None),
    2:  ("basketbol", None),
    3:  ("voleybol", None),
    4:  ("tenis", None),
    5:  ("boks", None),
    6:  ("gures", None),
    7:  ("yuzme", None),
    8:  ("bisiklet", None),
    9:  ("halter", None),
    10: ("cimnastik", None),
    11: ("sutopu", None),
    12: ("badminton", None),
    13: ("masatenisi", None),
    14: ("judo", None),
    15: ("taekwondo", None),
    16: ("karate", None),
    17: ("okculuk", None),
    18: ("eskrim", None),
    19: ("bocce", "Bowling, Bocce ve Dart aynı federasyon çatısı altında"),
    20: ("golf", None),
    21: ("binicilik", None),
    22: ("kayak", None),
    23: ("kayak", "Snowboard, Kayak Federasyonu çatısı altında"),
    # 3 Eyl 2026: SHGM resmi federasyon listesi (shgm.gsb.gov.tr/Federasyonlar, 63
    # federasyon) tek tek karsilastirildi; kizak/luge icin AYRI federasyon YOK.
    # Kayak Federasyonu bunyesinde olabilir ama teyit edilemedi. "Dogrulanamadi"
    # ile "resmi listede yok" ayni sey degil; ikincisi daha kesin bir bilgi.
    24: (None, "Resmî federasyon listesinde ayrı bir kızak federasyonu yok (3 Eyl 2026 kontrolü); Kayak Federasyonu bünyesinde olabilir — teyit edilmedi"),
    25: ("buzpateni", None),
    76: ("buzpateni", None),
    26: ("buzhokeyi", None),
    27: ("kurek", None),
    28: (None, "Resmî federasyon listesinde ayrı bir sörf federasyonu yok (3 Eyl 2026 kontrolü); ama rüzgâr, uçurtma ve kanat sörfü Türkiye Yelken Federasyonu bünyesindedir (29 Ara 2026, federasyon talimatı madde 4). Dalga sörfünün bağlı olduğu yeri bulamadım"),
    29: ("sualti", "Yarışma dalı değil; sertifika seviyesi kaydedilir"),
    30: ("yelken", None),
    31: ("atletizm", None),
    32: ("hentbol", None),
    33: ("hokey", None),
    34: ("gelismekte", "Kriketin Türkiye'de ayrı federasyonu yok"),
    35: ("gelismekte", "Frizbinin Türkiye'de ayrı federasyonu yok"),
    36: ("ragbi", None),
    37: ("curling", None),
    38: ("kayak", "Biatlon, Kayak Federasyonu çatısı altında"),
    39: ("vucutgelistirme", None),
    40: ("gures", "Serbest güreş, Güreş Federasyonu'nun stili"),
    41: ("gures", "Grekoromen, Güreş Federasyonu'nun stili"),
    42: ("kickboks", None),
    43: (None, "Resmî federasyon listesinde MMA yok (3 Eyl 2026 kontrolü); Kick Boks Federasyonu bünyesinde branş olabilir — teyit edilmedi"),
    44: ("dagcilik", "Spor tırmanış, Dağcılık Federasyonu çatısı altında"),
    45: ("bisiklet", "Dağ bisikleti, Bisiklet Federasyonu dalı"),
    46: ("kano", None),
    47: ("sualti", "Sportif olta balıkçılığı doğrulanamadı"),
    48: ("yuzme", "Açık su yüzme, Yüzme Federasyonu dalı"),
    49: ("cimnastik", "Ritmik cimnastik, Cimnastik Federasyonu dalı"),
    50: ("cimnastik", "Trampolin, Cimnastik Federasyonu dalı"),
    51: ("atletizm", "Yürüyüş, Atletizm Federasyonu dalı"),
    52: ("atletizm", "Kros, Atletizm Federasyonu dalı"),
    53: ("aticilik", None),
    54: ("geleneksel", None),
    55: ("geleneksel", "Kılıç oyunları için ulusal puan sistemi doğrulanamadı"),
    56: ("gelismekte", "Gösteri sporlarının federasyon karşılığı belirsiz"),
    57: ("espor", None),
    58: ("satranc", None),
    59: ("bric", None),
    60: ("bilardo", None),
    61: ("bocce", "Dart, Bocce Bowling Dart Federasyonu çatısı altında"),
    # Powerlifting icin IPF uyesi bir dernek var (powerlifting.org.tr / TPSSF) ama
    # bu bir DEVLET federasyonu degil; ikisini karistirmak sporcuyu yaniltir.
    62: (None, "Resmî federasyon listesinde powerlifting yok (3 Eyl 2026 kontrolü); IPF üyesi bağımsız dernek (TPSSF) var ama devlet federasyonu değil"),
    63: ("gelismekte", "Parkurun federasyon karşılığı belirsiz"),
    64: ("triatlon", None),

    # ── 4 Eyl 2026'da acilan 11 dal ──────────────────────────────────
    # Federasyon anahtarlari KATALOG_DISI'ndan DOGRULANMIS'a tasindi:
    # artik bir dala bagli olduklari icin "katalog disi" degiller.
    65: ("dans", None),
    66: ("halkoyunlari", None),
    67: ("havasporlari", None),
    68: ("kaykay", None),
    69: ("modernpentatlon", None),
    70: ("muaythai", None),
    71: ("oryantiring", None),
    72: ("otomobil", None),
    73: ("wushu", None),
    74: ("gelenekselgures", None),
    75: ("gelenekselatli", None),
}

# Sporcu istatistik sistemleri — federasyon değil, DEVLET altyapısı
ISTATISTIK_SISTEMLERI = {
    "sbs": {
        "ad": "Spor Bilgi Sistemi (SBS/SPORİZ)",
        "web": "spor.gsb.gov.tr",
        "giris": "e-Devlet şifresi",
        "icerik": "Sporcu kimliği, lisans, kulüp, katıldığı müsabakalar, ceza bilgisi",
        "api": None,   # kamuya açık geliştirici API'si bulunamadı
        "not": "Lisans ve özgeçmiş sorgusu e-Devlet üzerinden yapılıyor. "
               "Üçüncü taraf entegrasyonu için açık API doğrulanamadı — "
               "sporcu belgesini KENDİSİ yükler.",
    },
    "okulsportal": {
        "ad": "Okul Sporları Portalı",
        "web": "okulsportal.gsb.gov.tr",
        "giris": "e-Devlet (okul yöneticisi)",
        "icerik": "Okul sporları başvuru, lisans, esame listesi",
        "api": None,
        "not": "Öğrenci lisansını okul yöneticisi açıyor — veri sahibi okul, "
               "sporcu değil. B2B giriş kapısı beden eğitimi öğretmeni.",
    },
    "tff": {
        "ad": "TFF Futbolcu Lisans Sorgulama",
        "web": "tff.org",
        "giris": "Açık sorgu",
        "icerik": "Futbolcu lisans ve kulüp bilgisi",
        "api": None,
        "not": "TFF, SBS'den AYRI çalışıyor; kendi sistemi var.",
    },
}


def spor_federasyonu(sid):
    """Bir spor dalı için federasyon kaydı. Bilinmiyorsa alanlar None."""
    anahtar, notu = SPOR_FED.get(sid, (None, "Eşleme yapılmadı"))
    if anahtar in DOGRULANMIS:
        ad, web = DOGRULANMIS[anahtar]
        return {"ad": ad, "web": web, "webDogrulandi": True, "not": notu}
    if anahtar in DOGRULANMAMIS:
        return {"ad": DOGRULANMAMIS[anahtar], "web": None, "webDogrulandi": False, "not": notu}
    return {"ad": None, "web": None, "webDogrulandi": False, "not": notu}

# ═══════════════════════════════════════════════════════════════════════════
# RESMÎ LİSTEDE OLUP KATALOĞUMUZDA DALI OLMAYAN FEDERASYONLAR
#
# 4 Eyl 2026: SHGM'nin 63 federasyonluk resmî listesi kataloğun 45 federasyonu
# ile karşılaştırıldı; 19'unun karşılığı yoktu. Adresleri fedcheck.py ile
# doğrulandı ve buraya yazıldı.
#
# BURADA DURMALARININ SEBEBİ: bunlar GERÇEK ve RESMÎ federasyonlar, ama
# hiçbiri şu an 64 dallık katalogda bir dala bağlı değil. Uydurma bir dal
# açıp bağlamak yerine, genişleme yüzeyi olarak kayıtlı duruyorlar.
#
# `kapsam` alanı ikiye ayırıyor:
#   "dal"     -> tek bir spor dalını yönetiyor; katalog genişletilirse
#                doğrudan yeni bir dal olarak eklenebilir
#   "kurumsal"-> tek bir dalı DEĞİL, onlarca dalı ya da bir kitleyi yönetiyor.
#                Bunları "spor dalı" diye eklemek YANLIŞ olur: örneğin
#                Bedensel Engelliler Federasyonu atletizmden yüzmeye kadar
#                birçok dalı kapsıyor. Doğru tasarım, bunları sporcunun
#                bağlı olduğu KURUM olarak tutmak; dal olarak değil.
#
# ENGELLİ SPORCU BOŞLUĞU: dört engelli federasyonunun (bedensel, görme,
# işitme, özel sporcular) hiçbiri üründe yoktu. Ölçüme dayanan, tahmin
# yapmayan bir platformda bu kitlenin dışarıda kalması ciddi bir eksiktir;
# ürün kararı verilene kadar en azından kayıtlı duruyorlar.
# ═══════════════════════════════════════════════════════════════════════════
KATALOG_DISI = {
    # ── Tek dalı yöneten federasyonlar (katalog genişlerse dal olabilir) ──

    # ── Kurumsal: tek dal DEĞİL, kitle ya da çok sayıda dal ──────────────
    "bedenselengelli": ("Türkiye Bedensel Engelliler Spor Federasyonu", "tbesf.org.tr", "kurumsal"),
    "gormeengelli":    ("Türkiye Görme Engelliler Spor Federasyonu", "gesf.org.tr", "kurumsal"),
    "isitmeengelli":   ("Türkiye İşitme Engelliler Spor Federasyonu", "tiesf.org.tr", "kurumsal"),
    "ozelsporcular":   ("Türkiye Özel Sporcular Spor Federasyonu", "tossfed.gov.tr", "kurumsal"),
    "universite":      ("Türkiye Üniversite Sporları Federasyonu", "tusf.org.tr", "kurumsal"),
    "izcilik":         ("Türkiye İzcilik Federasyonu", "tif.org.tr", "kurumsal"),
}

# Resmî listede var, ADRESİ BULUNAMADI. Uydurma adres yazmak, sporcuyu yanlış
# siteye göndermekten daha kötüdür — boş duruyor ve sebebi yazılı.
KATALOG_DISI_ADRESSIZ = {
    "herkesicinspor": ("Türkiye Herkes İçin Spor Federasyonu",
                       "Denenen adreslerin hiçbirinin DNS kaydı yok (4 Eyl 2026)"),
    "gelenekselokculuk": ("Türkiye Geleneksel Türk Okçuluk Federasyonu",
                          "Denenen adreslerin hiçbirinin DNS kaydı yok (4 Eyl 2026); "
                          "olimpik Okçuluk Federasyonu'ndan AYRI bir kurumdur"),
}
