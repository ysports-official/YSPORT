"""
Y SPORTS — hukuki metinleri uygulamaya üretir.

    python build_legal.py            # üret + doğrula
    python build_legal.py --check    # sadece doğrula

NEDEN ÜRETİCİ: metinler iki yerde durursa (belge + kod) biri güncellenip
diğeri unutulur; kullanıcı EKRANDA GÖRDÜĞÜNDEN BAŞKA bir metni kabul etmiş olur.
Tek kaynak legal/*.md.

SÜRÜM = içerik özetinin ilk 8 hanesi. Metin bir harf değişse sürüm değişir,
ConsentService eski onayı geçersiz sayar ve kullanıcıdan YENİDEN onay ister.
Elle sürüm numarası girmek unutulur; özet unutulmaz.
"""
import argparse
import hashlib
import pathlib
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "ysports-mobile" / "src" / "data" / "legalTexts.js"

KVKK = HERE / "06_KVKK_Aydinlatma_ve_Acik_Riza.md"

# Rol → kullanıcı sözleşmesi dosyası
# DİKKAT: anahtarlar RoleSelectScreen.js'teki `key` değerleriyle BİREBİR aynı
# olmalı. Uyuşmazsa gerekenBelgeler() yedeğe düşer ve kullanıcıya YANLIŞ
# sözleşme gösterilir. Doğrulayıcı bunu kontrol ediyor.
ROLE_DOC = {
    "sporcu":     HERE / "01_Sporcu_Sozlesmesi_v2.md",
    "kulup":      HERE / "02_Kulup_Sozlesmesi_v2.md",
    "temsilci":   HERE / "04_Il_Temsilcisi_Sozlesmesi_v2.md",
    # FEDERASYON — 3 Eyl 2026'da kendi protokolu yazildi.
    #
    # Onceden burada kulup metni (`02_Kulup_Sozlesmesi_v2.md`) esliydi ve
    # kaldirildi: metin muhatabini federasyona kayitli bir KULUP saniyor,
    # "Federasyon Tescil No" istiyor, EK-A sporcu listesi yukluyor, %5 KULUP
    # payi vaat ediyordu. Basligin govdeyle uyusmamasi onayi hata/yanilma
    # iddiasiyla sakatlar (TBK m.30 vd.); %5 pay vaadi ise sporcu sozlesmesinin
    # "federasyon payi kaldirilmistir" hukmuyle celisiyordu (TBK m.23).
    #
    # Yeni metin bir ISBIRLIGI PROTOKOLU: taraflar arasinda hicbir yonde odeme
    # yok, munhasirlik yok, cezai sart yok. Federasyonun katkisi lisans
    # dogrulama ve yonlendirme merciligi; Platformun katkisi toplu istatistik.
    # Bireysel veri yalnizca sporcunun ayri acik rizasiyla aktarilir.
    "federasyon": HERE / "03_Federasyon_Isbirligi_Protokolu.md",
    # Yönetici bir platform kullanıcısı değil, iç personeldir: kullanıcı
    # sözleşmesi imzalamaz. KVKK aydınlatma ve açık rızayı yine de onaylar.
    # Sponsor: aracılık ve hizmet sözleşmesi (sponsorluk sözleşmesinin kendisi değil).
    # İzleyici yalnız izler, sözleşme imzalamaz; KVKK aydınlatmayı onaylar
    # (uygulamadaki mevcut davranış: gerekenBelgeler yalnız aydınlatma döner).
    "izleyici": None,
    "sponsor": HERE / "05_Sponsor_Aracilik_ve_Hizmet_Sozlesmesi.md",
    "admin": None,
}

ROLE_ETIKET = {
    "sporcu": "Sporcu Katılım ve Sponsorluk Sözleşmesi",
    "kulup": "Kulüp İşbirliği Sözleşmesi",
    "federasyon": "Federasyon İşbirliği Protokolü",
    "temsilci": "İl Temsilcisi Sözleşmesi",
    "izleyici": None,
    "sponsor": "Sponsor Aracılık ve Hizmet Sözleşmesi",
    "admin": None,
}


