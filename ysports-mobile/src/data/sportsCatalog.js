// ÜRETİLMİŞ DOSYA — elle düzenlemeyin.
// Kaynak: data/build_catalog.py  ·  yeniden üret: python data/build_catalog.py
// İsimler SportsScreen.js'ten okunur; oradaki bir değişiklik burayı da günceller.

export const AILE_ACIKLAMA = {
  "zaman": "Derece saniye cinsinden, DÜŞÜK olan iyi. En objektif aile.",
  "olculen": "Mesafe/ağırlık, YÜKSEK olan iyi. Objektif, tek ölçümle kaydedilir.",
  "hakem": "Hakem puanı. Zorluk (D) ve uygulama (E) AYRI kaydedilmeli — toplanmış puan gelişimi gizler.",
  "isabet": "Hedef skoru. Objektif ama ekipman ve mesafe standardı şart.",
  "musabaka": "Dövüş müsabakası. Sonuç + SIKLET birlikte kaydedilmezse anlamsız.",
  "takim": "Takım maçı. Bireysel istatistik takım gücünden ayrıştırılamaz — en zayıf karşılaştırma tabanı.",
  "raket": "Raket sporu. Bireysel sonuç net, sıralama puanı resmî.",
  "reyting": "Reyting sistemi. Zaten kendi içinde normalize, dönüştürme gerekmez.",
  "katilim": "Yarışma verisi standart değil. Yalnızca katılım ve belge kaydı; PERFORMANS SIRALAMASI YAPILMAZ."
};

// Katman 2-4 tüm dallarda ortak
export const STANDART_TEST = {
  "katman": 2,
  "ad": "standart_test",
  "alanlar": [
    {
      "key": "durarak_uzun_atlama",
      "label": "Durarak uzun atlama",
      "birim": "cm",
      "yon": "yuksek",
      "video": true,
      "not": "Alt vücut patlayıcı gücü"
    },
    {
      "key": "dikey_sicrama",
      "label": "Dikey sıçrama",
      "birim": "cm",
      "yon": "yuksek",
      "video": true,
      "not": "240 fps yavaş çekim şart; 30 fps'te ±4 cm hata"
    },
    {
      "key": "karin_mekik_30sn",
      "label": "Karın mekiği (30 sn)",
      "birim": "adet",
      "yon": "yuksek",
      "video": true,
      "not": "Karın dayanıklılığı"
    },
    {
      "key": "sinav_60sn",
      "label": "Şınav (60 sn)",
      "birim": "adet",
      "yon": "yuksek",
      "video": true,
      "not": "Üst vücut dayanıklılığı"
    },
    {
      "key": "otur_uzan",
      "label": "Otur-uzan esneklik",
      "birim": "cm",
      "yon": "yuksek",
      "video": false,
      "not": "Cetvel gerekir, videodan ölçülemez"
    },
    {
      "key": "el_kavrama",
      "label": "El kavrama kuvveti",
      "birim": "kg",
      "yon": "yuksek",
      "video": false,
      "not": "Dinamometre gerekir"
    },
    {
      "key": "gidis_gelis_kosu_10x5",
      "label": "10×5 m gidiş-geliş koşusu",
      "birim": "saniye",
      "yon": "dusuk",
      "video": false,
      "not": "Çeviklik; kronometre veya işaretli parkur gerekir"
    },
    {
      "key": "gidis_gelis_kosu_20m",
      "label": "20 m gidiş-geliş koşusu (bip testi)",
      "birim": "seviye",
      "yon": "yuksek",
      "video": false,
      "not": "Dayanıklılık (bip testi); sesli protokol gerekir"
    },
    {
      "key": "flamingo_denge",
      "label": "Flamingo denge",
      "birim": "hata/dk",
      "yon": "dusuk",
      "video": true,
      "puanaGirer": false,
      "not": "Denge. KAYDA GEÇER, PUANA GİRMEZ — yaş bandına göre kaynaklı norm tablosu henüz yok."
    }
  ],
  "dogrulama": "antrenör gözetiminde ölçüm veya video",
  "guven": "yuksek",
  "kural": "64 dalın hepsinde ortak. Yaş-cinsiyet-olgunluk normuna göre yüzdelik verilir."
};

export const VIDEO_OLCUM = {
  "katman": 3,
  "ad": "video_olcum",
  "alanlar": [
    {
      "key": "aktif_kare_orani",
      "label": "Aktiflik oranı",
      "birim": "0-1",
      "guvenilir_30fps": true
    },
    {
      "key": "eklem_hizi",
      "label": "Ortalama eklem hızı",
      "birim": "gövde boyu/sn",
      "guvenilir_30fps": true
    },
    {
      "key": "adim_frekansi",
      "label": "Adım/tempo frekansı",
      "birim": "Hz",
      "guvenilir_30fps": true
    },
    {
      "key": "yon_degistirme",
      "label": "Yön değiştirme",
      "birim": "adet/dk",
      "guvenilir_30fps": true
    },
    {
      "key": "hareket_alani",
      "label": "Hareket alanı",
      "birim": "gövde boyu²",
      "guvenilir_30fps": true
    },
    {
      "key": "tekrar_sayisi",
      "label": "Tekrar sayısı",
      "birim": "adet",
      "guvenilir_30fps": true
    },
    {
      "key": "sicrama_yuksekligi",
      "label": "Sıçrama yüksekliği",
      "birim": "cm",
      "guvenilir_30fps": false
    }
  ],
  "dogrulama": "otomatik (analyzer)",
  "guven": "orta",
  "kural": "Yalnızca sporcunun KENDİ geçmişiyle karşılaştırılır, sporcular arası DEĞİL."
};

