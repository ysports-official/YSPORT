"""
Y SPORTS — etiket ÖNERİSİ: hoca her klibi sıfırdan izlemek yerine öneriyi onaylar/düzeltir.

    python etiket_oneri.py ../docs/video --desen "s*.mp4"     # → etiketler_oneri.csv

İş bölümü (Gemma 4B'nin zirve seçimi tutarsızdı: 22 klibin 13'ünde aynı kare, kuralla uyum 4/22):
  - ZİRVE ANI → kural motoru (en yüksek kare farkı; egitim.py önbelleği), hızlı ve tutarlı,
  - BRANŞ     → Gemma, kontak tabakasından (saniyede 1 kare, tek görsel → tek çağrı).
KOD denetler:
  - branş 75'lik katalogla eşleşmeli (yoksa boş; Gemma'nın ham cevabı brans_ham'da hocaya gösterilir),
  - çıktı her zaman onay="" ile yazılır → egitim.py onaylanmamış satırla EĞİTMEZ.
Hoca: satırı kontrol eder, gerekirse bas/bit/brans'ı düzeltir, onay=evet yazar.
"""
import argparse, base64, csv, difflib, glob, json, math, subprocess, sys, tempfile, time, urllib.request
from pathlib import Path

import numpy as np

from egitim import (PENCERE, dusuk_oncelik, gpu_sicaklik, kural_secimi, onbellek_yolu, ONBELLEK,
                    pencere_ozellikleri, serin_bekle, videoyu_olc)

KOK = Path(__file__).parent
CIKTI = KOK / "etiketler_oneri.csv"
ALANLAR = ["video", "bas", "bit", "brans", "brans_ham", "guven", "kaynak", "onay"]
KATALOG = [d["name"] for d in json.loads((KOK.parent / "data" / "sports_catalog.json").read_text(encoding="utf-8"))["dallar"]]


# Gemma'nın sık verdiği katalog dışı adlar (Eymen'in atletizm kliplerinde eşleşme 0/4'tü)
ESANLAM = {"koşu": "Atletizm", "sprint": "Atletizm", "running": "Atletizm", "athletics": "Atletizm",
           "track and field": "Atletizm", "uzun atlama": "Atletizm", "swimming": "Yüzme", "volleyball": "Voleybol",
           "wrestling": "Güreş", "boxing": "Boks"}


def _k(s):
    return s.replace("İ", "i").replace("I", "ı").lower().strip()


def brans_esle(ad):
    """Saf fonksiyon: serbest metin → katalog adı ya da None ('volebol' → 'Voleybol')."""
    if not ad:
        return None
    harita = {_k(n): n for n in KATALOG}
    if _k(ad) in {_k(k) for k in ESANLAM}:
        return next(v for k, v in ESANLAM.items() if _k(k) == _k(ad))
    if _k(ad) in harita:
        return harita[_k(ad)]
    yakin = difflib.get_close_matches(_k(ad), list(harita), n=1, cutoff=0.75)
    return harita[yakin[0]] if yakin else None


def kontak_tabakasi(video, hedef, sutun=4):
    sure = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0",
                                 str(video)], capture_output=True, text=True).stdout.strip() or 0)
    n = max(1, min(12, math.ceil(sure)))   # fps=1 kareleri t=0,1,…: ceil(sure) kare
    satir = (n + sutun - 1) // sutun
    vf = (f"fps=1,select='lt(n\\,{n})',scale=256:-2,drawtext=fontfile='C\\:/Windows/Fonts/arialbd.ttf':text='%{{eif\\:n+1\\:d}}':"
          f"fontsize=40:fontcolor=yellow:borderw=3:x=8:y=8,tile={sutun}x{satir}")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(video), "-vf", vf, "-frames:v", "1", str(hedef)], check=True)
    return n, sure


