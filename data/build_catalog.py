"""
Y SPORTS — 64 spor dalı veri kataloğu üreticisi

    python build_catalog.py            # üret + doğrula
    python build_catalog.py --check    # sadece doğrula

NEDEN ÜRETİCİ BETİK: 64 dalı elle JSON yazmak yazım hatası üretir ve
SportsScreen.js ile senkronu kaybeder. Betik isimleri o dosyadan OKUR,
uyuşmazlık olursa hata verir.

VERİ SIRALAMASI (güçlüden zayıfa) — tüm katalogun dayandığı ilke:
  1. resmi_sonuc  — federasyon/yarışma kaydı. En güçlü sinyal. Doğrulanabilir.
  2. standart_test — EUROFIT bataryası. 64 dalın hepsinde ortak, yaş normu var.
  3. video_olcum   — bizim analyzer'ımız. Göreli, kendi geçmişine kıyas.
  4. antrenor      — öznel. Tek başına asla sıralama yapmaz.

Bir sporcunun profilinde üst katman varsa alt katman onu EZEMEZ.
"""
import argparse
import json
import re
import sys
from pathlib import Path

# Windows konsolu cp1254 kullaniyor ve hata basligindaki emoji COKUYORDU:
# UnicodeEncodeError gercek hatanin uzerini ortuyor, betik bambaska bir
# sebeple patlamis gibi gorunuyordu. Hatasini gosteremeyen dogrulayici,
# hatasiz saniliyor.
try:
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
except Exception:                                              # noqa: BLE001
    pass

from federations import spor_federasyonu, ISTATISTIK_SISTEMLERI

ROOT = Path(__file__).resolve().parent.parent
SPORTS_JS = ROOT / "ysports-mobile" / "src" / "screens" / "main" / "SportsScreen.js"
OUT = Path(__file__).resolve().parent / "sports_catalog.json"
OUT_JS = ROOT / "ysports-mobile" / "src" / "data" / "sportsCatalog.js"

# ─────────────────────────────────────────────────────────────────────
# Aileler — her dal bunlardan birine düşer. Ölçüm mantığı aileden gelir.
# ─────────────────────────────────────────────────────────────────────
FAMILIES = {
    "zaman": {
        "aciklama": "Derece saniye cinsinden, DÜŞÜK olan iyi. En objektif aile.",
        "birincil": [("derece_sn", "Resmî derece", "saniye", "dusuk"),
                     ("mesafe_m", "Yarış mesafesi", "metre", "bilgi")],
        "guven": "yuksek",
    },
    "olculen": {
        "aciklama": "Mesafe/ağırlık, YÜKSEK olan iyi. Objektif, tek ölçümle kaydedilir.",
        "birincil": [("sonuc", "Resmî sonuç", "metre veya kg", "yuksek")],
        "guven": "yuksek",
    },
    "hakem": {
        "aciklama": "Hakem puanı. Zorluk (D) ve uygulama (E) AYRI kaydedilmeli — "
                    "toplanmış puan gelişimi gizler.",
        "birincil": [("d_puani", "Zorluk puanı (D)", "puan", "yuksek"),
                     ("e_puani", "Uygulama puanı (E)", "puan", "yuksek"),
                     ("toplam", "Toplam puan", "puan", "yuksek")],
        "guven": "orta",
    },
    "isabet": {
        "aciklama": "Hedef skoru. Objektif ama ekipman ve mesafe standardı şart.",
        "birincil": [("skor", "Seri/tur skoru", "puan", "yuksek"),
                     ("atis_sayisi", "Atış/tur sayısı", "adet", "bilgi")],
        "guven": "yuksek",
    },
    "musabaka": {
        "aciklama": "Dövüş müsabakası. Sonuç + SIKLET birlikte kaydedilmezse anlamsız.",
        "birincil": [("galibiyet", "Galibiyet", "adet", "yuksek"),
                     ("maglubiyet", "Mağlubiyet", "adet", "bilgi"),
                     ("siklet_kg", "Sıklet", "kg", "bilgi"),
                     ("musabaka_sayisi", "Müsabaka sayısı", "adet", "yuksek")],
        "guven": "orta",
    },
    "takim": {
        "aciklama": "Takım maçı. Bireysel istatistik takım gücünden ayrıştırılamaz — "
                    "en zayıf karşılaştırma tabanı.",
        "birincil": [("mac_sayisi", "Oynanan maç", "adet", "yuksek"),
                     ("dakika", "Sahada geçen süre", "dakika", "yuksek"),
                     ("pozisyon", "Mevki", "metin", "bilgi")],
        "guven": "dusuk",
    },
    "raket": {
        "aciklama": "Raket sporu. Bireysel sonuç net, sıralama puanı resmî.",
        "birincil": [("galibiyet", "Galibiyet", "adet", "yuksek"),
                     ("maglubiyet", "Mağlubiyet", "adet", "bilgi"),
                     ("siralama_puani", "Sıralama puanı", "puan", "yuksek")],
        "guven": "yuksek",
    },
    "reyting": {
        "aciklama": "Reyting sistemi. Zaten kendi içinde normalize, dönüştürme gerekmez.",
        "birincil": [("reyting", "Reyting", "puan", "yuksek"),
                     ("partiler", "Oynanan parti/maç", "adet", "bilgi")],
        "guven": "yuksek",
    },
    "katilim": {
        "aciklama": "Yarışma verisi standart değil. Yalnızca katılım ve belge kaydı; "
                    "PERFORMANS SIRALAMASI YAPILMAZ.",
        "birincil": [("etkinlik_sayisi", "Katıldığı etkinlik", "adet", "yuksek"),
                     ("belge", "Belge/sertifika", "metin", "bilgi")],
        "guven": "dusuk",
    },
}

