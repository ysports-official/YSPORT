"""
Y SPORTS — "en iyi an" modeli: ölçüm çıkar → eğit → altın sette kural motoruna karşı sına.

    python egitim.py olc  ../docs/video            # klasördeki videolardan ölçüm çıkar (önbellekli)
    python egitim.py egit etiketler.csv            # eğit + değerlendir; kuraldan iyiyse model kaydedilir
    python egitim.py egit --deneme                 # etiket yokken hattı sınamak için sahte etiketle
    python egitim.py egit etiketler_oneri.csv      # Gemma önerileri: yalnızca onay=evet satırlar kullanılır

etiketler.csv (hocaların doldurduğu):  video,bas,bit,brans
    eyup/s1.mp4,3.2,5.5,Voleybol        (video yolu video köküne göre, saniye cinsinden en iyi an)

Isı koruması: düşük işlem önceliği, sınırlı çekirdek, videolar arası mola, düşük çözünürlük/kare
hızı, önbellek (aynı video bir daha işlenmez), GPU sıcaklığı > ESIK ise bekleme.
Model ÖLÇER, tahmin etmez; yüz/kimlik işlemez (MediaPipe yalnızca eklem noktası verir).
"""
import os
os.environ.setdefault("OMP_NUM_THREADS", "2")
os.environ.setdefault("GLOG_minloglevel", "2")
os.environ.setdefault("TF_CPP_MIN_LOG_LEVEL", "3")

import argparse, csv, ctypes, glob, json, subprocess, sys, time
from pathlib import Path
import numpy as np

KOK = Path(__file__).parent
ONBELLEK = KOK / "onbellek"
MODEL = KOK / "model_en_iyi_an.txt"
PENCERE, ADIM, POZ_FPS, GENISLIK, ESIK_C = 1.0, 0.5, 8, 320, 80
OZELLIK_ADLARI = ["kare_farki_ort", "kare_farki_max", "eklem_hizi_ort", "eklem_hizi_max",
                  "bilek_dikey_hiz", "kalca_yer_degistirme", "poz_tespit", "ses_rms", "ses_tepe", "konum"]


# ---------- ısı koruması ----------
def dusuk_oncelik():
    if os.name == "nt":
        ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)  # BELOW_NORMAL
    else:
        os.nice(10)


def gpu_sicaklik():
    try:
        out = subprocess.run(["nvidia-smi", "--query-gpu=temperature.gpu", "--format=csv,noheader,nounits"],
                             capture_output=True, text=True, timeout=5).stdout
        return float(out.split()[0])
    except Exception:
        return None


def serin_bekle(mola):
    time.sleep(mola)
    while (t := gpu_sicaklik()) is not None and t > ESIK_C:
        print(f"  ısı {t:.0f}°C > {ESIK_C}°C, soğuması bekleniyor…", flush=True)
        time.sleep(20)


# ---------- ölçüm ----------
def ses_rms(video, sr=8000):
    try:
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(video), "-ac", "1", "-ar", str(sr), "-f", "s16le", "-"],
                             capture_output=True, timeout=120).stdout
    except Exception:
        return np.zeros(0), sr
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0, sr


def videoyu_olc(video):
    import cv2
    import mediapipe as mp
    cv2.setNumThreads(1)
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    atla = max(1, round(fps / POZ_FPS))
    zaman, fark, poz = [], [], []
    onceki = None
    with mp.solutions.pose.Pose(model_complexity=0, min_detection_confidence=0.5) as pose:
        i = 0
        while True:
            ok, kare = cap.read()
            if not ok:
                break
            if i % atla == 0:
                h, w = kare.shape[:2]
                kucuk = cv2.resize(kare, (GENISLIK, int(h * GENISLIK / w)))
                gri = cv2.cvtColor(kucuk, cv2.COLOR_BGR2GRAY)
                fark.append(0.0 if onceki is None else float(np.mean(cv2.absdiff(gri, onceki))) / 255.0)
                onceki = gri
                r = pose.process(cv2.cvtColor(kucuk, cv2.COLOR_BGR2RGB))
                poz.append([[p.x, p.y] for p in r.pose_landmarks.landmark] if r.pose_landmarks else None)
                zaman.append(i / fps)
            i += 1
    cap.release()
    ses, sr = ses_rms(video)
    return {"zaman": np.array(zaman), "fark": np.array(fark), "poz": poz, "ses": ses, "sr": sr,
            "sure": i / fps if fps else 0.0}