def gemma_sor(gorsel, model="gemma3:4b"):
    prompt = ("Görselde bir spor videosundan alınmış kareler var. Bu hangi spor branşı? "
              f"Şu listeden birini seç: {', '.join(KATALOG)}. "
              'Sadece JSON ver: {"brans": "listeden branş adı", "guven": 0-1 arası sayı}')
    govde = json.dumps({"model": model, "prompt": prompt, "stream": False, "format": "json",
                        "images": [base64.b64encode(Path(gorsel).read_bytes()).decode()],
                        "options": {"temperature": 0.1}}).encode()
    r = urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:11434/api/generate", govde,
                                                      {"Content-Type": "application/json"}), timeout=600)
    return json.loads(json.load(r)["response"])


def kural_ortasi(video, kok):
    """Zirve anının ortası (sn): kural motoru, egitim.py önbelleğinden (yoksa ölçüp önbelleğe yazar)."""
    yol, ad = onbellek_yolu(video, kok)
    if yol.exists():
        d = np.load(yol); X, b = d["X"], d["bas"]
    else:
        X, b = pencere_ozellikleri(videoyu_olc(video))
        ONBELLEK.mkdir(exist_ok=True)
        np.savez_compressed(yol, X=X, bas=b, ad=ad)
    return float(b[kural_secimi(X)]) + PENCERE / 2


def oneri_satiri(cevap, orta, sure, ad):
    """Saf fonksiyon: kural zirvesi + Gemma branş cevabı → denetlenmiş CSV satırı."""
    ham = str((cevap or {}).get("brans") or "").strip()
    try:
        guven = float((cevap or {}).get("guven", 0))
    except (TypeError, ValueError):
        guven = 0.0
    bas, bit = max(0.0, orta - 1.0), min(sure, orta + 1.0)
    return {"video": ad, "bas": round(bas, 1), "bit": round(bit, 1), "brans": brans_esle(ham) or "",
            "brans_ham": ham, "guven": round(min(max(guven, 0), 1), 2), "kaynak": "kural+gemma", "onay": ""}


def main():
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("kok"); ap.add_argument("--desen", default="*.mp4"); ap.add_argument("--mola", type=float, default=10)
    a = ap.parse_args()
    dusuk_oncelik()
    mevcut = {}
    if CIKTI.exists():
        with open(CIKTI, encoding="utf-8") as f:
            mevcut = {r["video"]: r for r in csv.DictReader(f)}
    videolar = sorted(glob.glob(str(Path(a.kok) / "**" / a.desen), recursive=True))
    print(f"{len(videolar)} klip; {sum(1 for v in videolar if Path(v).resolve().relative_to(Path(a.kok).resolve()).as_posix() in mevcut)} tanesi zaten önerilmiş")
    for i, v in enumerate(videolar, 1):
        ad = Path(v).resolve().relative_to(Path(a.kok).resolve()).as_posix()
        if ad in mevcut:
            continue
        with tempfile.TemporaryDirectory() as d:
            gorsel = Path(d) / "tabaka.jpg"
            n, sure = kontak_tabakasi(v, gorsel)
            t0 = time.time()
            try:
                cevap = gemma_sor(gorsel)
            except Exception as e:      # Gemma yoksa/bozuksa zirve yine yazılır, branş boş kalır
                print(f"  Gemma hatası: {e}", flush=True)
                cevap = None
        satir = oneri_satiri(cevap, kural_ortasi(v, a.kok), sure, ad)
        if satir:
            mevcut[ad] = satir
            print(f"[{i}/{len(videolar)}] {ad}: {satir['bas']}–{satir['bit']} sn, {satir['brans'] or '?'} (ham: {satir['brans_ham']}), "
                  f"güven {satir['guven']} ({time.time() - t0:.0f} sn, GPU {gpu_sicaklik()}°C)", flush=True)
        else:
            print(f"[{i}/{len(videolar)}] {ad}: geçersiz cevap, atlandı", flush=True)
        with open(CIKTI, "w", encoding="utf-8", newline="") as f:   # her klipten sonra yaz: kesilirse kayıp yok
            w = csv.DictWriter(f, fieldnames=ALANLAR); w.writeheader(); w.writerows(mevcut.values())
        serin_bekle(a.mola)
    print(f"Bitti → {CIKTI.name}. Hoca onayı (onay=evet) olmadan eğitimde kullanılmaz.")


if __name__ == "__main__":
    main()
