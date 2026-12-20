"""
Y SPORTS — "Dokun ve takip et": grup videosunda sporcu ilk karede kendine dokunur,
sistem onu video boyunca izler. YÜZ TANIMA YOK, kimlik/biyometrik şablon üretilmez ve
saklanmaz: yalnızca bu videoya ait kutu konumları (0–1 arası) döner.

    python takip.py video.mp4 0.42 0.55          # dokunulan nokta (x, y), kare oranı cinsinden
    python takip.py video.mp4 0.42 0.55 --json kutular.json

Çıktı: {"kutular": [[t, cx, cy, w, h], ...], "odak_x": medyan cx, "kayip_orani": …}
odak_x → otoEdit 9:16 kadrajını sporcuya ortalamak için kullanılır.
"""
import argparse, json, sys
import numpy as np

KUTU_W, KUTU_H = 0.12, 0.5    # başlangıç kutusu (kare oranı); dokulu hedefte sınandı (test_ai.py)


def baslangic_kutusu(x, y, W, H):
    w, h = int(KUTU_W * W), int(KUTU_H * H)
    x0 = int(min(max(x * W - w / 2, 0), W - w))
    y0 = int(min(max(y * H - h / 2, 0), H - h))
    return (x0, y0, w, h)


def takip(video, x, y, adim=2):
    import cv2
    cv2.setNumThreads(1)
    cap = cv2.VideoCapture(str(video))
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0
    ok, kare = cap.read()
    if not ok:
        raise SystemExit(f"Video açılamadı: {video}")
    H, W = kare.shape[:2]
    t = cv2.TrackerMIL_create()
    kutu = baslangic_kutusu(x, y, W, H)
    t.init(kare, kutu)
    kutular, kayip, i = [[0.0, (kutu[0] + kutu[2] / 2) / W, (kutu[1] + kutu[3] / 2) / H, kutu[2] / W, kutu[3] / H]], 0, 0
    while True:
        ok, kare = cap.read()
        if not ok:
            break
        i += 1
        if i % adim:
            continue
        bulundu, k = t.update(kare)
        if bulundu:
            kutu = k
        else:
            kayip += 1          # kayıpta son konumu koru
        bx, by, bw, bh = kutu
        kutular.append([round(i / fps, 3), round((bx + bw / 2) / W, 4), round((by + bh / 2) / H, 4),
                        round(bw / W, 4), round(bh / H, 4)])
    cap.release()
    return {"kutular": kutular, "odak_x": round(float(np.median([k[1] for k in kutular])), 4),
            "kayip_orani": round(kayip / max(len(kutular) - 1, 1), 3)}


if __name__ == "__main__":
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("x", type=float); ap.add_argument("y", type=float)
    ap.add_argument("--json")
    a = ap.parse_args()
    r = takip(a.video, a.x, a.y)
    if a.json:
        with open(a.json, "w", encoding="utf-8") as f:
            json.dump(r, f)
    print(json.dumps({"odak_x": r["odak_x"], "kayip_orani": r["kayip_orani"], "kare": len(r["kutular"])}, ensure_ascii=False))
