"""
python test_metrics.py

Sentetik veri: doğru cevabı bildiğimiz durumlar üretip metrikleri sınıyoruz.
Gerçek video gerekmez, saniyeler içinde çalışır.
"""
import numpy as np
import metrics as m


def _skeleton(T, hip=(0.5, 0.6), ankle_y=None, elbow_angle=None):
    """Minimal iskelet üretir: (T, 33, 2). Kullanılmayan noktalar sıfır."""
    lm = np.zeros((T, 33, 2))
    hx, hy = hip
    lm[:, m.L_SHOULDER] = [hx - 0.05, hy - 0.20]
    lm[:, m.R_SHOULDER] = [hx + 0.05, hy - 0.20]
    lm[:, m.L_HIP] = [hx - 0.04, hy]
    lm[:, m.R_HIP] = [hx + 0.04, hy]
    lm[:, m.L_KNEE] = [hx - 0.04, hy + 0.15]
    lm[:, m.R_KNEE] = [hx + 0.04, hy + 0.15]
    ay = np.full(T, hy + 0.30) if ankle_y is None else np.asarray(ankle_y, float)
    lm[:, m.L_ANKLE, 0] = hx - 0.04
    lm[:, m.R_ANKLE, 0] = hx + 0.04
    lm[:, m.L_ANKLE, 1] = ay
    lm[:, m.R_ANKLE, 1] = ay
    return lm


# ── 1) Sıçrama: bilinen uçuş süresi geri çıkmalı ─────────────────────
fps = 240.0
flight_s = 0.50                       # h = 9.81*0.25/8 = 30.7 cm
flight_n = int(flight_s * fps)
T = flight_n + 200
ay = np.full(T, 0.90)                 # yerde
ay[100:100 + flight_n] = 0.55         # havada (y küçülür = yukarı)
torso = np.full(T, 0.20)

jump = m.flight_time_jump(ay, fps, torso)
assert jump is not None, "sicrama bulunamadi"
assert abs(jump["flight_time_s"] - flight_s) < 1.5 / fps, jump
assert abs(jump["height_cm"] - 30.7) < 1.0, jump
assert jump["warning"] is None, "240 fps'te uyari cikmamali"

# 30 fps'te aynı sıçrama → uyarı ŞART (bu kontrol olmazsa sahte hassasiyet satarız)
jump30 = m.flight_time_jump(np.repeat(ay, 1)[::8], 30.0, np.full(T // 8 + 1, 0.20)[:len(ay[::8])])
assert jump30 is not None and jump30["warning"] is not None, "30 fps'te uyari cikmali"

# Hiç sıçrama yoksa None
assert m.flight_time_jump(np.full(200, 0.90), fps, np.full(200, 0.20)) is None

# ── 2) Tekrar sayımı: 8 tam tekrar ────────────────────────────────────
n_reps, per = 8, 30
angle = np.concatenate([
    np.concatenate([np.full(per // 2, 60.0), np.full(per // 2, 160.0)])
    for _ in range(n_reps)
])
r = m.count_reps(angle, low=90, high=140)
assert r["reps"] == n_reps, r

# Titreme sayımı patlatmamalı: eşik civarında gürültü
noisy = np.full(300, 100.0) + np.random.RandomState(0).normal(0, 3, 300)
assert m.count_reps(noisy, low=90, high=140)["reps"] == 0, "gurultu tekrar sayilmamali"

# ── 3) Kadans: bilinen frekans geri çıkmalı ──────────────────────────
fps2, hz = 60.0, 2.5
t = np.arange(0, 4, 1 / fps2)
assert abs(m.cadence_hz(np.sin(2 * np.pi * hz * t), fps2) - hz) < 0.2

# ── 4) Eklem açısı: dik açı 90 derece olmalı ─────────────────────────
lm = np.zeros((1, 33, 2))
lm[0, m.L_HIP] = [0.0, 0.0]
lm[0, m.L_KNEE] = [0.0, 1.0]
lm[0, m.L_ANKLE] = [1.0, 1.0]
assert abs(m.joint_angle(lm, m.L_HIP, m.L_KNEE, m.L_ANKLE)[0] - 90.0) < 0.01

# ── 5) Hareketlilik: duran sporcu ≈ 0, koşan > 0 ─────────────────────
still = _skeleton(60)
assert m.activity_ratio(m.normalized_joint_velocity(still, 30.0)) == 0.0

moving = _skeleton(60)
wiggle = 0.05 * np.sin(2 * np.pi * 2 * np.arange(60) / 30.0)
moving[:, m.L_WRIST, 1] = 0.4 + wiggle
moving[:, m.R_WRIST, 1] = 0.4 - wiggle
assert m.activity_ratio(m.normalized_joint_velocity(moving, 30.0)) > 0.5

# ── 6) Ölçek bağımsızlığı: sporcu kameraya 2 kat yaklaşırsa metrik AYNI kalmalı
far = _skeleton(60)
far[:, m.L_WRIST, 1] = 0.4 + wiggle
far[:, m.R_WRIST, 1] = 0.4 - wiggle
near = far * 2.0                       # her şey iki katı büyük = kameraya yaklaşmış
v_far = m.normalized_joint_velocity(far, 30.0).mean()
v_near = m.normalized_joint_velocity(near, 30.0).mean()
assert abs(v_far - v_near) / v_far < 0.01, (v_far, v_near)

print("OK — 6 kontrol gecti")