# Aile ataması: sport id -> aile
FAMILY_OF = {
    # 65-75: 4 Eyl 2026'da eklenen dallar. Aile secimi olcum semantigini
    # belirliyor (bkz. AILE_ACIKLAMA) ve dolayli olarak AI halkasini da.
    "zaman":    [7, 8, 22, 24, 25, 27, 31, 38, 45, 46, 48, 51, 52, 64,
                 71,   # Oryantiring — derece saniye, DUSUK iyi
                 72],  # Otomobil Sporlari — tur suresi
    "olculen":  [9, 62,
                 69],  # Modern Pentatlon — bes brans tek PUANA cevriliyor, yuksek iyi
    "hakem":    [10, 23, 28, 39, 49, 50, 56, 63,
                 65,   # Dans Sporlari — hakem puani
                 66,   # Halk Oyunlari — hakem puani
                 68,   # Kaykay — park/street hakem puani
                 73,   # Wushu KungFu — taolu (form) hakem puani
                 76],  # Buz Pateni (Artistik) — TES + PCS hakem puani
    "isabet":   [17, 19, 20, 53, 60, 61],
    "musabaka": [5, 6, 14, 15, 16, 18, 40, 41, 42, 43,
                 70,   # Muay Thai — dovus, SIKLET olmadan anlamsiz
                 74],  # Geleneksel Guresler — ayni sekilde siklet sart
    "takim":    [1, 2, 3, 11, 26, 32, 33, 34, 35, 36, 37],
    "raket":    [4, 12, 13],
    "reyting":  [57, 58, 59],
    "katilim":  [21, 29, 30, 44, 47, 54, 55,
                 67,   # Hava Sporlari — yarisma standardi degisken, katilim kaydi
                 75],  # Geleneksel Atli Sporlar — at + insan ayrismiyor, katilim
}


# Ortak fiziksel test her dalda anlamlı değil (araştırma 1_turk_federasyonlari "Genel fiziksel
# testler anlamlı mı?" + 21 Ara 2026 onayı). "yok": test formu ve test ağırlığı hiç yok.
# "secili": yalnız listelenen testler gösterilir ve puana girer. Diğer dallar "tam".
STANDART_TEST_YOK = {
    37: "Curling", 57: "E-Spor", 58: "Satranç", 59: "Briç",
    60: "Bilardo", 61: "Dart", 72: "Karting",
}
STANDART_TEST_SECILI = {
    17: ["el_kavrama", "otur_uzan", "flamingo_denge"],   # Okçuluk
    19: ["el_kavrama", "otur_uzan", "flamingo_denge"],   # Bowling
    53: ["el_kavrama", "otur_uzan", "flamingo_denge"],   # Atıcılık
    20: ["dikey_sicrama", "el_kavrama", "otur_uzan"],    # Golf
    11: ["dikey_sicrama", "el_kavrama"],                 # Su Topu (kara testi resmî bataryada yok)
}

# Aileden gelen alanı dala göre çıkar/değiştir (araştırma: eskrimde ağırlık sınıfı yok;
# geleneksel güreşte yağlı güreş "boy" kategorisiyle yapılır).
ALAN_CIKAR = {18: {"siklet_kg"}, 76: {"d_puani", "e_puani"}, 9: {"sonuc"}, 62: {"sonuc"}}
ALAN_DEGISTIR = {76: {"toplam": ("toplam", "Toplam segment puanı", "puan", "yuksek")},
                 69: {"sonuc": ("toplam_puan", "Toplam puan (federasyon)", "puan", "yuksek")},
                 74: {"siklet_kg": ("kategori", "Kategori (sıklet/boy)", "metin", "bilgi")}}


