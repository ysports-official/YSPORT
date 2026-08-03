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
      "key": "mekik_30sn",
      "label": "Mekik (30 sn)",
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
      "key": "mekik_kosu_10x5",
      "label": "10×5 m mekik koşusu",
      "birim": "saniye",
      "yon": "dusuk",
      "video": false,
      "not": "Çeviklik; kronometre veya işaretli parkur gerekir"
    },
    {
      "key": "mekik_kosu_20m",
      "label": "20 m mekik koşusu",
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
      "not": "Denge; ölçüm gürültüsü yüksek, ilk sürümde opsiyonel"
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": "ITF/ATP/WTA sıralama puanı",
    "puanNotu": "Yaş kategorisine göre ayrı tablo",
    "uyari": null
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
    "uyari": null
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
    "uyari": null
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
      }
    ],
    "puanSistemi": "World Aquatics (FINA) Points",
    "puanNotu": "P = 1000 × (Baz süre / Derece)³ — baz süre sezon başı dünya rekoru. Kısa (25m) ve uzun (50m) kulvar AYRI tablodur, karıştırma",
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
        "key": "sonuc",
        "label": "Resmî sonuç",
        "birim": "metre veya kg",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": "Sinclair katsayısı",
    "puanNotu": "Vücut ağırlığına göre normalize eder — farklı sıkletteki halterciyi karşılaştırmanın tek dürüst yolu",
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
    "uyari": null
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
      }
    ],
    "puanSistemi": "BWF sıralama puanı",
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": "ITTF sıralama puanı",
    "puanNotu": null,
    "uyari": null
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
        "yon": "bilgi"
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": "IJF Dünya Sıralama Listesi",
    "puanNotu": null,
    "uyari": null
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
        "yon": "bilgi"
      },
      {
        "key": "musabaka_sayisi",
        "label": "Müsabaka sayısı",
        "birim": "adet",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": "World Taekwondo Olimpiyat Sıralaması",
    "puanNotu": null,
    "uyari": null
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
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
        "key": "siklet_kg",
        "label": "Sıklet",
        "birim": "kg",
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
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": "WHS handikap",
    "puanNotu": "Golf handikabı DÜŞÜK olan iyi — ters yön",
    "uyari": null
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
    "uyari": "AT FAKTÖRÜ: sonucun ne kadarı biniciye ait ölçülemez. Sporcu sıralamasında kullanma."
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
      }
    ],
    "puanSistemi": "FIS puanı",
    "puanNotu": "DİKKAT: FIS puanında DÜŞÜK olan iyidir (0 = dünya rekoru seviyesi) — ters yön",
    "uyari": null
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
    "uyari": "Snowboard: alpine dalları ZAMAN, freestyle dalları HAKEM. Alt dal seçilmeden kaydetme."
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
    "uyari": null
  },
  {
    "id": 25,
    "icon": "⛸️",
    "name": "Buz Pateni",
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
    "puanSistemi": "ISU puanı",
    "puanNotu": "Hız pateni derece, artistik patinaj hakem puanı — aynı dal altında İKİ FARKLI sistem",
    "uyari": null
  },
  {
    "id": 26,
    "icon": "🏒",
    "name": "Buz Hokeyi",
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
    "uyari": "Buz hokeyi: bireysel istatistik takım gücüne aşırı bağımlı."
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
    "uyari": "Sörf yarışları heat bazlı hakem puanıdır; dalga koşulu her heat'te farklı."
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
    "uyari": "Dalış burada SCUBA/serbest dalış. Yarışma değil; sertifika seviyesi (CMAS/PADI) kaydedilir."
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
    "uyari": "Sonuç tekne sınıfına ve rüzgâr koşuluna bağlı; sınıf belirtilmeden puan anlamsız."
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
      }
    ],
    "puanSistemi": "World Athletics Scoring Tables",
    "puanNotu": "1000 puan ≈ güçlü ulusal seviye. Koşu: P=a(B-T)^c, atma/atlama: P=a(M-b)^c",
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Kriket istatistiği çok zengin ama Türkiye'de altyapı ligi yok; veri kaynağı sorunlu."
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
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Curling takım sporu; bireysel isabet yüzdesi kaydedilebilir ama takımdan ayrıştırılamaz."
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
      }
    ],
    "puanSistemi": "IBU puanı",
    "puanNotu": null,
    "uyari": null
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
    "uyari": "Vücut geliştirme hakem puanıdır, objektif ölçüm değil. Genç sporcuda ayrıca sağlık riski var."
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
    "uyari": null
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
    "uyari": null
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
    "uyari": null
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
    "uyari": null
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
    "uyari": "Tırmanma üç ayrı disiplindir (zorluk / hız / boulder). Hız objektif, diğerleri derece skalası."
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
    "uyari": null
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
    "uyari": null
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
    "uyari": "Yarışma standardı yok ve sonuç şansa çok bağlı. Sadece katılım kaydı."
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
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
    "uyari": null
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
    "uyari": null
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
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
    "uyari": "Köy oyunları (yağlı güreş, cirit) yerel kurallı. Federasyon kaydı varsa geçerli sayılır."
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
    "uyari": "Geleneksel kılıç oyunlarında ulusal puan sistemi doğrulanamadı."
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
    "uyari": "Gösteri sporlarında sıralama yapılmaz; yalnızca portföy/video."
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "E-Spor: MMR/ladder oyun içi sistemdir, doğrulanamaz. Ekran görüntüsü kanıt sayılmaz."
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
      }
    ],
    "puanSistemi": "FIDE Elo",
    "puanNotu": "Zaten normalize reyting; başka bir puana çevirme",
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": "Briç masterpoint birikimlidir — yaşla artar, yeteneği değil kıdemi ölçer."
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
      }
    ],
    "puanSistemi": null,
    "puanNotu": null,
    "uyari": null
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
        "key": "sonuc",
        "label": "Resmî sonuç",
        "birim": "metre veya kg",
        "yon": "yuksek"
      }
    ],
    "puanSistemi": "IPF GL puanı",
    "puanNotu": "Powerlifting'de ağırlık normalizasyonu; eski Wilks'in yerini aldı",
    "uyari": null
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
    "uyari": "Parkur yarışmaları hakemli; standart bir 'derece' yok."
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
    "uyari": null
  }
];

export const sporBul = (id) => SPORTS_CATALOG.find(s => s.id === id) || null;

/** Bir dal için giriş formunun alanları: dala özel + ortak batarya. */
export function formAlanlari(sporId) {
  const s = sporBul(sporId);
  if (!s) return [];
  return [
    { baslik: 'Resmî Sonuç', guven: s.guven, alanlar: s.alanlar },
    { baslik: 'Standart Test', guven: 'yuksek', alanlar: STANDART_TEST.alanlar },
  ];
}