def oku(p):
    return p.read_text(encoding="utf-8").strip()


def surum(metin):
    return hashlib.sha256(metin.encode("utf-8")).hexdigest()[:8]


def bol_kvkk(metin):
    """KVKK dosyası iki bölüm: A aydınlatma, B açık rıza. Ayrı onay alınmalı."""
    i = metin.find("# BÖLÜM B")
    if i == -1:
        raise SystemExit("KVKK dosyasında 'BÖLÜM B' başlığı yok — dosya yapısı değişmiş")
    return metin[:i].strip(), metin[i:].strip()


def build():
    aydinlatma, acik_riza = bol_kvkk(oku(KVKK))
    belgeler = {
        "aydinlatma": {"baslik": "KVKK Aydınlatma Metni", "metin": aydinlatma},
        "acik_riza":  {"baslik": "Açık Rıza Beyanı",      "metin": acik_riza},
    }
    for b in belgeler.values():
        b["surum"] = surum(b["metin"])

    sozlesmeler = {}
    for rol, yol in ROLE_DOC.items():
        if yol is None:
            sozlesmeler[rol] = None      # sözleşmesiz rol — sebebi ROLE_DOC'ta yazılı
            continue
        m = oku(yol)
        sozlesmeler[rol] = {
            "baslik": ROLE_ETIKET[rol],
            "metin": m,
            "surum": surum(m),
            "kaynak": yol.name,
        }
    return belgeler, sozlesmeler


# ─── YAZDIRILABİLİR SAYFALAR (21 Ara 2026) ─────────────────────────────
# Uygulama sözleşmeyi yazdıramıyor (expo-print yok, OTA ile gelmez). Her
# sözleşme site/sozlesme/<anahtar>.html olarak, AYNI kaynaktan üretilir;
# uygulama bu sayfayı tarayıcıda açar, kullanıcı "Yazdır / PDF" der.
# Kişisel bilgiler (ad, tarih, imza çizgisi) adresin # kısmında gelir:
# tarayıcı # sonrasını SUNUCUYA GÖNDERMEZ, sayfa onları yalnız ekrana basar.
SITE_SOZ = HERE.parent / "site" / "sozlesme"