# Dala özel EK alanlar (21 Ara 2026, PLAN_KOD.md §4). Kaynak: YSPORTS_ARASTIRMA/
# 1_turk_federasyonlari "Ölçüler" bölümleri. YALNIZ alan tanımı: hedef, norm, baraj,
# katsayı veya puan formülü YOK (Sinclair, IPF GL, WA/FIS/ISU/FIG/UIPM kodlanmaz;
# resmî puanı sporcu/antrenör belgeden girer). Kategorik alanlar "metin"/"bilgi".
# 5. öğe "oneri": federasyon belgesinde yok, kaynaksız öneri — yön "bilgi", puana girmez.
_M = "metin"
_DERECE = ("derece_sira", "Turnuva/şampiyona derecesi", "sıra", "dusuk")
_DISIPLIN = ("disiplin", "Disiplin", _M, "bilgi")
_VA = ("vucut_agirligi_kg", "Vücut ağırlığı", "kg", "bilgi")
_ONERI = "oneri"
EK_ALANLAR = {
    # --- zaman
    7:  [("kulvar", "Kulvar (25 m / 50 m)", _M, "bilgi"), ("stil", "Stil", _M, "bilgi"),
         ("elektronik_skorbord", "Elektronik skorbord (evet/hayır)", _M, "bilgi"),
         ("resmi_puan", "World Aquatics puanı (belgeden)", "puan", "bilgi")],
    8:  [_DISIPLIN, ("ort_hiz_kmh", "Ortalama hız", "km/s", "yuksek"),
         ("ort_watt", "Ortalama güç", "watt", "yuksek"), ("watt_kg", "Güç/ağırlık", "watt/kg", "yuksek")],
    22: [_DISIPLIN, ("atlama_mesafe_m", "Atlama mesafesi", "metre", "yuksek"),
         ("stil_puani", "Stil puanı (hakem)", "puan", "yuksek"),
         ("resmi_puan", "FIS puanı (belgeden; düşük iyi)", "puan", "bilgi")],
    27: [("tekne_sinifi", "Tekne sınıfı (1x, 2-, 4x…)", _M, "bilgi"),
         ("ergo_2000m_sn", "Ergometre 2000 m", "saniye", "dusuk"),
         ("ort_watt", "Ergometre ortalama güç", "watt", "yuksek"),
         ("watt_kg", "Güç/ağırlık", "watt/kg", "yuksek"), _VA],
    31: [("brans", "Branş (100 m, uzun atlama…)", _M, "bilgi"),
         ("ruzgar_ms", "Rüzgâr", "m/sn", "bilgi"),
         ("alet_agirligi", "Alet ağırlığı (atmalarda)", "kg", "bilgi"),
         ("resmi_puan", "World Athletics puanı (belgeden)", "puan", "bilgi")],
    25: [("dusme_dq", "Düşme / diskalifiye", _M, "bilgi")],
    76: [("tes", "Teknik puan (TES)", "puan", "yuksek"), ("pcs", "Program bileşenleri (PCS)", "puan", "yuksek"),
         ("segment", "Segment (kısa program / serbest)", _M, "bilgi"), ("dusus_sayisi", "Düşüş sayısı", "adet", "dusuk")],
    38: [("atis_isabeti", "Atış isabeti", "%", "yuksek"), ("ceza_turu", "Ceza turu", "adet", "dusuk")],
    # --- olculen
    9:  [("koparma_kg", "Koparma", "kg", "yuksek"), ("silkme_kg", "Silkme", "kg", "yuksek"),
         ("toplam_kg", "Toplam", "kg", "yuksek"), _VA],
    62: [("squat_kg", "Squat", "kg", "yuksek"), ("bench_kg", "Bench press", "kg", "yuksek"),
         ("deadlift_kg", "Deadlift", "kg", "yuksek"), ("toplam_kg", "Toplam", "kg", "yuksek"),
         ("ekipman", "Classic / Equipped", _M, "bilgi"), _VA],
    69: [("eskrim_galibiyet", "Eskrim galibiyeti", "adet", "yuksek"),
         ("yuzme_sn", "Yüzme süresi", "saniye", "dusuk"), ("engel_sn", "Engel süresi", "saniye", "dusuk"),
         ("laser_run_sira", "Laser-Run bitiş sırası", "sıra", "dusuk"),
         ("binicilik_puani", "Binicilik puanı", "puan", "yuksek")],
    # --- hakem (toplam HESAPLANMAZ; FIG formülü doğrulanmadı)
    10: [("alet", "Alet (yer, halka, atlama…)", _M, "bilgi"), ("ceza", "Ceza", "puan", "dusuk")],
    49: [("alet", "Alet (top, çember, kurdele…)", _M, "bilgi"),
         ("a_puani", "Artistik puan (A)", "puan", "yuksek"), ("ceza", "Ceza", "puan", "dusuk")],
    # --- musabaka
    5:  [("yas_grubu", "Yaş grubu", _M, "bilgi"), ("bitis_yontemi", "Kazanma yöntemi (puan/RSC/nakavt)", _M, "bilgi"), _DERECE],
    6:  [("stil", "Stil (serbest/greko/kadın)", _M, "bilgi"), ("kazanma_turu", "Kazanma türü (tuş/teknik üstünlük/sayı)", _M, "bilgi"),
         ("teknik_puan", "Teknik puan", "puan", "yuksek"), _DERECE],
    40: [("kazanma_turu", "Kazanma türü (tuş/teknik üstünlük/sayı)", _M, "bilgi"), ("teknik_puan", "Teknik puan", "puan", "yuksek"), _DERECE],
    41: [("kazanma_turu", "Kazanma türü (tuş/teknik üstünlük/sayı)", _M, "bilgi"), ("teknik_puan", "Teknik puan", "puan", "yuksek"), _DERECE],
    14: [("kazanma_turu", "Kazanma türü (ippon/waza-ari)", _M, "bilgi"), _DERECE],
    15: [("kusak", "Kuşak", _M, "bilgi"), _DERECE],
    16: [("kusak", "Kuşak", _M, "bilgi"), ("kata_puani", "Kata puanı (hakem)", "puan", "yuksek"), _DERECE],
    18: [("silah", "Silah (epe/flöre/kılıç)", _M, "bilgi"), ("kategori", "Kategori", _M, "bilgi"),
         ("eleme_turu", "Direkt eleme: ulaşılan tablo", _M, "bilgi"), _DERECE],
    42: [_DISIPLIN, ("bitis_yontemi", "Kazanma yöntemi", _M, "bilgi"), _DERECE],
    43: [("bitis_yontemi", "Bitiriş (teslim/TKO/karar)", _M, "bilgi"), _DERECE],
    70: [_DISIPLIN, ("bitis_yontemi", "Kazanma yöntemi", _M, "bilgi"), _DERECE],
    # --- raket
    4:  [("mac_turu", "Tekler / çiftler", _M, "bilgi"), _DERECE],
    12: [("mac_turu", "Tekler / çiftler / karışık", _M, "bilgi"), _DERECE],
    13: [("mac_turu", "Tekler / çiftler / karışık / takım", _M, "bilgi"), _DERECE],
    # --- reyting
    57: [("oyun_adi", "Oyun", _M, "bilgi"), ("galibiyet_orani", "Galibiyet oranı", "%", "yuksek"), _DERECE],
    58: [("ukd", "UKD", "puan", "yuksek"), ("unvan", "FIDE unvanı", _M, "bilgi"),
         ("rapid_elo", "Rapid ELO", "puan", "yuksek"), ("blitz_elo", "Blitz ELO", "puan", "yuksek")],
    59: [("masterpoint", "Masterpoint", "puan", "bilgi"), ("yuzde_skoru", "İkili yüzde skoru", "%", "yuksek"),
         ("kategori", "Kategori (açık/kadın/genç…)", _M, "bilgi")],
    # --- isabet
    17: [("yay_turu", "Yay türü (klasik/makaralı/barebow)", _M, "bilgi"), ("mesafe_m", "Mesafe", "metre", "bilgi"),
         ("x_sayisi", "X sayısı", "adet", "yuksek"), ("on_arti_x", "10+X sayısı", "adet", "yuksek")],
    53: [_DISIPLIN, ("ic_onluk", "İç onluk (X)", "adet", "yuksek")],
    19: [("seri_toplami", "Seri toplamı", "puan", "yuksek"), ("en_yuksek_oyun", "En yüksek oyun", "puan", "yuksek"),
         ("ortalama", "Oyun ortalaması", "puan", "yuksek")],
    20: [("par_farki", "Par'a göre (+/-)", "vuruş", "dusuk"), ("handikap_indeksi", "Handikap indeksi (düşük iyi)", "puan", "dusuk"),
         ("fairway_yuzde", "Fairway isabeti", "%", "bilgi", _ONERI), ("gir_yuzde", "Green in regulation", "%", "bilgi", _ONERI),
         ("putt_sayisi", "Putt sayısı", "adet", "bilgi", _ONERI)],
    60: [_DISIPLIN, ("ortalama_ga", "Genel ortalama (sayı/vuruş)", "puan", "yuksek"), ("en_yuksek_seri", "En yüksek seri", "adet", "yuksek")],
    61: [("oyun_turu", "Oyun türü (501/Cricket…)", _M, "bilgi"), ("uc_ok_ortalama", "3 ok ortalaması", "puan", "yuksek"),
         ("checkout_yuzde", "Checkout yüzdesi", "%", "yuksek"), ("yuz_seksen", "180 sayısı", "adet", "yuksek")],
    # --- takim (bireysel istatistik federasyon belgesinde zorunlu değil: ÖNERİ, puana girmez)
    1:  [("gol", "Gol", "adet", "bilgi", _ONERI), ("asist", "Asist", "adet", "bilgi", _ONERI), ("ayak", "Kullandığı ayak", _M, "bilgi", _ONERI)],
    2:  [("sayi", "Sayı", "adet", "bilgi", _ONERI), ("ribaund", "Ribaund", "adet", "bilgi", _ONERI),
         ("asist", "Asist", "adet", "bilgi", _ONERI), ("top_calma", "Top çalma", "adet", "bilgi", _ONERI), ("blok", "Blok", "adet", "bilgi", _ONERI)],
    3:  [("smac", "Smaç sayısı", "adet", "bilgi", _ONERI), ("blok", "Blok", "adet", "bilgi", _ONERI), ("servis_sayisi", "Servis sayısı", "adet", "bilgi", _ONERI)],
    26: [("gol", "Gol", "adet", "bilgi", _ONERI), ("asist", "Asist", "adet", "bilgi", _ONERI), ("ceza_dk", "Ceza dakikası", "dakika", "bilgi", _ONERI)],
    32: [("gol", "Gol", "adet", "bilgi", _ONERI), ("atis", "Atış", "adet", "bilgi", _ONERI), ("kurtaris", "Kurtarış (kaleci)", "adet", "bilgi", _ONERI)],
    33: [("gol", "Gol", "adet", "bilgi", _ONERI)],
    34: [("kosu_run", "Koşu (run)", "adet", "bilgi"), ("out", "Out", "adet", "bilgi")],
    36: [("sayi_try", "Sayı (try vb.)", "adet", "bilgi"),
         ("cmj_cm", "Karşı hareket sıçraması (CMJ)", "cm", "yuksek"),
         ("sprint_10m", "10 m sürat", "saniye", "dusuk"), ("sprint_40m", "40 m sürat", "saniye", "dusuk"),
         ("yoyo_irt1", "Yo-Yo IRT-1", "seviye", "yuksek"), ("illinois_sn", "Illinois çeviklik", "saniye", "dusuk")],
    37: [("hiz_kontrol", "Hız kontrol testi", "puan", "yuksek"), ("cizgi_kontrol", "Lazerli çizgi kontrol testi", "puan", "yuksek"),
         ("dolly_draw", "Dolly-Draw atışları", "puan", "yuksek"), ("take_out", "Take-out atışları", "puan", "yuksek"),
         ("peel", "Peel atışları", "puan", "yuksek")],
}