def pencere_ozellikleri(o):
    t, sure = o["zaman"], max(o["sure"], 1e-6)
    lm = [np.array(p) if p is not None else None for p in o["poz"]]
    satirlar, baslar = [], []
    bas = 0.0
    while bas + PENCERE <= sure + 1e-6:
        idx = np.where((t >= bas) & (t < bas + PENCERE))[0]
        fk = o["fark"][idx] if len(idx) else np.zeros(1)
        hiz, bilek, kalca, tespit = [], [], [], 0
        for a, b in zip(idx[:-1], idx[1:]):
            if lm[a] is not None and lm[b] is not None:
                dt = max(t[b] - t[a], 1e-3)
                govde = np.linalg.norm((lm[a][11] + lm[a][12]) / 2 - (lm[a][23] + lm[a][24]) / 2) + 1e-3
                hiz.append(np.mean(np.linalg.norm(lm[b] - lm[a], axis=1)) / govde / dt)
                bilek.append(abs(((lm[b][27, 1] + lm[b][28, 1]) - (lm[a][27, 1] + lm[a][28, 1])) / 2) / govde / dt)
                kalca.append(np.linalg.norm((lm[b][23] + lm[b][24]) / 2 - (lm[a][23] + lm[a][24]) / 2) / govde)
        tespit = sum(lm[k] is not None for k in idx) / max(len(idx), 1)
        s0, s1 = int(bas * o["sr"]), int((bas + PENCERE) * o["sr"])
        ses = o["ses"][s0:s1] if len(o["ses"]) > s0 else np.zeros(1)
        rms = float(np.sqrt(np.mean(ses ** 2))) if len(ses) else 0.0
        satirlar.append([float(np.mean(fk)), float(np.max(fk)),
                         float(np.mean(hiz)) if hiz else 0.0, float(np.max(hiz)) if hiz else 0.0,
                         float(np.mean(bilek)) if bilek else 0.0, float(np.sum(kalca)) if kalca else 0.0,
                         tespit, rms, float(np.max(np.abs(ses))) if len(ses) else 0.0, bas / sure])
        baslar.append(bas)
        bas += ADIM
    return np.array(satirlar, dtype=np.float32), np.array(baslar, dtype=np.float32)


def onbellek_yolu(video, kok):
    ad = str(Path(video).resolve().relative_to(Path(kok).resolve())).replace("\\", "/")
    return ONBELLEK / (ad.replace("/", "__") + ".npz"), ad


def olc(kok, mola):
    dusuk_oncelik()
    ONBELLEK.mkdir(exist_ok=True)
    videolar = sorted(p for p in glob.glob(str(Path(kok) / "**" / "*.mp4"), recursive=True))
    print(f"{len(videolar)} video bulundu (kök: {kok})")
    for n, v in enumerate(videolar, 1):
        yol, ad = onbellek_yolu(v, kok)
        if yol.exists() and yol.stat().st_mtime >= Path(v).stat().st_mtime:
            continue
        t0 = time.time()
        X, b = pencere_ozellikleri(videoyu_olc(v))
        np.savez_compressed(yol, X=X, bas=b, ad=ad)
        print(f"[{n}/{len(videolar)}] {ad}: {len(b)} pencere, {time.time() - t0:.1f} sn, GPU {gpu_sicaklik()}°C", flush=True)
        serin_bekle(mola)


# ---------- eğitim ----------
def kural_secimi(X):
    return int(np.argmax(X[:, 0]))  # bugünkü motorla aynı mantık: en yüksek kare farkı