SAYFA = """<!DOCTYPE html>
<html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>{baslik} — Y SPORTS</title>
<style>
body{{font-family:Georgia,'Times New Roman',serif;max-width:780px;margin:0 auto;padding:24px;color:#111;line-height:1.5;font-size:15px}}
h1{{font-size:22px}} h2{{font-size:18px;margin-top:28px}} h3{{font-size:15px}}
table{{border-collapse:collapse;margin:12px 0}} td,th{{border:1px solid #999;padding:4px 8px}}
blockquote{{color:#444;border-left:3px solid #bbb;margin:8px 0;padding-left:12px}}
.ust{{display:flex;justify-content:space-between;align-items:center;font-family:Arial,sans-serif;font-size:12px;color:#555;border-bottom:1px solid #ccc;padding-bottom:8px}}
.btn{{font-family:Arial,sans-serif;font-size:16px;padding:10px 18px;border:0;border-radius:8px;background:#1a4fff;color:#fff}}
.imza{{margin-top:40px;border:1px solid #333;padding:16px;page-break-inside:avoid;font-family:Arial,sans-serif}}
.imza svg{{width:260px;height:110px;border-bottom:1px solid #333}}
@media print{{.btn,.yalnizEkran{{display:none}} body{{padding:0}}}}
</style></head><body>
<div class="ust"><span>Y SPORTS · {baslik} · sürüm {surum}</span>
<button class="btn" onclick="window.print()">Yazdır / PDF</button></div>
{govde}
<div class="imza" id="imza">
<b>ELEKTRONİK ONAY VE İMZA</b>
<p>Ad Soyad: <span id="ad">..............................</span></p>
<p>Onay zamanı: <span id="tarih">..............................</span></p>
<p>Belge sürümü: {surum} <span id="surumUyari" style="color:#b00"></span></p>
<p id="kodSatir" style="display:none">Doğrulama kodu: <b id="kod"></b></p>
<div id="cizim"><p>İmza: ..............................</p></div>
<p style="font-size:11px;color:#555">Bu belge Y SPORTS uygulamasında basit elektronik imza ile onaylanmıştır
(5070 sayılı Kanun ve TBK m.14 çerçevesinde; güvenli elektronik imza değildir). Onay kaydı sunucu saatiyle saklanır.</p>
</div>
<script>
(function(){{
  var h=new URLSearchParams(location.hash.slice(1));
  function yaz(id,v){{if(v)document.getElementById(id).textContent=v;}}
  yaz('ad',h.get('ad')); yaz('tarih',h.get('tarih')); if(/^[0-9A-F]{{4}}(-[0-9A-F]{{4}}){{2}}$/.test(h.get('kod')||'')){{yaz('kod',h.get('kod'));document.getElementById('kodSatir').style.display='';}}
  if(h.get('surum')&&h.get('surum')!=='{surum}')
    document.getElementById('surumUyari').textContent='(imzalanan sürüm '+h.get('surum')+' — metin sonradan değişti)';
  var y=h.get('imza');
  if(y&&/^[ML0-9 .,]+$/.test(y)){{
    document.getElementById('cizim').innerHTML='<p>İmza:</p><svg viewBox="0 0 300 120"><path d="'+y+'" fill="none" stroke="#000" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  }}
}})();
</script>
</body></html>
"""


def yazdirilabilir(belgeler, sozlesmeler):
    import html as _h
    import markdown
    SITE_SOZ.mkdir(parents=True, exist_ok=True)
    hepsi = {"aydinlatma": belgeler["aydinlatma"], "acik_riza": belgeler["acik_riza"]}
    hepsi.update({k: v for k, v in sozlesmeler.items() if v})
    for anahtar, b in hepsi.items():
        govde = markdown.markdown(b["metin"], extensions=["tables"])
        (SITE_SOZ / f"{anahtar}.html").write_text(
            SAYFA.format(baslik=_h.escape(b["baslik"]), surum=b["surum"], govde=govde), encoding="utf-8")
    return len(hepsi)


ROLE_SCREEN = HERE.parent / "ysports-mobile" / "src" / "screens" / "RoleSelectScreen.js"


def roller_uygulamadan():
    """Rol anahtarlarını UYGULAMADAN oku — burada elle liste tutmak senkron kaybettirir."""
    src = ROLE_SCREEN.read_text(encoding="utf-8")
    return re.findall(r"\{\s*key:\s*'([^']+)'", src)