# Genel izleme (tüm dallar) — PLAN_KOD.md §5. Kaynak: 3_sampiyonlar "Y SPORTS izleme verisi"
# bölümlerinde en sık geçenler (uyku 33 dosya, süre+RPE ~20, ağrı ~15, dinlenik nabız 3).
# PUANA GİRMEZ, HEDEF/NORM YOK: sporcu yalnız kendi kaydını görür. Sağlık verisi = özel
# nitelikli kişisel veri (KVKK m.6): açık rıza; 18 yaş altında veli onayı; sponsora görünmez.
# Kilo, vücut yağı, kalori, diyet BİLEREK YOK.
GENEL_IZLEME = {
    "ad": "genel_izleme",
    "puanaGirer": False,
    "istegeBagli": True,
    "alanlar": [
        {"key": "uyku_suresi", "label": "Uyku süresi", "birim": "saat", "siklik": "gunluk", "min": 0, "max": 24},
        {"key": "antrenman_suresi", "label": "Antrenman süresi", "birim": "dakika", "siklik": "seans", "min": 0, "max": 600},
        {"key": "seans_rpe", "label": "Seans zorluğu (RPE)", "birim": "0-10", "siklik": "seans", "min": 0, "max": 10},
        {"key": "agri_bolge", "label": "Ağrı/sakatlık bölgesi", "birim": "metin", "siklik": "haftalik"},
        {"key": "agri_siddet", "label": "Ağrı şiddeti", "birim": "0-10", "siklik": "haftalik", "min": 0, "max": 10},
        {"key": "dinlenik_nabiz", "label": "Dinlenik nabız (isteğe bağlı)", "birim": "atım/dk", "siklik": "gunluk", "min": 20, "max": 220},
    ],
    "uyarilar": [
        "Bu kayıtlar puana girmez ve kimseyle karşılaştırılmaz; yalnız kendi gidişatını görmen içindir.",
        "Beslenme, kalori ve kilo verisi istenmez.",
        "Ağrı birkaç gün sürüyor ya da artıyorsa antrenörüne ve bir sağlık uzmanına söyle.",
        "18 yaş altında bu kayıtlar veli onayıyla tutulur ve sponsora gösterilmez.",
    ],
}

# Aile açıklaması dala uymuyorsa dala özel açıklama (formun üstünde gösterilir)
AILE_ACIKLAMA_DAL = {
    76: "Hakem puanı. Teknik puan (TES) ve program bileşenleri (PCS) AYRI kaydedilmeli — "
        "toplanmış puan gelişimi gizler.",
}

# Kilo bilgisi taşıyan alanlar: çocuk/genç uyarısı (PLAN_KOD.md §6)
KILO_ALANLARI = {"siklet_kg", "vucut_agirligi_kg"}
KILO_UYARI = ("18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle "
              "yapılır; kilo verme hedefi konmaz.")