// Genel izleme — tüm dallarda ortak, PUANA GİRMEZ
export const GENEL_IZLEME = {
  "ad": "genel_izleme",
  "puanaGirer": false,
  "istegeBagli": true,
  "alanlar": [
    {
      "key": "uyku_suresi",
      "label": "Uyku süresi",
      "birim": "saat",
      "siklik": "gunluk",
      "min": 0,
      "max": 24
    },
    {
      "key": "antrenman_suresi",
      "label": "Antrenman süresi",
      "birim": "dakika",
      "siklik": "seans",
      "min": 0,
      "max": 600
    },
    {
      "key": "seans_rpe",
      "label": "Seans zorluğu (RPE)",
      "birim": "0-10",
      "siklik": "seans",
      "min": 0,
      "max": 10
    },
    {
      "key": "agri_bolge",
      "label": "Ağrı/sakatlık bölgesi",
      "birim": "metin",
      "siklik": "haftalik"
    },
    {
      "key": "agri_siddet",
      "label": "Ağrı şiddeti",
      "birim": "0-10",
      "siklik": "haftalik",
      "min": 0,
      "max": 10
    },
    {
      "key": "dinlenik_nabiz",
      "label": "Dinlenik nabız (isteğe bağlı)",
      "birim": "atım/dk",
      "siklik": "gunluk",
      "min": 20,
      "max": 220
    }
  ],
  "uyarilar": [
    "Bu kayıtlar puana girmez ve kimseyle karşılaştırılmaz; yalnız kendi gidişatını görmen içindir.",
    "Beslenme, kalori ve kilo verisi istenmez.",
    "Ağrı birkaç gün sürüyor ya da artıyorsa antrenörüne ve bir sağlık uzmanına söyle.",
    "18 yaş altında bu kayıtlar veli onayıyla tutulur ve sponsora gösterilmez."
  ]
};

/** Seans yükü = süre (dk) × RPE (0-10). Yalnız gösterim; puana girmez. Geçersizse null. */
export function seansYuku(dakika, rpe) {
  const d = Number(dakika), r = Number(rpe);
  if (!Number.isFinite(d) || !Number.isFinite(r) || d < 0 || d > 600 || r < 0 || r > 10) return null;
  return Math.round(d * r);
}

export const ISTATISTIK_SISTEMLERI = {
  "sbs": {
    "ad": "Spor Bilgi Sistemi (SBS/SPORİZ)",
    "web": "spor.gsb.gov.tr",
    "giris": "e-Devlet şifresi",
    "icerik": "Sporcu kimliği, lisans, kulüp, katıldığı müsabakalar, ceza bilgisi",
    "api": null,
    "not": "Lisans ve özgeçmiş sorgusu e-Devlet üzerinden yapılıyor. Üçüncü taraf entegrasyonu için açık API doğrulanamadı — sporcu belgesini KENDİSİ yükler."
  },
  "okulsportal": {
    "ad": "Okul Sporları Portalı",
    "web": "okulsportal.gsb.gov.tr",
    "giris": "e-Devlet (okul yöneticisi)",
    "icerik": "Okul sporları başvuru, lisans, esame listesi",
    "api": null,
    "not": "Öğrenci lisansını okul yöneticisi açıyor — veri sahibi okul, sporcu değil. B2B giriş kapısı beden eğitimi öğretmeni."
  },
  "tff": {
    "ad": "TFF Futbolcu Lisans Sorgulama",
    "web": "tff.org",
    "giris": "Açık sorgu",
    "icerik": "Futbolcu lisans ve kulüp bilgisi",
    "api": null,
    "not": "TFF, SBS'den AYRI çalışıyor; kendi sistemi var."
  }
};

