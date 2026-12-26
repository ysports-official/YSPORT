"""
Y SPORTS — video → metrik JSON

    python analyze.py video.mp4                 # tüm genel metrikler
    python analyze.py video.mp4 --test sinav    # belirli bir ölçüm
    python analyze.py video.mp4 --json out.json

Poz tahmini: MediaPipe Pose (Apache-2.0 — ticari kullanıma serbest, ağırlıklar
pakete gömülü, internet gerekmez). Ultralytics/YOLO KULLANILMIYOR: AGPL-3.0
lisansı kapalı kaynak ticari uygulamada kaynak açma zorunluluğu doğuruyor.

Hesaplamalar metrics.py'de; buradaki tek iş videoyu landmark dizisine çevirmek.
"""
import argparse
import json
import sys

import numpy as np

import metrics as m

# Tek motor + ölçüm başına konfigürasyon (64 spor dalı için ayrı kod yazmaya gerek yok:
# her yeni ölçüm buraya üç landmark ve iki eşikten ibaret bir satır olarak eklenir)
TESTS = {
    "sinav":  {"label": "Şınav",       "joints": (m.L_SHOULDER, m.L_ELBOW, m.L_WRIST), "low": 100, "high": 150},
    "squat":  {"label": "Squat",       "joints": (m.L_HIP, m.L_KNEE, m.L_ANKLE),       "low": 110, "high": 160},
    "mekik":  {"label": "Mekik",       "joints": (m.L_SHOULDER, m.L_HIP, m.L_KNEE),    "low": 80,  "high": 130},
    "curl":   {"label": "Biceps curl", "joints": (m.L_SHOULDER, m.L_ELBOW, m.L_WRIST), "low": 60,  "high": 140},
}


def extract_landmarks(path, max_frames=None):
    """Video → (landmarks (T,33,2), fps, tespit_orani). Ağır bağımlılıklar burada."""
    import cv2
    import mediapipe as mp

    cap = cv2.VideoCapture(path)
    if not cap.isOpened():
        raise SystemExit(f"Video açılamadı: {path}")
    fps = cap.get(cv2.CAP_PROP_FPS) or 30.0

    frames, detected = [], 0
    with mp.solutions.pose.Pose(model_complexity=1, min_detection_confidence=0.5) as pose:
        while True:
            ok, frame = cap.read()
            if not ok or (max_frames and len(frames) >= max_frames):
                break
            res = pose.process(cv2.cvtColor(frame, cv2.COLOR_BGR2RGB))
            if res.pose_landmarks:
                frames.append([[p.x, p.y] for p in res.pose_landmarks.landmark])
                detected += 1
            elif frames:
                frames.append(frames[-1])          # kısa kayıpta son pozu koru
    cap.release()

    if len(frames) < 10:
        raise SystemExit("Videoda yeterli poz tespit edilemedi. Sporcu tam kadrajda mı, ışık yeterli mi?")
    return np.array(frames, dtype=float), float(fps), detected / len(frames)


def analyze(lm, fps, test=None):
    torso = m.smooth(m.torso_length(lm), 5)
    ankle_y = m.smooth((lm[:, m.L_ANKLE, 1] + lm[:, m.R_ANKLE, 1]) / 2.0, 5)
    hip_xy = (lm[:, m.L_HIP, :] + lm[:, m.R_HIP, :]) / 2.0
    njv = m.normalized_joint_velocity(lm, fps)

    out = {
        "fps": round(fps, 1),
        "frames": int(len(lm)),
        "duration_s": round(len(lm) / fps, 1),
        # ── ölçekten bağımsız, 30 fps'te bile güvenilir ──
        "hareketlilik": {
            "aktif_kare_orani": m.activity_ratio(njv),
            "ortalama_eklem_hizi": round(float(np.mean(njv)), 3),   # gövde boyu/sn
            "zirve_eklem_hizi": round(float(np.percentile(njv, 95)), 3),
            "adim_frekansi_hz": m.cadence_hz(ankle_y, fps),
            "yon_degistirme_dk": m.direction_changes(hip_xy, fps, torso),
            "hareket_alani": m.coverage_ratio(hip_xy, torso),
        },
        # ── zaman tabanlı, ölçek gerekmez ama fps'e duyarlı ──
        "sicrama": m.flight_time_jump(ankle_y, fps, torso),
        "not": ("Bu metrikler sporcunun KENDİ geçmişiyle karşılaştırılmak içindir. "
                "Sporcular arası sıralama için kullanılamaz — kamera açısı ve mesafe "
                "farkları sonucu etkiler."),
    }

    if test:
        cfg = TESTS[test]
        angle = m.smooth(m.joint_angle(lm, *cfg["joints"]), 5)
        rep = m.count_reps(angle, cfg["low"], cfg["high"])
        dur_min = len(lm) / fps / 60.0
        out["tekrar"] = {
            "olcum": cfg["label"],
            "sayi": rep["reps"],
            "tempo_dk": round(rep["reps"] / dur_min, 1) if dur_min > 0 else 0.0,
        }
    return out


def main():
    ap = argparse.ArgumentParser(description="Y SPORTS video ölçüm aracı")
    ap.add_argument("video")
    ap.add_argument("--test", choices=sorted(TESTS), help="tekrar sayılacak ölçüm")
    ap.add_argument("--json", help="sonucu bu dosyaya yaz")
    ap.add_argument("--max-frames", type=int, help="uzun videoda ilk N kare")
    args = ap.parse_args()

    lm, fps, ratio = extract_landmarks(args.video, args.max_frames)
    result = analyze(lm, fps, args.test)
    result["poz_tespit_orani"] = round(ratio, 2)
    if ratio < 0.7:
        result["uyari"] = "Karelerin %30'undan fazlasında sporcu tespit edilemedi; sonuçlar zayıf."

    text = json.dumps(result, ensure_ascii=False, indent=2)
    if args.json:
        with open(args.json, "w", encoding="utf-8") as f:
            f.write(text)
    print(text)


if __name__ == "__main__":
    sys.exit(main())