# Resmî puan sistemleri — farklı dalları KARŞILAŞTIRILABİLİR kılan tek şey bunlar
SCORING = {
    31: ("World Athletics Scoring Tables", "1000 puan ≈ güçlü ulusal seviye. Koşu: P=a(B-T)^c, atma/atlama: P=a(M-b)^c",
         "https://worldathletics.org/news/news/scoring-tables-2025"),
    52: ("World Athletics Scoring Tables", "Kros için doğrudan tablo yok; eşdeğer mesafe koşusuyla yaklaşık",
         "https://worldathletics.org/news/news/scoring-tables-2025"),
    51: ("World Athletics Scoring Tables", "Yürüyüş branşları tabloda mevcut",
         "https://worldathletics.org/news/news/scoring-tables-2025"),
    7:  ("World Aquatics (FINA) Points", "P = 1000 × (Baz süre / Derece)³ — baz süre sezon başı dünya rekoru. "
         "Kısa (25m) ve uzun (50m) kulvar AYRI tablodur, karıştırma",
         "https://www.worldaquatics.com/swimming/points"),
    48: ("World Aquatics Points", "Açık suda standart mesafe/koşul yok; puan yalnızca havuz dereceleri için geçerli",
         "https://www.worldaquatics.com/swimming/points"),
    9:  ("Sinclair katsayısı", "Farklı sıkletleri karşılaştırmak için kullanılır. Güncel katsayılar doğrulanmadığı için uygulama HESAPLAMAZ; puanı resmî belgeden gir.", None),
    62: ("IPF GL puanı", "Ağırlık normalizasyonu. Güncel katsayılar doğrulanmadığı için uygulama HESAPLAMAZ; puanı resmî belgeden gir.", None),
    58: ("FIDE Elo", "Zaten normalize reyting; başka bir puana çevirme", None),
    4:  ("ITF/ATP/WTA sıralama puanı", "Yaş kategorisine göre ayrı tablo", None),
    12: ("BWF sıralama puanı", None, None),
    13: ("ITTF sıralama puanı", None, None),
    22: ("FIS puanı", "DİKKAT: FIS puanında DÜŞÜK olan iyidir (0 = dünya rekoru seviyesi) — ters yön", None),
    38: ("IBU puanı", None, None),
    25: ("ISU sürat pateni sıralaması", "Derece esas; artistik patinaj ayrı dal (76)", None),
    76: ("ISU Judging System", "TES (teknik) + PCS (program bileşenleri); puanı hakem verir, uygulama hesaplamaz", None),
    64: ("World Triathlon puanı", None, None),
    14: ("IJF Dünya Sıralama Listesi", None, None),
    15: ("World Taekwondo Olimpiyat Sıralaması", None, None),
    20: ("WHS handikap", "Golf handikabı DÜŞÜK olan iyi — ters yön", None),
}

# Dal bazlı özel uyarılar — katalogun asıl değeri burada
NOTES = {
    21: "AT FAKTÖRÜ: sonucun ne kadarı biniciye ait ölçülemez. Sporcu sıralamasında kullanma.",
    29: "Dalış burada SCUBA/serbest dalış. Yarışma değil; sertifika seviyesi (CMAS/PADI) kaydedilir.",
    47: "Yarışma standardı yok ve sonuç şansa çok bağlı. Sadece katılım kaydı.",
    30: "Sonuç tekne sınıfına ve rüzgâr koşuluna bağlı; sınıf belirtilmeden puan anlamsız.",
    44: "Tırmanma üç ayrı disiplindir (zorluk / hız / boulder). Hız objektif, diğerleri derece skalası.",
    57: "E-Spor: MMR/ladder oyun içi sistemdir, doğrulanamaz. Ekran görüntüsü kanıt sayılmaz.",
    59: "Briç masterpoint birikimlidir — yaşla artar, yeteneği değil kıdemi ölçer.",
    39: "Vücut geliştirme hakem puanıdır, objektif ölçüm değil. Genç sporcuda ayrıca sağlık riski var.",
    23: "Snowboard: alpine dalları ZAMAN, freestyle dalları HAKEM. Alt dal seçilmeden kaydetme.",
    28: "Sörf yarışları heat bazlı hakem puanıdır; dalga koşulu her heat'te farklı.",
    63: "Parkur yarışmaları hakemli; standart bir 'derece' yok.",
    54: "Köy oyunları (yağlı güreş, cirit) yerel kurallı. Federasyon kaydı varsa geçerli sayılır.",
    55: "Geleneksel kılıç oyunlarında ulusal puan sistemi doğrulanamadı.",
    37: "Curling takım sporu; bireysel isabet yüzdesi kaydedilebilir ama takımdan ayrıştırılamaz.",
    34: "Kriket istatistiği çok zengin ama Türkiye'de altyapı ligi yok; veri kaynağı sorunlu.",
    26: "Buz hokeyi: bireysel istatistik takım gücüne aşırı bağımlı.",
    56: "Gösteri sporlarında sıralama yapılmaz; yalnızca portföy/video.",
}

# EUROFIT — 64 dalın HEPSİNDE ortak, yaş-cinsiyet normu yayınlanmış batarya
EUROFIT = [
    {"key": "durarak_uzun_atlama", "label": "Durarak uzun atlama", "birim": "cm", "yon": "yuksek",
     "video": True,  "not": "Alt vücut patlayıcı gücü"},
    {"key": "dikey_sicrama", "label": "Dikey sıçrama", "birim": "cm", "yon": "yuksek",
     "video": True,  "not": "240 fps yavaş çekim şart; 30 fps'te ±4 cm hata"},
    {"key": "karin_mekik_30sn", "label": "Karın mekiği (30 sn)", "birim": "adet", "yon": "yuksek",
     "video": True,  "not": "Karın dayanıklılığı"},
    {"key": "sinav_60sn", "label": "Şınav (60 sn)", "birim": "adet", "yon": "yuksek",
     "video": True,  "not": "Üst vücut dayanıklılığı"},
    {"key": "otur_uzan", "label": "Otur-uzan esneklik", "birim": "cm", "yon": "yuksek",
     "video": False, "not": "Cetvel gerekir, videodan ölçülemez"},
    {"key": "el_kavrama", "label": "El kavrama kuvveti", "birim": "kg", "yon": "yuksek",
     "video": False, "not": "Dinamometre gerekir"},
    {"key": "gidis_gelis_kosu_10x5", "label": "10×5 m gidiş-geliş koşusu", "birim": "saniye", "yon": "dusuk",
     "video": False, "not": "Çeviklik; kronometre veya işaretli parkur gerekir"},
    {"key": "gidis_gelis_kosu_20m", "label": "20 m gidiş-geliş koşusu (bip testi)", "birim": "seviye", "yon": "yuksek",
     "video": False, "not": "Dayanıklılık (bip testi); sesli protokol gerekir"},
    # 4 Eyl 2026: bu test formda gosteriliyordu ama SgdService.NORMS icinde
    # karsiligi YOKTU. Sporcu 4 test giriyor, ekranda "su an 3" yaziyordu ve
    # sebebi hicbir yerde soylenmiyordu. SgdService artik dusurulen olcumu
    # sebebiyle bildiriyor; burada da alan ACIKCA isaretlendi.
    # Norm UYDURULMADI: EUROFIT/FitBack flamingo degerleri yuzdelik EGRISI
    # olarak yayimlanmis, yas bandina gore mu/sigma olarak degil. Kaynakli
    # tablo bulunup girilene kadar bu olcum KAYDA GECER, PUANA GIRMEZ.
    {"key": "flamingo_denge", "label": "Flamingo denge", "birim": "hata/dk", "yon": "dusuk",
     "video": True, "puanaGirer": False,
     "not": "Denge. KAYDA GEÇER, PUANA GİRMEZ — yaş bandına göre kaynaklı norm tablosu henüz yok."},
]