def dogrula(belgeler, sozlesmeler):
    hatalar = []

    for ad, b in belgeler.items():
        if len(b["metin"]) < 500:
            hatalar.append(f"{ad}: metin çok kısa ({len(b['metin'])} karakter) — bölme yanlış olabilir")
        if len(b["surum"]) != 8:
            hatalar.append(f"{ad}: sürüm bozuk")

    # Aydınlatma ve açık rıza AYNI metin olmamalı (bölme çalışmış mı)
    if belgeler["aydinlatma"]["surum"] == belgeler["acik_riza"]["surum"]:
        hatalar.append("aydınlatma ve açık rıza aynı — KVKK bölme çalışmamış")

    for rol, s in sozlesmeler.items():
        if s is None:
            continue
        if len(s["metin"]) < 2000:
            hatalar.append(f"{rol}: sözleşme çok kısa ({len(s['metin'])} karakter)")
        if not s["metin"].startswith("#"):
            hatalar.append(f"{rol}: markdown başlığı yok, dosya bozuk olabilir")

    # 4 rolün hepsi var mı — giriş ekranı bunlara göre çalışıyor
    for rol in roller_uygulamadan():
        if rol not in sozlesmeler:
            hatalar.append(f"{rol} rolü için sözleşme yok — o girişte YANLIŞ sözleşme gösterilir")

    # v2 kararları metinde gerçekten var mı (yanlışlıkla v1 kopyalanmasın)
    sporcu = sozlesmeler["sporcu"]["metin"]
    for anahtar, aciklama in [
        ("%80", "sporcu payı %80 (v1'de %72 idi)"),
        ("VELİ", "veli onayı maddesi"),
    ]:
        if anahtar not in sporcu.upper():
            hatalar.append(f"sporcu sözleşmesinde {aciklama} bulunamadı — v1 kopyalanmış olabilir")

    # Uygulamada tahmin vaadi olmamalı
    for rol, s in sozlesmeler.items():
        if s is None:
            continue
        if re.search(r"yetenek tahmini yap[ıi]l[ıi]r", s["metin"], re.I):
            hatalar.append(f"{rol}: 'yetenek tahmini yapılır' ifadesi var — ilkeye aykırı")

    # Sozlesme metni ile riza ekrani AYRISMAMALI.
    # 3 Eyl 2026: metin 4 riza sayiyordu, uygulama 6 topluyordu. Kullanicidan
    # sozlesmede yazmayan riza almak, "bilgilendirilmis riza" savunmasini
    # cokertir. Bu yuzden m.7.2'deki onay kutusu listesi RIZALAR ile birebir
    # ortusmeli — ortusmuyorsa uretim durur.
    kaynak = pathlib.Path(__file__).read_text(encoding="utf-8")
    # YALNIZCA RIZALAR blogu taranir; tum dosyayi taramak dogrulayicinin kendi
    # regex literalini "riza basligi" sanmasina yol aciyordu.
    # rindex: bu fonksiyonun KENDI icinde de ayni metin gectigi icin ilk
    # gecis dogrulayicinin kendisini isaret ediyordu ve blok bos kaliyordu.
    _b = kaynak.rindex("export const RIZALAR = [")
    _s = kaynak.index('"];', _b)
    riza_basliklari = re.findall(r"baslik: '([^']+)'", kaynak[_b:_s])

    sporcu_metni = sozlesmeler.get("sporcu", {}).get("metin", "")
    kutular = re.findall(r"^- ☐ (.+)$", sporcu_metni, re.M)

    if len(kutular) != len(riza_basliklari):
        hatalar.append(
            f"sporcu sozlesmesinde {len(kutular)} onay kutusu var ama "
            f"RIZALAR {len(riza_basliklari)} riza topluyor — m.7.2 ayrismis"
        )

    # Basligin TAM ESLESMESI aranmaz (metin daha dogal bir cumle kurabilir),
    # ama en ayirt edici kelimesi kutularda gecmeli. Ilk kelime yetmez:
    # "Yurt disina aktarim" basliginin "Yurt"u metnin baska yerinde de geciyor
    # ve silinen kutuyu fark ettirmiyordu.
    kutu_metni = " ".join(kutular).lower()
    for b in riza_basliklari:
        # Turkce sondan eklemeli: "aktarim" ile "aktarilmasi" ayni kelimedir
        # ama birebir esitlik tutmaz. Ilk 5 harf (kaba kok) karsilastiriliyor.
        ayirt_edici = max(b.split(), key=len).strip(".,").lower()[:5]
        if ayirt_edici not in kutu_metni:
            hatalar.append(
                f"riza '{b}' m.7.2 onay kutusu listesinde yok "
                f"(aranan kelime: '{ayirt_edici}')"
            )

    return hatalar