export const SPORTS_CATALOG = [
  {
    "id": 1,
    "icon": "⚽",
    "name": "Futbol",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "gol",
        "label": "Gol",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "asist",
        "label": "Asist",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "ayak",
        "label": "Kullandığı ayak",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Futbol Federasyonu",
      "web": "tff.org",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 2,
    "icon": "🏀",
    "name": "Basketbol",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "sayi",
        "label": "Sayı",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "ribaund",
        "label": "Ribaund",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "asist",
        "label": "Asist",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "top_calma",
        "label": "Top çalma",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "blok",
        "label": "Blok",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Basketbol Federasyonu",
      "web": "tbf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 3,
    "icon": "🏐",
    "name": "Voleybol",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "smac",
        "label": "Smaç sayısı",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "blok",
        "label": "Blok",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "servis_sayisi",
        "label": "Servis sayısı",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Voleybol Federasyonu",
      "web": "tvf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 4,
    "icon": "🎾",
    "name": "Tenis",
    "cat": "Bireysel",
    "aile": "raket",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siralama_puani",
        "label": "Sıralama puanı",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "mac_turu",
        "label": "Tekler / çiftler",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "ITF/ATP/WTA sıralama puanı",
    "puanNotu": "Yaş kategorisine göre ayrı tablo",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Tenis Federasyonu",
      "web": "ttf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 5,
    "icon": "🥊",
    "name": "Boks",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "yas_grubu",
        "label": "Yaş grubu",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "bitis_yontemi",
        "label": "Kazanma yöntemi (puan/RSC/nakavt)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Boks Federasyonu",
      "web": "turkboks.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 6,
    "icon": "🤼",
    "name": "Güreş",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "stil",
        "label": "Stil (serbest/greko/kadın)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "kazanma_turu",
        "label": "Kazanma türü (tuş/teknik üstünlük/sayı)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "teknik_puan",
        "label": "Teknik puan",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Güreş Federasyonu",
      "web": "tgf.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 7,
    "icon": "🏊",
    "name": "Yüzme",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "kulvar",
        "label": "Kulvar (25 m / 50 m)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "stil",
        "label": "Stil",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "elektronik_skorbord",
        "label": "Elektronik skorbord (evet/hayır)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "resmi_puan",
        "label": "World Aquatics puanı (belgeden)",
        "birim": "puan",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "World Aquatics (FINA) Points",
    "puanNotu": "P = 1000 × (Baz süre / Derece)³ — baz süre sezon başı dünya rekoru. Kısa (25m) ve uzun (50m) kulvar AYRI tablodur, karıştırma",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Yüzme Federasyonu",
      "web": "tyf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 8,
    "icon": "🚴",
    "name": "Bisiklet",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ort_hiz_kmh",
        "label": "Ortalama hız",
        "birim": "km/s",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "ort_watt",
        "label": "Ortalama güç",
        "birim": "watt",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "watt_kg",
        "label": "Güç/ağırlık",
        "birim": "watt/kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Bisiklet Federasyonu",
      "web": "bisiklet.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 9,
    "icon": "🏋️",
    "name": "Halter",
    "cat": "Bireysel",
    "aile": "olculen",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "koparma_kg",
        "label": "Koparma",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "silkme_kg",
        "label": "Silkme",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "toplam_kg",
        "label": "Toplam",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "vucut_agirligi_kg",
        "label": "Vücut ağırlığı",
        "birim": "kg",
        "yon": "bilgi",
        "kaynak": "federasyon",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      }
    ],
    "puanSistemi": "Sinclair katsayısı",
    "puanNotu": "Farklı sıkletleri karşılaştırmak için kullanılır. Güncel katsayılar doğrulanmadığı için uygulama HESAPLAMAZ; puanı resmî belgeden gir.",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Halter Federasyonu",
      "web": "halter.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 10,
    "icon": "🤸",
    "name": "Cimnastik",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "alet",
        "label": "Alet (yer, halka, atlama…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ceza",
        "label": "Ceza",
        "birim": "puan",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Cimnastik Federasyonu",
      "web": "tcf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 11,
    "icon": "⛹️",
    "name": "Su Topu",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "secili",
    "testler": [
      "dikey_sicrama",
      "el_kavrama"
    ],
    "federasyon": {
      "ad": "Türkiye Sutopu Federasyonu",
      "web": "sutopu.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 12,
    "icon": "🏸",
    "name": "Badminton",
    "cat": "Bireysel",
    "aile": "raket",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siralama_puani",
        "label": "Sıralama puanı",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "mac_turu",
        "label": "Tekler / çiftler / karışık",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "BWF sıralama puanı",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Badminton Federasyonu",
      "web": "badminton.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 13,
    "icon": "🏓",
    "name": "Masa Tenisi",
    "cat": "Bireysel",
    "aile": "raket",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siralama_puani",
        "label": "Sıralama puanı",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "mac_turu",
        "label": "Tekler / çiftler / karışık / takım",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "ITTF sıralama puanı",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Masa Tenisi Federasyonu",
      "web": "tmtf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 14,
    "icon": "🥋",
    "name": "Judo",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "kazanma_turu",
        "label": "Kazanma türü (ippon/waza-ari)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "IJF Dünya Sıralama Listesi",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Judo Federasyonu",
      "web": "judo.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 15,
    "icon": "🥋",
    "name": "Taekwondo",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "kusak",
        "label": "Kuşak",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "World Taekwondo Olimpiyat Sıralaması",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Taekwondo Federasyonu",
      "web": "turkiyetaekwondofed.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 16,
    "icon": "🥋",
    "name": "Karate",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "kusak",
        "label": "Kuşak",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "kata_puani",
        "label": "Kata puanı (hakem)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Karate Federasyonu",
      "web": "karate.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 17,
    "icon": "🏹",
    "name": "Okçuluk",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "yay_turu",
        "label": "Yay türü (klasik/makaralı/barebow)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "mesafe_m",
        "label": "Mesafe",
        "birim": "metre",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "x_sayisi",
        "label": "X sayısı",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "on_arti_x",
        "label": "10+X sayısı",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "secili",
    "testler": [
      "el_kavrama",
      "otur_uzan",
      "flamingo_denge"
    ],
    "federasyon": {
      "ad": "Türkiye Okçuluk Federasyonu",
      "web": "okculuk.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 18,
    "icon": "🤺",
    "name": "Eskrim",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "silah",
        "label": "Silah (epe/flöre/kılıç)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "kategori",
        "label": "Kategori",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "eleme_turu",
        "label": "Direkt eleme: ulaşılan tablo",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Eskrim Federasyonu",
      "web": "eskrim.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 19,
    "icon": "🎳",
    "name": "Bowling",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "seri_toplami",
        "label": "Seri toplamı",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "en_yuksek_oyun",
        "label": "En yüksek oyun",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "ortalama",
        "label": "Oyun ortalaması",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "secili",
    "testler": [
      "el_kavrama",
      "otur_uzan",
      "flamingo_denge"
    ],
    "federasyon": {
      "ad": "Türkiye Bocce Bowling ve Dart Federasyonu",
      "web": "tbbdf.gov.tr",
      "webDogrulandi": true,
      "not": "Bowling, Bocce ve Dart aynı federasyon çatısı altında"
    }
  },
  {
    "id": 20,
    "icon": "🏌️",
    "name": "Golf",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "par_farki",
        "label": "Par'a göre (+/-)",
        "birim": "vuruş",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "handikap_indeksi",
        "label": "Handikap indeksi (düşük iyi)",
        "birim": "puan",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "fairway_yuzde",
        "label": "Fairway isabeti",
        "birim": "%",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "gir_yuzde",
        "label": "Green in regulation",
        "birim": "%",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "putt_sayisi",
        "label": "Putt sayısı",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": "WHS handikap",
    "puanNotu": "Golf handikabı DÜŞÜK olan iyi — ters yön",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "secili",
    "testler": [
      "dikey_sicrama",
      "el_kavrama",
      "otur_uzan"
    ],
    "federasyon": {
      "ad": "Türkiye Golf Federasyonu",
      "web": "tgf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 21,
    "icon": "🏇",
    "name": "Binicilik",
    "cat": "Bireysel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "AT FAKTÖRÜ: sonucun ne kadarı biniciye ait ölçülemez. Sporcu sıralamasında kullanma.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Binicilik Federasyonu",
      "web": "binicilik.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 22,
    "icon": "⛷️",
    "name": "Kayak",
    "cat": "Kış",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "atlama_mesafe_m",
        "label": "Atlama mesafesi",
        "birim": "metre",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "stil_puani",
        "label": "Stil puanı (hakem)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "resmi_puan",
        "label": "FIS puanı (belgeden; düşük iyi)",
        "birim": "puan",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "FIS puanı",
    "puanNotu": "DİKKAT: FIS puanında DÜŞÜK olan iyidir (0 = dünya rekoru seviyesi) — ters yön",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kayak Federasyonu",
      "web": "tkf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 23,
    "icon": "🏂",
    "name": "Snowboard",
    "cat": "Kış",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Snowboard: alpine dalları ZAMAN, freestyle dalları HAKEM. Alt dal seçilmeden kaydetme.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kayak Federasyonu",
      "web": "tkf.org.tr",
      "webDogrulandi": true,
      "not": "Snowboard, Kayak Federasyonu çatısı altında"
    }
  },
  {
    "id": 24,
    "icon": "🛷",
    "name": "Kızak",
    "cat": "Kış",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": null,
      "web": null,
      "webDogrulandi": false,
      "not": "Resmî federasyon listesinde ayrı bir kızak federasyonu yok (3 Eyl 2026 kontrolü); Kayak Federasyonu bünyesinde olabilir — teyit edilmedi"
    }
  },
  {
    "id": 25,
    "icon": "⛸️",
    "name": "Buz Pateni (Sürat)",
    "cat": "Kış",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "dusme_dq",
        "label": "Düşme / diskalifiye",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "ISU sürat pateni sıralaması",
    "puanNotu": "Derece esas; artistik patinaj ayrı dal (76)",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Buz Pateni Federasyonu",
      "web": "buzpateni.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 26,
    "icon": "🏒",
    "name": "Buz Hokeyi",
    "cat": "Kış",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "gol",
        "label": "Gol",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "asist",
        "label": "Asist",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "ceza_dk",
        "label": "Ceza dakikası",
        "birim": "dakika",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Buz hokeyi: bireysel istatistik takım gücüne aşırı bağımlı.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Buz Hokeyi Federasyonu",
      "web": "www.tbhf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 27,
    "icon": "🚣",
    "name": "Kürek",
    "cat": "Su",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "tekne_sinifi",
        "label": "Tekne sınıfı (1x, 2-, 4x…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ergo_2000m_sn",
        "label": "Ergometre 2000 m",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "ort_watt",
        "label": "Ergometre ortalama güç",
        "birim": "watt",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "watt_kg",
        "label": "Güç/ağırlık",
        "birim": "watt/kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "vucut_agirligi_kg",
        "label": "Vücut ağırlığı",
        "birim": "kg",
        "yon": "bilgi",
        "kaynak": "federasyon",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kürek Federasyonu",
      "web": "tkf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 28,
    "icon": "🏄",
    "name": "Sörf",
    "cat": "Su",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Sörf yarışları heat bazlı hakem puanıdır; dalga koşulu her heat'te farklı.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": null,
      "web": null,
      "webDogrulandi": false,
      "not": "Resmî federasyon listesinde ayrı bir sörf federasyonu yok (3 Eyl 2026 kontrolü); rüzgâr sörfü Yelken Federasyonu bünyesinde olabilir — teyit edilmedi"
    }
  },
  {
    "id": 29,
    "icon": "🤿",
    "name": "Dalış",
    "cat": "Su",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Dalış burada SCUBA/serbest dalış. Yarışma değil; sertifika seviyesi (CMAS/PADI) kaydedilir.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Sualtı Sporları Federasyonu",
      "web": "tssf.gov.tr",
      "webDogrulandi": true,
      "not": "Yarışma dalı değil; sertifika seviyesi kaydedilir"
    }
  },
  {
    "id": 30,
    "icon": "🚤",
    "name": "Yelken",
    "cat": "Su",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Sonuç tekne sınıfına ve rüzgâr koşuluna bağlı; sınıf belirtilmeden puan anlamsız.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Yelken Federasyonu",
      "web": "tyf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 31,
    "icon": "🏃",
    "name": "Atletizm",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "brans",
        "label": "Branş (100 m, uzun atlama…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ruzgar_ms",
        "label": "Rüzgâr",
        "birim": "m/sn",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "alet_agirligi",
        "label": "Alet ağırlığı (atmalarda)",
        "birim": "kg",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "resmi_puan",
        "label": "World Athletics puanı (belgeden)",
        "birim": "puan",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "World Athletics Scoring Tables",
    "puanNotu": "1000 puan ≈ güçlü ulusal seviye. Koşu: P=a(B-T)^c, atma/atlama: P=a(M-b)^c",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Atletizm Federasyonu",
      "web": "taf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 32,
    "icon": "🤾",
    "name": "Hentbol",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "gol",
        "label": "Gol",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "atis",
        "label": "Atış",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      },
      {
        "key": "kurtaris",
        "label": "Kurtarış (kaleci)",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Hentbol Federasyonu",
      "web": "thf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 33,
    "icon": "🏑",
    "name": "Hokey",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "gol",
        "label": "Gol",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "oneri"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Hokey Federasyonu",
      "web": "turkhokey.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 34,
    "icon": "🏏",
    "name": "Kriket",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "kosu_run",
        "label": "Koşu (run)",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "out",
        "label": "Out",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Kriket istatistiği çok zengin ama Türkiye'de altyapı ligi yok; veri kaynağı sorunlu.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Gelişmekte Olan Spor Branşları Federasyonu",
      "web": "gosbf.org.tr",
      "webDogrulandi": true,
      "not": "Kriketin Türkiye'de ayrı federasyonu yok"
    }
  },
  {
    "id": 35,
    "icon": "🥏",
    "name": "Frizbi",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Gelişmekte Olan Spor Branşları Federasyonu",
      "web": "gosbf.org.tr",
      "webDogrulandi": true,
      "not": "Frizbinin Türkiye'de ayrı federasyonu yok"
    }
  },
  {
    "id": 36,
    "icon": "🪃",
    "name": "Ragbi",
    "cat": "Takım",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "sayi_try",
        "label": "Sayı (try vb.)",
        "birim": "adet",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "cmj_cm",
        "label": "Karşı hareket sıçraması (CMJ)",
        "birim": "cm",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "sprint_10m",
        "label": "10 m sürat",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "sprint_40m",
        "label": "40 m sürat",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "yoyo_irt1",
        "label": "Yo-Yo IRT-1",
        "birim": "seviye",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "illinois_sn",
        "label": "Illinois çeviklik",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Ragbi Federasyonu",
      "web": "ragbi.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 37,
    "icon": "🥌",
    "name": "Curling",
    "cat": "Kış",
    "aile": "takim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "mac_sayisi",
        "label": "Oynanan maç",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "dakika",
        "label": "Sahada geçen süre",
        "birim": "dakika",
        "yon": "yuksek"
      },
      {
        "key": "pozisyon",
        "label": "Mevki",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "hiz_kontrol",
        "label": "Hız kontrol testi",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "cizgi_kontrol",
        "label": "Lazerli çizgi kontrol testi",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "dolly_draw",
        "label": "Dolly-Draw atışları",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "take_out",
        "label": "Take-out atışları",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "peel",
        "label": "Peel atışları",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Curling takım sporu; bireysel isabet yüzdesi kaydedilebilir ama takımdan ayrıştırılamaz.",
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Curling Federasyonu",
      "web": "curling.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 38,
    "icon": "🎿",
    "name": "Biatlon",
    "cat": "Kış",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      },
      {
        "key": "atis_isabeti",
        "label": "Atış isabeti",
        "birim": "%",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "ceza_turu",
        "label": "Ceza turu",
        "birim": "adet",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "IBU puanı",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kayak Federasyonu",
      "web": "tkf.org.tr",
      "webDogrulandi": true,
      "not": "Biatlon, Kayak Federasyonu çatısı altında"
    }
  },
  {
    "id": 39,
    "icon": "🏋️",
    "name": "Vücut Geliştirme",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Vücut geliştirme hakem puanıdır, objektif ölçüm değil. Genç sporcuda ayrıca sağlık riski var.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Vücut Geliştirme, Fitness ve Bilek Güreşi Federasyonu",
      "web": "tvgfbf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 40,
    "icon": "🤼",
    "name": "Serbest Güreş",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "kazanma_turu",
        "label": "Kazanma türü (tuş/teknik üstünlük/sayı)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "teknik_puan",
        "label": "Teknik puan",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Güreş Federasyonu",
      "web": "tgf.tr",
      "webDogrulandi": true,
      "not": "Serbest güreş, Güreş Federasyonu'nun stili"
    }
  },
  {
    "id": 41,
    "icon": "🤼",
    "name": "Grekoromen Güreş",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "kazanma_turu",
        "label": "Kazanma türü (tuş/teknik üstünlük/sayı)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "teknik_puan",
        "label": "Teknik puan",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Güreş Federasyonu",
      "web": "tgf.tr",
      "webDogrulandi": true,
      "not": "Grekoromen, Güreş Federasyonu'nun stili"
    }
  },
  {
    "id": 42,
    "icon": "🥊",
    "name": "Kickboks",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "bitis_yontemi",
        "label": "Kazanma yöntemi",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kick Boks Federasyonu",
      "web": "kickboks.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 43,
    "icon": "🥋",
    "name": "MMA",
    "cat": "Dövüş",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "bitis_yontemi",
        "label": "Bitiriş (teslim/TKO/karar)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": null,
      "web": null,
      "webDogrulandi": false,
      "not": "Resmî federasyon listesinde MMA yok (3 Eyl 2026 kontrolü); Kick Boks Federasyonu bünyesinde branş olabilir — teyit edilmedi"
    }
  },
  {
    "id": 44,
    "icon": "🧗",
    "name": "Tırmanma",
    "cat": "Bireysel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Tırmanma üç ayrı disiplindir (zorluk / hız / boulder). Hız objektif, diğerleri derece skalası.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Dağcılık Federasyonu",
      "web": "tdf.tr",
      "webDogrulandi": true,
      "not": "Spor tırmanış, Dağcılık Federasyonu çatısı altında"
    }
  },
  {
    "id": 45,
    "icon": "🚵",
    "name": "Dağ Bisikleti",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Bisiklet Federasyonu",
      "web": "bisiklet.gov.tr",
      "webDogrulandi": true,
      "not": "Dağ bisikleti, Bisiklet Federasyonu dalı"
    }
  },
  {
    "id": 46,
    "icon": "🤽",
    "name": "Kano",
    "cat": "Su",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kano Federasyonu",
      "web": "kano.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 47,
    "icon": "🎣",
    "name": "Olta Balıkçılığı",
    "cat": "Bireysel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Yarışma standardı yok ve sonuç şansa çok bağlı. Sadece katılım kaydı.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Sualtı Sporları Federasyonu",
      "web": "tssf.gov.tr",
      "webDogrulandi": true,
      "not": "Sportif olta balıkçılığı doğrulanamadı"
    }
  },
  {
    "id": 48,
    "icon": "🏊",
    "name": "Açık Su Yüzme",
    "cat": "Su",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": "World Aquatics Points",
    "puanNotu": "Açık suda standart mesafe/koşul yok; puan yalnızca havuz dereceleri için geçerli",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Yüzme Federasyonu",
      "web": "tyf.gov.tr",
      "webDogrulandi": true,
      "not": "Açık su yüzme, Yüzme Federasyonu dalı"
    }
  },
  {
    "id": 49,
    "icon": "🤸",
    "name": "Ritmik Jimnastik",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "alet",
        "label": "Alet (top, çember, kurdele…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "a_puani",
        "label": "Artistik puan (A)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "ceza",
        "label": "Ceza",
        "birim": "puan",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Cimnastik Federasyonu",
      "web": "tcf.gov.tr",
      "webDogrulandi": true,
      "not": "Ritmik cimnastik, Cimnastik Federasyonu dalı"
    }
  },
  {
    "id": 50,
    "icon": "🤸",
    "name": "Trampolin",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Cimnastik Federasyonu",
      "web": "tcf.gov.tr",
      "webDogrulandi": true,
      "not": "Trampolin, Cimnastik Federasyonu dalı"
    }
  },
  {
    "id": 51,
    "icon": "🚶",
    "name": "Yürüyüş",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": "World Athletics Scoring Tables",
    "puanNotu": "Yürüyüş branşları tabloda mevcut",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Atletizm Federasyonu",
      "web": "taf.org.tr",
      "webDogrulandi": true,
      "not": "Yürüyüş, Atletizm Federasyonu dalı"
    }
  },
  {
    "id": 52,
    "icon": "🏃",
    "name": "Kros",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": "World Athletics Scoring Tables",
    "puanNotu": "Kros için doğrudan tablo yok; eşdeğer mesafe koşusuyla yaklaşık",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Atletizm Federasyonu",
      "web": "taf.org.tr",
      "webDogrulandi": true,
      "not": "Kros, Atletizm Federasyonu dalı"
    }
  },
  {
    "id": 53,
    "icon": "🎯",
    "name": "Atıcılık",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ic_onluk",
        "label": "İç onluk (X)",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "secili",
    "testler": [
      "el_kavrama",
      "otur_uzan",
      "flamingo_denge"
    ],
    "federasyon": {
      "ad": "Türkiye Atıcılık Federasyonu",
      "web": "taf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 54,
    "icon": "🏹",
    "name": "Köy Oyunları",
    "cat": "Geleneksel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Köy oyunları (yağlı güreş, cirit) yerel kurallı. Federasyon kaydı varsa geçerli sayılır.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Geleneksel Spor Dalları Federasyonu",
      "web": "gsdf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 55,
    "icon": "🤺",
    "name": "Kılıç Oyunları",
    "cat": "Geleneksel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Geleneksel kılıç oyunlarında ulusal puan sistemi doğrulanamadı.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Geleneksel Spor Dalları Federasyonu",
      "web": "gsdf.gov.tr",
      "webDogrulandi": true,
      "not": "Kılıç oyunları için ulusal puan sistemi doğrulanamadı"
    }
  },
  {
    "id": 56,
    "icon": "🎭",
    "name": "Gösteri Sporları",
    "cat": "Diğer",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Gösteri sporlarında sıralama yapılmaz; yalnızca portföy/video.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Gelişmekte Olan Spor Branşları Federasyonu",
      "web": "gosbf.org.tr",
      "webDogrulandi": true,
      "not": "Gösteri sporlarının federasyon karşılığı belirsiz"
    }
  },
  {
    "id": 57,
    "icon": "🎮",
    "name": "E-Spor",
    "cat": "Dijital",
    "aile": "reyting",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "reyting",
        "label": "Reyting",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "partiler",
        "label": "Oynanan parti/maç",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "oyun_adi",
        "label": "Oyun",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "galibiyet_orani",
        "label": "Galibiyet oranı",
        "birim": "%",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "E-Spor: MMR/ladder oyun içi sistemdir, doğrulanamaz. Ekran görüntüsü kanıt sayılmaz.",
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Espor Federasyonu",
      "web": "tesfed.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 58,
    "icon": "🧠",
    "name": "Satranç",
    "cat": "Zihinsel",
    "aile": "reyting",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "reyting",
        "label": "Reyting",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "partiler",
        "label": "Oynanan parti/maç",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "ukd",
        "label": "UKD",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "unvan",
        "label": "FIDE unvanı",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "rapid_elo",
        "label": "Rapid ELO",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "blitz_elo",
        "label": "Blitz ELO",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "FIDE Elo",
    "puanNotu": "Zaten normalize reyting; başka bir puana çevirme",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Satranç Federasyonu",
      "web": "tsf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 59,
    "icon": "🃏",
    "name": "Briç",
    "cat": "Zihinsel",
    "aile": "reyting",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "reyting",
        "label": "Reyting",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "partiler",
        "label": "Oynanan parti/maç",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "masterpoint",
        "label": "Masterpoint",
        "birim": "puan",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "yuzde_skoru",
        "label": "İkili yüzde skoru",
        "birim": "%",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "kategori",
        "label": "Kategori (açık/kadın/genç…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Briç masterpoint birikimlidir — yaşla artar, yeteneği değil kıdemi ölçer.",
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Briç Federasyonu",
      "web": "tbricfed.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 60,
    "icon": "🎱",
    "name": "Bilardo",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "ortalama_ga",
        "label": "Genel ortalama (sayı/vuruş)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "en_yuksek_seri",
        "label": "En yüksek seri",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Bilardo Federasyonu",
      "web": "bilardo.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 61,
    "icon": "🎯",
    "name": "Dart",
    "cat": "Bireysel",
    "aile": "isabet",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "skor",
        "label": "Seri/tur skoru",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "atis_sayisi",
        "label": "Atış/tur sayısı",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "oyun_turu",
        "label": "Oyun türü (501/Cricket…)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "uc_ok_ortalama",
        "label": "3 ok ortalaması",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "checkout_yuzde",
        "label": "Checkout yüzdesi",
        "birim": "%",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "yuz_seksen",
        "label": "180 sayısı",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Bocce Bowling ve Dart Federasyonu",
      "web": "tbbdf.gov.tr",
      "webDogrulandi": true,
      "not": "Dart, Bocce Bowling Dart Federasyonu çatısı altında"
    }
  },
  {
    "id": 62,
    "icon": "🏋️",
    "name": "Powerlifting",
    "cat": "Bireysel",
    "aile": "olculen",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "squat_kg",
        "label": "Squat",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "bench_kg",
        "label": "Bench press",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "deadlift_kg",
        "label": "Deadlift",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "toplam_kg",
        "label": "Toplam",
        "birim": "kg",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "ekipman",
        "label": "Classic / Equipped",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "vucut_agirligi_kg",
        "label": "Vücut ağırlığı",
        "birim": "kg",
        "yon": "bilgi",
        "kaynak": "federasyon",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      }
    ],
    "puanSistemi": "IPF GL puanı",
    "puanNotu": "Ağırlık normalizasyonu. Güncel katsayılar doğrulanmadığı için uygulama HESAPLAMAZ; puanı resmî belgeden gir.",
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": null,
      "web": null,
      "webDogrulandi": false,
      "not": "Resmî federasyon listesinde powerlifting yok (3 Eyl 2026 kontrolü); IPF üyesi bağımsız dernek (TPSSF) var ama devlet federasyonu değil"
    }
  },
  {
    "id": 63,
    "icon": "🤸",
    "name": "Parkur",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Parkur yarışmaları hakemli; standart bir 'derece' yok.",
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Gelişmekte Olan Spor Branşları Federasyonu",
      "web": "gosbf.org.tr",
      "webDogrulandi": true,
      "not": "Parkurun federasyon karşılığı belirsiz"
    }
  },
  {
    "id": 64,
    "icon": "🏊",
    "name": "Triatlon",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": "World Triathlon puanı",
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Triatlon Federasyonu",
      "web": "triatlon.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 65,
    "icon": "💃",
    "name": "Dans Sporları",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Dans Sporları Federasyonu",
      "web": "tdsf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 66,
    "icon": "🪗",
    "name": "Halk Oyunları",
    "cat": "Takım",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Halk Oyunları Federasyonu",
      "web": "thof.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 67,
    "icon": "🪂",
    "name": "Hava Sporları",
    "cat": "Bireysel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Hava Sporları Federasyonu",
      "web": "thsf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 68,
    "icon": "🛹",
    "name": "Kaykay",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Kaykay Federasyonu",
      "web": "kaykay.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 69,
    "icon": "🎽",
    "name": "Modern Pentatlon",
    "cat": "Bireysel",
    "aile": "olculen",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "toplam_puan",
        "label": "Toplam puan (federasyon)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "eskrim_galibiyet",
        "label": "Eskrim galibiyeti",
        "birim": "adet",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "yuzme_sn",
        "label": "Yüzme süresi",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "engel_sn",
        "label": "Engel süresi",
        "birim": "saniye",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "laser_run_sira",
        "label": "Laser-Run bitiş sırası",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      },
      {
        "key": "binicilik_puani",
        "label": "Binicilik puanı",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Modern Pentatlon Federasyonu",
      "web": "tmpf.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 70,
    "icon": "🥊",
    "name": "Muay Thai",
    "cat": "Bireysel",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
        "yon": "bilgi",
        "uyari": "18 yaş altında kilo takibi yalnız antrenör/sağlık personeli ve veli bilgisiyle yapılır; kilo verme hedefi konmaz."
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "disiplin",
        "label": "Disiplin",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "bitis_yontemi",
        "label": "Kazanma yöntemi",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "derece_sira",
        "label": "Turnuva/şampiyona derecesi",
        "birim": "sıra",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Muay Thai Federasyonu",
      "web": "muaythai.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 71,
    "icon": "🧭",
    "name": "Oryantiring",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Oryantiring Federasyonu",
      "web": "oryantiring.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 72,
    "icon": "🏎️",
    "name": "Otomobil Sporları",
    "cat": "Bireysel",
    "aile": "zaman",
    "guven": "yuksek",
    "alanlar": [
      {
        "key": "derece_sn",
        "label": "Resmî derece",
        "birim": "saniye",
        "yon": "dusuk"
      },
      {
        "key": "mesafe_m",
        "label": "Yarış mesafesi",
        "birim": "metre",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "yok",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Otomobil Sporları Federasyonu",
      "web": "tosfed.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 73,
    "icon": "🐉",
    "name": "Wushu KungFu",
    "cat": "Bireysel",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "d_puani",
        "label": "Zorluk puanı (D)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "e_puani",
        "label": "Uygulama puanı (E)",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "toplam",
        "label": "Toplam puan",
        "birim": "puan",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Wushu KungFu Federasyonu",
      "web": "twkf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 74,
    "icon": "🤼",
    "name": "Geleneksel Güreşler",
    "cat": "Bireysel",
    "aile": "musabaka",
    "guven": "orta",
    "alanlar": [
      {
        "key": "galibiyet",
        "label": "Galibiyet",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "maglubiyet",
        "label": "Mağlubiyet",
        "birim": "adet",
        "yon": "bilgi"
      },
      {
        "key": "kategori",
        "label": "Kategori (sıklet/boy)",
        "birim": "metin",
        "yon": "bilgi"
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Geleneksel Güreşler Federasyonu",
      "web": "tggf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 75,
    "icon": "🐎",
    "name": "Geleneksel Atlı Sporlar",
    "cat": "Bireysel",
    "aile": "katilim",
    "guven": "dusuk",
    "alanlar": [
      {
        "key": "etkinlik_sayisi",
        "label": "Katıldığı etkinlik",
        "birim": "adet",
        "yon": "yuksek"
      },
      {
        "key": "belge",
        "label": "Belge/sertifika",
        "birim": "metin",
        "yon": "bilgi"
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null,
    "aileAciklama": null,
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Geleneksel Atlı Spor Dalları Federasyonu",
      "web": "tgasdf.gov.tr",
      "webDogrulandi": true,
      "not": null
    }
  },
  {
    "id": 76,
    "icon": "⛸️",
    "name": "Buz Pateni (Artistik)",
    "cat": "Kış",
    "aile": "hakem",
    "guven": "orta",
    "alanlar": [
      {
        "key": "toplam",
        "label": "Toplam segment puanı",
        "birim": "puan",
        "yon": "yuksek"
      },
      {
        "key": "tes",
        "label": "Teknik puan (TES)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "pcs",
        "label": "Program bileşenleri (PCS)",
        "birim": "puan",
        "yon": "yuksek",
        "kaynak": "federasyon"
      },
      {
        "key": "segment",
        "label": "Segment (kısa program / serbest)",
        "birim": "metin",
        "yon": "bilgi",
        "kaynak": "federasyon"
      },
      {
        "key": "dusus_sayisi",
        "label": "Düşüş sayısı",
        "birim": "adet",
        "yon": "dusuk",
        "kaynak": "federasyon"
      }
    ],
    "puanSistemi": "ISU Judging System",
    "puanNotu": "TES (teknik) + PCS (program bileşenleri); puanı hakem verir, uygulama hesaplamaz",
    "uyari": null,
    "aileAciklama": "Hakem puanı. Teknik puan (TES) ve program bileşenleri (PCS) AYRI kaydedilmeli — toplanmış puan gelişimi gizler.",
    "standartTest": "tam",
    "testler": [],
    "federasyon": {
      "ad": "Türkiye Buz Pateni Federasyonu",
      "web": "buzpateni.org.tr",
      "webDogrulandi": true,
      "not": null
    }
  }
];

export const sporBul = (id) => SPORTS_CATALOG.find(s => s.id === id) || null;

/** Dalın ortak fiziksel test alanları: tam / seçili / yok. */
export function testAlanlari(sporId) {
  const s = sporBul(sporId);
  if (!s || s.standartTest === 'yok') return [];
  if (s.standartTest === 'secili') return STANDART_TEST.alanlar.filter((a) => s.testler.includes(a.key));
  return STANDART_TEST.alanlar;
}

/** Bir dal için giriş formunun alanları: dala özel + ortak batarya. */
export function formAlanlari(sporId) {
  const s = sporBul(sporId);
  if (!s) return [];
  const gruplar = [{ baslik: 'Resmî Sonuç', guven: s.guven, alanlar: s.alanlar }];
  const testler = testAlanlari(sporId);
  if (testler.length) gruplar.push({ baslik: 'Standart Test', guven: 'yuksek', alanlar: testler });
  return gruplar;
}