# analyzer/ ile ölçebildiklerimiz — GÖRELİ, sporcunun kendi geçmişine kıyas
VIDEO_METRICS = [
    {"key": "aktif_kare_orani", "label": "Aktiflik oranı", "birim": "0-1", "guvenilir_30fps": True},
    {"key": "eklem_hizi", "label": "Ortalama eklem hızı", "birim": "gövde boyu/sn", "guvenilir_30fps": True},
    {"key": "adim_frekansi", "label": "Adım/tempo frekansı", "birim": "Hz", "guvenilir_30fps": True},
    {"key": "yon_degistirme", "label": "Yön değiştirme", "birim": "adet/dk", "guvenilir_30fps": True},
    {"key": "hareket_alani", "label": "Hareket alanı", "birim": "gövde boyu²", "guvenilir_30fps": True},
    {"key": "tekrar_sayisi", "label": "Tekrar sayısı", "birim": "adet", "guvenilir_30fps": True},
    {"key": "sicrama_yuksekligi", "label": "Sıçrama yüksekliği", "birim": "cm", "guvenilir_30fps": False},
]

# Katman 2-4 her dalda AYNI — kök seviyede bir kez duruyor
ORTAK_KATMANLAR = [
    {"katman": 2, "ad": "standart_test", "alanlar": EUROFIT,
     "dogrulama": "antrenör gözetiminde ölçüm veya video",
     "guven": "yuksek",
     "kural": "64 dalın hepsinde ortak. Yaş-cinsiyet-olgunluk normuna göre yüzdelik verilir."},
    {"katman": 3, "ad": "video_olcum", "alanlar": VIDEO_METRICS,
     "dogrulama": "otomatik (analyzer)",
     "guven": "orta",
     "kural": "Yalnızca sporcunun KENDİ geçmişiyle karşılaştırılır, sporcular arası DEĞİL."},
    {"katman": 4, "ad": "antrenor", "alanlar": [
        {"key": "antrenor_notu", "label": "Antrenör değerlendirmesi", "birim": "metin", "yon": "bilgi"}],
     "dogrulama": "kimliği doğrulanmış antrenör",
     "guven": "dusuk",
     "kural": "Tek başına sıralama üretmez."},
]

# Hiçbir dalda ÜRETİLMEYECEK alanlar — kod bunları katalogda görürse hata verir
YASAK_ALANLAR = {"kosu_hizi_kmh", "yumruk_hizi_ms", "mesafe_m_video", "vurus_kuvveti_n", "yetenek_tahmini"}


def read_sports():
    """SportsScreen.js'ten 64 dalı oku — tek doğruluk kaynağı orası."""
    src = SPORTS_JS.read_text(encoding="utf-8")
    rows = re.findall(
        r"\{\s*id:\s*(\d+),\s*icon:\s*'([^']*)',\s*name:\s*'([^']+)',\s*cat:\s*'([^']+)'",
        src)
    return [{"id": int(i), "icon": ic, "name": n, "cat": c} for i, ic, n, c in rows]


def alanlar_of(sid, birincil):
    out = []
    for k, l, b, y in birincil:
        if k in ALAN_CIKAR.get(sid, ()):
            continue
        k, l, b, y = ALAN_DEGISTIR.get(sid, {}).get(k, (k, l, b, y))
        out.append({"key": k, "label": l, "birim": b, "yon": y})
    for e in EK_ALANLAR.get(sid, []):
        k, l, b, y = e[:4]
        a = {"key": k, "label": l, "birim": b, "yon": y, "kaynak": e[4] if len(e) > 4 else "federasyon"}
        out.append(a)
    for a in out:
        if a["key"] in KILO_ALANLARI:
            a["uyari"] = KILO_UYARI
    return out


def standart_test_of(sid):
    if sid in STANDART_TEST_YOK:
        return "yok", []
    if sid in STANDART_TEST_SECILI:
        return "secili", STANDART_TEST_SECILI[sid]
    return "tam", []


def family_of(sid):
    for fam, ids in FAMILY_OF.items():
        if sid in ids:
            return fam
    return None


def build(sports):
    out = []
    for sp in sports:
        fam = family_of(sp["id"])
        f = FAMILIES[fam]
        scoring = SCORING.get(sp["id"])
        out.append({
            **sp,
            "aile": fam,
            "aile_aciklama": f["aciklama"],
            # Katman 1 dala özel; 2-4 tüm dallarda aynı olduğu için kök seviyede
            # ORTAK_KATMANLAR'da bir kez duruyor (64 kez tekrarlamak dosyayı 9 kat şişiriyordu)
            "veri_sirasi": [
                {"katman": 1, "ad": "resmi_sonuc", "alanlar": alanlar_of(sp["id"], f["birincil"]),
                 "dogrulama": "federasyon/yarışma kaydı veya lisans belgesi",
                 "guven": f["guven"]},
            ],
            "resmi_puan_sistemi": ({"ad": scoring[0], "not": scoring[1], "kaynak": scoring[2]}
                                   if scoring else None),
            "uyari": NOTES.get(sp["id"]),
            "standartTest": standart_test_of(sp["id"])[0],
            "testler": standart_test_of(sp["id"])[1],
            # Federasyon: uydurma yok. Adres yalnizca dogrulandiysa dolu.
            "federasyon": spor_federasyonu(sp["id"]),
        })
    return out


