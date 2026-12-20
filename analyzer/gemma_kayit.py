"""
Y SPORTS — Gemma kayıttan okur, ezberden konuşmaz (Messan dersi: ezber uydurur, kayıt 53/54).

    python gemma_kayit.py ornek_sporcu.json "Bu ayki gelişimini sponsor için 2 cümleyle özetle"

Kurallar (kod denetler, modele güvenmez):
  1. Cevaptaki HER sayı kayıtta geçmeli → yoksa uydurma sayılır.
  2. Yetenek / gelecek tahmini ifadeleri yasak (KVKK Aydınlatma m.8.2: platform tahmin etmez).
  3. İki deneme de geçmezse kodun şablon cümlesi döner — kullanıcıya asla denetlenmemiş metin gitmez.
Sporcu verisi modele ÖĞRETİLMEZ; her soruda kayıt yeniden verilir. Sporcu silinince model etkilenmez.
"""
import json, re, sys, urllib.request

OLLAMA = "http://127.0.0.1:11434/api/generate"
YASAK = ["yetenek", "potansiyel", "gelecekte", "geleceği", "geleceğ", "milli olur", "milli olacak",
         "milli takıma", "şampiyon olur", "şampiyon olacak", "yıldız olacak", "başarılı olacak", "kesinlikle"]
SAYI = re.compile(r"\d+(?:[.,]\d+)?")


def _kucuk(s):
    return s.replace("İ", "i").replace("I", "ı").lower()


def _sayilar(metin):
    return {float(x.replace(",", ".")) for x in SAYI.findall(metin)}


def denetle(cevap, kayit):
    """Saf fonksiyon → (gecti, sorunlar)."""
    sorunlar = []
    izinli = _sayilar(json.dumps(kayit, ensure_ascii=False))
    uydurma = sorted(s for s in _sayilar(cevap) if s not in izinli)
    if uydurma:
        sorunlar.append(f"kayıtta olmayan sayı: {', '.join(f'{s:g}' for s in uydurma)}")
    k = _kucuk(cevap)
    yasak = [y for y in YASAK if y in k]
    if yasak:
        sorunlar.append(f"tahmin/yetenek ifadesi: {', '.join(yasak)}")
    if not cevap.strip():
        sorunlar.append("boş cevap")
    return not sorunlar, sorunlar


def sablon(kayit):
    """Model geçemezse: yalnızca kayıttaki alanlardan kod cümlesi."""
    parca = [f"{kayit.get('ad', 'Sporcu')} ({kayit.get('brans', '-')})"]
    for o in kayit.get("olcumler", []):
        if "degisim_yuzde" in o:
            parca.append(f"{o['ad']}: {o['once']} → {o['simdi']} {o.get('birim', '')} (%{o['degisim_yuzde']:+g})".strip())
    return "; ".join(parca) + "."


def sor(prompt, model="gemma3:4b"):
    govde = json.dumps({"model": model, "prompt": prompt, "stream": False,
                        "options": {"temperature": 0.2}}).encode()
    istek = urllib.request.Request(OLLAMA, govde, {"Content-Type": "application/json"})
    return json.load(urllib.request.urlopen(istek, timeout=300))["response"].strip()


def sporcu_cevap(kayit, soru, model="gemma3:4b", sor_fn=sor):
    temel = ("Sen Y SPORTS asistanısın. YALNIZCA aşağıdaki KAYIT'taki bilgileri kullan. "
             "Kayıtta olmayan hiçbir sayı, tarih veya bilgi yazma; yoksa 'Kayıtta bu bilgi yok.' de. "
             "Sporcunun yeteneği, potansiyeli veya geleceği hakkında yorum ve tahmin YAPMA; sadece ölçüm ve "
             "gelişimi anlat. Kısa, sade Türkçe yaz.\n\n"
             f"KAYIT:\n{json.dumps(kayit, ensure_ascii=False, indent=1)}\n\nSORU: {soru}\nCEVAP:")
    prompt = temel
    for deneme in (1, 2):
        cevap = sor_fn(prompt, model)
        gecti, sorunlar = denetle(cevap, kayit)
        if gecti:
            return {"cevap": cevap, "kaynak": "model", "deneme": deneme}
        prompt = temel + f"\n(Önceki cevap reddedildi: {'; '.join(sorunlar)}. Düzelt.)\nCEVAP:"
    return {"cevap": sablon(kayit), "kaynak": "sablon", "red_nedeni": sorunlar}


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    if len(sys.argv) < 3:
        sys.exit('Kullanım: python gemma_kayit.py kayit.json "soru"')
    with open(sys.argv[1], encoding="utf-8") as f:
        print(json.dumps(sporcu_cevap(json.load(f), sys.argv[2]), ensure_ascii=False, indent=2))