def yaz(belgeler, sozlesmeler):
    body = (
        "// ÜRETİLMİŞ DOSYA — elle düzenlemeyin.\n"
        "// Kaynak: legal/*.md  ·  yeniden üret: python legal/build_legal.py\n"
        "//\n"
        "// SÜRÜM = metnin içerik özeti. Metin değişirse sürüm değişir ve\n"
        "// ConsentService eski onayı geçersiz sayıp yeniden onay ister.\n"
        "//\n"
        "// UYARI: metinler avukat onayından GEÇMEDİ. Onay gelince legal/*.md\n"
        "// güncellenir, sürüm kendiliğinden değişir, herkes yeniden onaylar.\n\n"
        "export const BELGELER = " + json.dumps(belgeler, ensure_ascii=False, indent=2) + ";\n\n"
        "export const SOZLESMELER = " + json.dumps(sozlesmeler, ensure_ascii=False, indent=2) + ";\n\n"
        "/**\n"
        " * AÇIK RIZA KALEMLERİ — her biri AYRI ve İSTEĞE BAĞLI.\n"
        " *\n"
        " * KVKK'da açık rıza özgür iradeyle verilir; hizmetin şartına\n"
        " * bağlanamaz. Açık Rıza Beyanı metni de aynısını söylüyor:\n"
        " *   \"Aşağıdaki rızalar AYRI AYRI verilir. HİÇBİRİNİ VERMESENİZ DE\n"
        " *    platforma üye olabilir, profil oluşturabilir ve içerik\n"
        " *    yükleyebilirsiniz.\"\n"
        " *\n"
        " * Uygulama ise tek bir 'Okudum, kabul ediyorum' kutusu gösterip\n"
        " * onaylanmadan içeri ALMIYORDU: metnin vaat ettiği granülerlik\n"
        " * toplanmıyordu ve rıza dayatıldığı için geçersizdi.\n"
        " *\n"
        " * `sonucu` alanı rıza verilmezse ne olacağını söyler — kullanıcı neyi\n"
        " * kaybettiğini bilmeden özgürce karar veremez.\n"
        " */\n"
        "export const RIZALAR = [\n"
        "  { anahtar: 'ai_olcum', baslik: 'Yapay zekâ ile performans ölçümü',\n"
        "    aciklama: 'Videolarımın yapay zekâ ile analiz edilerek performans ölçümü üretilmesine açık rıza veriyorum.',\n"
        "    sonucu: 'Verilmezse video yüklenir ama ölçüm üretilmez.' },\n"
        "  { anahtar: 'kesfet_yayin', baslik: 'Genel keşif akışında yayın',\n"
        "    aciklama: 'İçeriklerimin, doğrulanmış kulüp/akademi hesapları dışında, platformun genel keşif akışında da gösterilmesine açık rıza veriyorum.',\n"
        "    sonucu: 'Verilmezse içerik yalnızca doğrulanmış hesaplara görünür.' },\n"
        "  { anahtar: 'model_egitimi', baslik: 'Yapay zekâ modeli eğitimi',\n"
        "    aciklama: 'İçeriklerimin, Y SPORTS yapay zekâ modellerini eğitmek amacıyla kullanılmasına açık rıza veriyorum.',\n"
        "    sonucu: 'Verilmezse ölçüm hizmeti yine çalışır.' },\n"
        "  { anahtar: 'anonim_arastirma', baslik: 'Anonim istatistik ve araştırma',\n"
        "    aciklama: 'Kimliğimle ilişkilendirilemeyecek şekilde anonimleştirilmiş verilerimin istatistik ve araştırma amacıyla kullanılmasına açık rıza veriyorum.',\n"
        "    sonucu: 'Verilmezse hiçbir hizmet etkilenmez.' },\n"
        "  { anahtar: 'ticari_ileti', baslik: 'Ticari elektronik ileti',\n"
        "    aciklama: 'Tanıtım ve kampanya amaçlı e-posta/SMS almak istiyorum.',\n"
        "    sonucu: 'Verilmezse yalnızca zorunlu hizmet bildirimleri gönderilir.' },\n"
        "  { anahtar: 'yurtdisi_aktarim', baslik: 'Yurt dışına aktarım',\n"
        "    aciklama: 'Verilerimin, belirtilen amaçlarla yurt dışındaki bulut altyapı sağlayıcısına aktarılmasına açık rıza veriyorum.',\n"
        "    sonucu: 'Verilmezse bazı bulut hizmetleri kullanılamayabilir; destek ekibi bilgilendirir.' },\n"
        "];\n\n"
        "/** Açık Rıza Beyanı metninin sürümü — rıza kayıtları buna bağlanır. */\n"
        "export const ACIK_RIZA_SURUMU = BELGELER.acik_riza.surum;\n\n"
        "/**\n"
        " * Bir rolün onaylaması gereken ZORUNLU belgeler.\n"
        " *\n"
        " * Aydınlatma metni RIZA DEĞİLDİR — bilgilendirmedir, okundu bilgisi alınır.\n"
        " * Sözleşme hizmetin kendisidir, kabulü şarttır.\n"
        " * AÇIK RIZA BURADA DEĞİLDİR: yukarıdaki RIZALAR listesinden ayrı ayrı ve\n"
        " * isteğe bağlı toplanır. Kapıyı engellemez.\n"
        " *\n"
        " * DİKKAT: tanınmayan rol sporcu sözleşmesine DÜŞMEZ. Eskiden\n"
        " * `SOZLESMELER[rol] || SOZLESMELER.sporcu` yazıyordu; bu yüzden önce\n"
        " * il temsilcisine, sonra yöneticiye SPORCU sözleşmesi gösteriliyordu.\n"
        " * Yanlış metin onaylatmaktansa sözleşmesiz devam etmek doğrudur.\n"
        " */\n"
        "export function gerekenBelgeler(rol) {\n"
        "  const ortak = [\n"
        "    { anahtar: 'aydinlatma', ...BELGELER.aydinlatma, zorunlu: true },\n"
        "  ];\n"
        "  const s = SOZLESMELER[rol] || null;\n"
        "  return s ? [...ortak, { anahtar: 'sozlesme', ...s, zorunlu: true }] : ortak;\n"
        "}\n"
    )
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(body, encoding="utf-8")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--check", action="store_true")
    args = ap.parse_args()

    belgeler, sozlesmeler = build()
    hatalar = dogrula(belgeler, sozlesmeler)

    if hatalar:
        print(f"[HATA] {len(hatalar)} sorun:")
        for h in hatalar:
            print("  -", h)
        return 1

    print("[OK] dogrulama temiz")
    print(f"  aydinlatma  surum {belgeler['aydinlatma']['surum']}  {len(belgeler['aydinlatma']['metin']):>6} karakter")
    print(f"  acik_riza   surum {belgeler['acik_riza']['surum']}  {len(belgeler['acik_riza']['metin']):>6} karakter")
    for rol, s in sozlesmeler.items():
        if s is None:
            # Sebep role gore farkli: admin ic personel, federasyon ise metni
            # HENUZ YAZILMADI. Ikisini ayni cumleyle gecistirmek, eksigin
            # unutulmasina yol acar.
            sebep = {"admin": "ic personel", "izleyici": "izleyici, yalniz KVKK"}.get(rol, "METIN YAZILMADI")
            print(f"  {rol:12s} sozlesme YOK ({sebep})")
        else:
            print(f"  {rol:12s} surum {s['surum']}  {len(s['metin']):>6} karakter  <- {s['kaynak']}")

    if not args.check:
        yaz(belgeler, sozlesmeler)
        print(f"-> {OUT.name} yazildi ({OUT.stat().st_size // 1024} KB)")
        n = yazdirilabilir(belgeler, sozlesmeler)
        print(f"-> site/sozlesme/ {n} yazdirilabilir sayfa")
    return 0


if __name__ == "__main__":
    sys.exit(main())