def validate(catalog, sports):
    """Her üretimden sonra ayıklama. Hata varsa liste döner."""
    errs = []

    # Dal sayısı SABİT DEĞİL: 4 Eyl 2026'da 64 -> 75 oldu. Sabit yazılırsa her
    # genişlemede üretim durur ve asıl hata gizlenir. Doğrulanması gereken şey
    # sayının kendisi değil, id'lerin 1'den N'e KESİNTİSİZ gitmesi.
    ids = [c["id"] for c in catalog]
    n = len(catalog)
    if sorted(ids) != list(range(1, n + 1)):
        eksik = sorted(set(range(1, n + 1)) - set(ids))
        fazla = sorted(set(ids) - set(range(1, n + 1)))
        errs.append(f"id'ler 1..{n} kesintisiz olmalı; eksik: {eksik}, beklenmeyen: {fazla}")
    if len(set(ids)) != len(ids):
        errs.append("tekrar eden id var")

    # İsimler uygulamadaki listeyle birebir aynı mı
    by_id = {s["id"]: s["name"] for s in sports}
    for c in catalog:
        if c["name"] != by_id.get(c["id"]):
            errs.append(f"id {c['id']}: isim uyuşmuyor ({c['name']} != {by_id.get(c['id'])})")

    # Aile ataması: hepsi atanmış ve tek aileye mi
    seen = {}
    for fam, fids in FAMILY_OF.items():
        for i in fids:
            if i in seen:
                errs.append(f"id {i} iki ailede: {seen[i]} ve {fam}")
            seen[i] = fam
    for c in catalog:
        if c["aile"] is None:
            errs.append(f"id {c['id']} ({c['name']}): aile atanmamış")
        elif c["aile"] not in FAMILIES:
            errs.append(f"id {c['id']}: bilinmeyen aile {c['aile']}")

    # Katman yapısı
    for c in catalog:
        katmanlar = [k["katman"] for k in c["veri_sirasi"]]
        if katmanlar != [1]:
            errs.append(f"id {c['id']}: katman 1 dala özel olmalı, bulunan {katmanlar}")
        for k in c["veri_sirasi"]:
            for a in k["alanlar"]:
                if not a.get("key") or not a.get("label"):
                    errs.append(f"id {c['id']} katman {k['katman']}: eksik alan {a}")
                if a["key"] in YASAK_ALANLAR:
                    errs.append(f"id {c['id']}: YASAK ALAN katalogda — {a['key']}")

    # Ortak katmanlar (2-4) sağlam mı, yasak alan sızmış mı
    for kat in ORTAK_KATMANLAR:
        for a in kat["alanlar"]:
            if not a.get("key") or not a.get("label"):
                errs.append(f"ortak katman {kat['katman']}: eksik alan {a}")
            if a["key"] in YASAK_ALANLAR:
                errs.append(f"ortak katman {kat['katman']}: YASAK ALAN — {a['key']}")
    if [k["katman"] for k in ORTAK_KATMANLAR] != [2, 3, 4]:
        errs.append("ortak katmanlar 2,3,4 olmalı")

    # 30 fps'te güvenilmez video metriği açıkça işaretlenmiş mi
    vid = next(k for k in ORTAK_KATMANLAR if k["katman"] == 3)
    if not any(a.get("guvenilir_30fps") is False for a in vid["alanlar"]):
        errs.append("video katmanında 30 fps uyarısı taşıyan metrik yok — sıçrama işaretlenmeli")

    # Ters yönlü puan sistemleri uyarı taşıyor mu (FIS, golf handikap)
    for sid in (22, 20):
        c = next(x for x in catalog if x["id"] == sid)
        note = (c["resmi_puan_sistemi"] or {}).get("not") or ""
        if "ters" not in note.lower():
            errs.append(f"id {sid}: ters yönlü puan sistemi uyarısı eksik")

    # Güveni düşük ailelerin sıralama kısıtı var mı
    for c in catalog:
        if c["aile"] in ("takim", "katilim") and not c["veri_sirasi"][0]["guven"] == "dusuk":
            errs.append(f"id {c['id']}: {c['aile']} ailesinde güven 'dusuk' olmalı")

    # Federasyon kaydi: adres varsa DOGRULANMIS olmali, yoksa uydurma sizmis demektir
    UYDURMA = {"Türkiye Spor Federasyonu", "gsb.gov.tr"}
    for c in catalog:
        f = c.get("federasyon") or {}
        if f.get("ad") in UYDURMA or f.get("web") in UYDURMA:
            errs.append(f"id {c['id']}: UYDURMA federasyon kaydi — {f}")
        if f.get("web") and not f.get("webDogrulandi"):
            errs.append(f"id {c['id']}: adres var ama dogrulanmamis — {f.get('web')}")
        if not f.get("ad") and not f.get("not"):
            errs.append(f"id {c['id']}: federasyon bilinmiyor ama aciklama notu yok")

    yasak_izleme = {"kilo", "vucut_agirligi_kg", "kalori", "yag_orani", "diyet"}
    for a in GENEL_IZLEME["alanlar"]:
        if a["key"] in yasak_izleme:
            errs.append(f"genel izleme: YASAK alan {a['key']}")
    if GENEL_IZLEME["puanaGirer"]:
        errs.append("genel izleme puana girmemeli")

    for c in catalog:
        keys = [a["key"] for a in c["veri_sirasi"][0]["alanlar"]]
        if len(keys) != len(set(keys)):
            errs.append(f"id {c['id']}: tekrar eden alan anahtarı {keys}")
        for a in c["veri_sirasi"][0]["alanlar"]:
            if a.get("kaynak") == "oneri" and a["yon"] != "bilgi":
                errs.append(f"id {c['id']}: kaynaksız öneri alanı puana giriyor — {a['key']}")
            if a["key"] in YASAK_ALANLAR:
                errs.append(f"id {c['id']}: YASAK ALAN — {a['key']}")

    return errs