def yukle_etiketler(dosya, deneme):
    veriler = {}
    for f in ONBELLEK.glob("*.npz"):
        d = np.load(f)
        veriler[str(d["ad"])] = (d["X"], d["bas"])
    if deneme:  # SAHTE: hattı sınamak için; gerçek eğitimde hoca etiketi kullanılır
        rng = np.random.default_rng(0)
        return {ad: (X, b, float(b[min(len(b) - 1, int(np.argmax(X[:, 2] + X[:, 7] + rng.normal(0, 0.05, len(b)))))]),
                     None) for ad, (X, b) in veriler.items()}, True
    etiket = {}
    with open(dosya, encoding="utf-8") as fh:
        for r in csv.DictReader(fh):
            if "onay" in r and (r["onay"] or "").strip().lower() != "evet":
                continue  # Gemma önerisi hoca onayı almadan eğitime girmez
            ad = r["video"].replace("\\", "/")
            if ad in veriler:
                etiket[ad] = (*veriler[ad], float(r["bas"]), float(r["bit"]))
    return etiket, False


def isabet(b, secim, bas, bit):
    orta = b[secim] + PENCERE / 2
    return (bas <= orta <= bit) if bit is not None else abs(b[secim] - bas) <= PENCERE


def egit(dosya, deneme):
    import lightgbm as lgb
    dusuk_oncelik()
    etiket, deneme = yukle_etiketler(dosya, deneme)
    if len(etiket) < 4:
        sys.exit(f"Yetersiz etiketli video: {len(etiket)} (en az 4). Önce 'olc' çalıştırın ve etiketleri doldurun.")

    def y_of(b, bas, bit):
        return np.array([(bas <= x + PENCERE / 2 <= bit) if bit is not None else abs(x - bas) <= PENCERE / 2
                         for x in b], dtype=int)

    parametre = dict(objective="binary", num_leaves=15, learning_rate=0.05, min_data_in_leaf=5,
                     num_threads=2, verbose=-1)
    adlar = sorted(etiket)
    model_isabet = kural_isabet = 0
    for test in adlar:  # her videoyu bir kez dışarıda bırak → görülmemiş videoda sına
        Xtr = np.vstack([etiket[a][0] for a in adlar if a != test])
        ytr = np.concatenate([y_of(etiket[a][1], *etiket[a][2:]) for a in adlar if a != test])
        if ytr.sum() == 0:
            continue
        m = lgb.train(parametre, lgb.Dataset(Xtr, ytr, feature_name=OZELLIK_ADLARI), num_boost_round=150)
        X, b, bas, bit = etiket[test]
        model_isabet += isabet(b, int(np.argmax(m.predict(X))), bas, bit)
        kural_isabet += isabet(b, kural_secimi(X), bas, bit)
        time.sleep(0.2)  # ısı: kısa mola

    n = len(adlar)
    rapor = {"video": n, "model_isabet": f"{model_isabet}/{n}", "kural_isabet": f"{kural_isabet}/{n}",
             "deneme_sahte_etiket": deneme}
    Xall = np.vstack([etiket[a][0] for a in adlar])
    yall = np.concatenate([y_of(etiket[a][1], *etiket[a][2:]) for a in adlar])
    son = lgb.train(parametre, lgb.Dataset(Xall, yall, feature_name=OZELLIK_ADLARI), num_boost_round=150)
    onem = son.feature_importance("gain")
    rapor["en_etkili_olcumler"] = [OZELLIK_ADLARI[i] for i in np.argsort(onem)[::-1][:4]]
    if deneme:
        rapor["karar"] = "DENEME: model kaydedilmedi (sahte etiket)."
    elif model_isabet > kural_isabet:
        son.save_model(str(MODEL))
        rapor["karar"] = f"Model kuraldan iyi → kaydedildi: {MODEL.name}"
    else:
        rapor["karar"] = "Model kuraldan iyi DEĞİL → kaydedilmedi, kural motoru kullanılmaya devam."
    print(json.dumps(rapor, ensure_ascii=False, indent=2))
    return rapor


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    alt = ap.add_subparsers(dest="komut", required=True)
    a = alt.add_parser("olc"); a.add_argument("kok"); a.add_argument("--mola", type=float, default=3.0)
    e = alt.add_parser("egit"); e.add_argument("etiketler", nargs="?", default=str(KOK / "etiketler.csv"))
    e.add_argument("--deneme", action="store_true")
    g = ap.parse_args()
    olc(g.kok, g.mola) if g.komut == "olc" else egit(g.etiketler, g.deneme)