def write_js(catalog):
    """
    Uygulamanın kullandığı JS modülünü ÜRET — elle düzenlenmez.
    Sadece ekranın ihtiyacı olan alanlar; JSON'un tamamı buraya gelmiyor.
    """
    slim = [{
        "id": c["id"], "icon": c["icon"], "name": c["name"], "cat": c["cat"],
        "aile": c["aile"],
        "guven": c["veri_sirasi"][0]["guven"],
        "alanlar": c["veri_sirasi"][0]["alanlar"],
        "puanSistemi": (c["resmi_puan_sistemi"] or {}).get("ad"),
        "puanNotu": (c["resmi_puan_sistemi"] or {}).get("not"),
        "uyari": c["uyari"],
        "aileAciklama": AILE_ACIKLAMA_DAL.get(c["id"]),
        "standartTest": c["standartTest"],
        "testler": c["testler"],
        "federasyon": c["federasyon"],
    } for c in catalog]

    ortak = {k["ad"]: k for k in ORTAK_KATMANLAR}
    body = (
        "// ÜRETİLMİŞ DOSYA — elle düzenlemeyin.\n"
        "// Kaynak: data/build_catalog.py  ·  yeniden üret: python data/build_catalog.py\n"
        "// İsimler SportsScreen.js'ten okunur; oradaki bir değişiklik burayı da günceller.\n\n"
        "export const AILE_ACIKLAMA = " + json.dumps(
            {k: v["aciklama"] for k, v in FAMILIES.items()}, ensure_ascii=False, indent=2) + ";\n\n"
        "// Katman 2-4 tüm dallarda ortak\n"
        "export const STANDART_TEST = " + json.dumps(ortak["standart_test"], ensure_ascii=False, indent=2) + ";\n\n"
        "export const VIDEO_OLCUM = " + json.dumps(ortak["video_olcum"], ensure_ascii=False, indent=2) + ";\n\n"
        "// Genel izleme — tüm dallarda ortak, PUANA GİRMEZ\n"
        "export const GENEL_IZLEME = " + json.dumps(GENEL_IZLEME, ensure_ascii=False, indent=2) + ";\n\n"
        "/** Seans yükü = süre (dk) × RPE (0-10). Yalnız gösterim; puana girmez. Geçersizse null. */\n"
        "export function seansYuku(dakika, rpe) {\n"
        "  const d = Number(dakika), r = Number(rpe);\n"
        "  if (!Number.isFinite(d) || !Number.isFinite(r) || d < 0 || d > 600 || r < 0 || r > 10) return null;\n"
        "  return Math.round(d * r);\n"
        "}\n\n"
        "export const ISTATISTIK_SISTEMLERI = " + json.dumps(ISTATISTIK_SISTEMLERI, ensure_ascii=False, indent=2) + ";\n\n"
        "export const SPORTS_CATALOG = " + json.dumps(slim, ensure_ascii=False, indent=2) + ";\n\n"
        "export const sporBul = (id) => SPORTS_CATALOG.find(s => s.id === id) || null;\n\n"
        "/** Dalın ortak fiziksel test alanları: tam / seçili / yok. */\n"
        "export function testAlanlari(sporId) {\n"
        "  const s = sporBul(sporId);\n"
        "  if (!s || s.standartTest === 'yok') return [];\n"
        "  if (s.standartTest === 'secili') return STANDART_TEST.alanlar.filter((a) => s.testler.includes(a.key));\n"
        "  return STANDART_TEST.alanlar;\n"
        "}\n\n"
        "/** Bir dal için giriş formunun alanları: dala özel + ortak batarya. */\n"
        "export function formAlanlari(sporId) {\n"
        "  const s = sporBul(sporId);\n"
        "  if (!s) return [];\n"
        "  const gruplar = [{ baslik: 'Resmî Sonuç', guven: s.guven, alanlar: s.alanlar }];\n"
        "  const testler = testAlanlari(sporId);\n"
        "  if (testler.length) gruplar.push({ baslik: 'Standart Test', guven: 'yuksek', alanlar: testler });\n"
        "  return gruplar;\n"
        "}\n"
    )
    OUT_JS.parent.mkdir(parents=True, exist_ok=True)
    OUT_JS.write_text(body, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true", help="üretme, mevcut dosyayı doğrula")
    args = ap.parse_args()

    sports = read_sports()
    print(f"SportsScreen.js'ten okunan dal sayısı: {len(sports)}")

    catalog = json.loads(OUT.read_text(encoding="utf-8"))["dallar"] if args.check else build(sports)
    errs = validate(catalog, sports)

    if errs:
        print(f"\n❌ {len(errs)} HATA:")
        for e in errs:
            print("  -", e)
        return 1

    print("[OK] dogrulama temiz")
    if not args.check:
        OUT.write_text(json.dumps({
            "surum": "1.0",
            "tarih": "2026-08-03",
            "ilke": "Yetenek tahmini yapılmaz, yalnızca ölçüm kaydedilir.",
            "veri_sirasi_aciklama": {
                "1_resmi_sonuc": "Federasyon/yarışma kaydı. En güçlü, doğrulanabilir.",
                "2_standart_test": "EUROFIT bataryası. 64 dalın hepsinde ortak, yaş-cinsiyet normu var.",
                "3_video_olcum": "analyzer çıktısı. Göreli — sporcunun kendi geçmişine kıyas.",
                "4_antrenor": "Öznel. Tek başına sıralama üretmez.",
                "kural": "Üst katman varsa alt katman onu ezemez.",
            },
            "aileler": {k: v["aciklama"] for k, v in FAMILIES.items()},
            "ortak_katmanlar": ORTAK_KATMANLAR,
            "yasak_alanlar": sorted(YASAK_ALANLAR),
            "istatistik_sistemleri": ISTATISTIK_SISTEMLERI,
            "dallar": catalog,
        }, ensure_ascii=False, indent=2), encoding="utf-8")
        print(f"-> {OUT.name} yazıldı ({OUT.stat().st_size // 1024} KB)")
        write_js(catalog)
        print(f"-> {OUT_JS.name} yazıldı ({OUT_JS.stat().st_size // 1024} KB)")

    # Aile dağılımı özeti
    from collections import Counter
    print("\nAile dağılımı:")
    for fam, n in Counter(c["aile"] for c in catalog).most_common():
        print(f"  {fam:10s} {n:2d} dal  ({FAMILIES[fam]['guven']} güven)")
    print(f"\nResmî puan sistemi olan: {sum(1 for c in catalog if c['resmi_puan_sistemi'])} dal")
    print(f"Özel uyarı taşıyan:     {sum(1 for c in catalog if c['uyari'])} dal")
    return 0


if __name__ == "__main__":
    sys.exit(main())
