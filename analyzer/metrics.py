"""
Y SPORTS — video ölçüm metrikleri (saf hesaplama, bağımlılık: sadece numpy)

TASARIM İLKESİ — 3 Ağustos 2026 araştırmasının sonucu:
Tek kameradan MUTLAK birim (m/s, metre) güvenilir çıkmaz; ölçek belirsizdir.
Bu yüzden buradaki metriklerin neredeyse hepsi ÖLÇEKTEN BAĞIMSIZ:
birim ya saniye, ya Hertz, ya "gövde boyu/saniye", ya da sayı.

Tek istisna sıçrama: uçuş süresi yalnızca ZAMAN gerektirir (h = g·t²/8),
ölçek gerekmez — ama kare hızına çok duyarlıdır, uyarıyı okuyun.

Girdi konvansiyonu: landmarks[t, j, 0..1] = (x, y), 0-1 normalize, MediaPipe
sırası. y AŞAĞI doğru artar (görüntü koordinatı) — kod bunu varsayar.
"""
import numpy as np

G = 9.81

# MediaPipe Pose landmark indisleri (kullandıklarımız)
L_SHOULDER, R_SHOULDER = 11, 12
L_ELBOW,    R_ELBOW    = 13, 14
L_WRIST,    R_WRIST    = 15, 16
L_HIP,      R_HIP      = 23, 24
L_KNEE,     R_KNEE     = 25, 26
L_ANKLE,    R_ANKLE    = 27, 28


# ─────────────────────────────────────────────────────────────────────
# Yardımcılar
# ─────────────────────────────────────────────────────────────────────

def _mid(lm, a, b):
    """İki landmark'ın orta noktası. lm: (T, J, 2) -> (T, 2)"""
    return (lm[:, a, :] + lm[:, b, :]) / 2.0


def torso_length(lm):
    """
    Gövde uzunluğu (omuz ortası ↔ kalça ortası), kare başına.
    ÖLÇEK BİRİMİMİZ BUDUR: sporcu kameraya yaklaşıp uzaklaştıkça piksel
    değerleri değişir ama gövde de aynı oranda değişir, bölünce iptal olur.
    """
    return np.linalg.norm(_mid(lm, L_SHOULDER, R_SHOULDER) - _mid(lm, L_HIP, R_HIP), axis=1)


def joint_angle(lm, a, b, c):
    """
    b noktasındaki açı (derece). Örn. diz açısı = joint_angle(lm, HIP, KNEE, ANKLE).
    Ölçekten bağımsız — açı, mesafeye değil orana bakar.
    """
    ba = lm[:, a, :] - lm[:, b, :]
    bc = lm[:, c, :] - lm[:, b, :]
    cos = np.sum(ba * bc, axis=1) / (np.linalg.norm(ba, axis=1) * np.linalg.norm(bc, axis=1) + 1e-9)
    return np.degrees(np.arccos(np.clip(cos, -1.0, 1.0)))


def smooth(x, window=5):
    """Medyan filtre. Poz gürültüsü türev alınca patlar, önce bunu geçir."""
    if window < 3 or len(x) < window:
        return np.asarray(x, dtype=float)
    w = window if window % 2 else window + 1
    pad = w // 2
    padded = np.pad(np.asarray(x, dtype=float), pad, mode='edge')
    return np.array([np.median(padded[i:i + w]) for i in range(len(x))])


# ─────────────────────────────────────────────────────────────────────
# 1) Dikey sıçrama — uçuş süresinden
# ─────────────────────────────────────────────────────────────────────

def flight_time_jump(ankle_y, fps, torso, airborne_ratio=0.15):
    """
    Ayak bileği yüksekliğinden uçuş süresi → sıçrama yüksekliği.

    ankle_y : (T,) iki ayak bileğinin ortalama y'si (görüntü koordinatı, aşağı +)
    torso   : (T,) gövde uzunluğu — eşiği ölçekten bağımsız yapmak için
    airborne_ratio : ayak, zemin referansından gövdenin bu kadar katı
                     yukarıdaysa "havada" sayılır

    Döner: dict(height_cm, flight_time_s, takeoff_frame, landing_frame,
                frame_error_cm, warning) — sıçrama yoksa None
    """
    ankle_y = np.asarray(ankle_y, dtype=float)
    torso = np.asarray(torso, dtype=float)
    if len(ankle_y) < 5:
        return None

    ground = np.percentile(ankle_y, 90)          # ayak çoğu zaman yerde
    lift = (ground - ankle_y) / (torso + 1e-9)   # + = yukarı
    airborne = lift > airborne_ratio
    if not airborne.any():
        return None

    # En uzun kesintisiz havada bloğu = asıl sıçrama
    best_start = best_len = 0
    start = None
    for i, up in enumerate(airborne):
        if up and start is None:
            start = i
        elif not up and start is not None:
            if i - start > best_len:
                best_start, best_len = start, i - start
            start = None
    if start is not None and len(airborne) - start > best_len:
        best_start, best_len = start, len(airborne) - start
    if best_len < 2:
        return None

    t = best_len / fps
    h = G * t * t / 8.0

    # Tek karelik belirsizliğin cm karşılığı: dh/dt = g·t/4
    frame_err_cm = (G * t / 4.0) * (1.0 / fps) * 100.0

    warning = None
    if fps < 120:
        warning = (f"{fps:.0f} fps ile uçuş süresi ölçümü guvenilir degil "
                   f"(±{frame_err_cm:.1f} cm). 240 fps yavas cekim kullanin.")

    return {
        "height_cm": round(h * 100, 1),
        "flight_time_s": round(t, 3),
        "takeoff_frame": int(best_start),
        "landing_frame": int(best_start + best_len),
        "frame_error_cm": round(frame_err_cm, 1),
        "warning": warning,
    }


# ─────────────────────────────────────────────────────────────────────
# 2) Tekrar sayımı — histerezisli durum makinesi
# ─────────────────────────────────────────────────────────────────────

def count_reps(angle, low, high, min_frames=3):
    """
    Eklem açısı zaman serisinden tekrar sayar (sinav, squat, mekik...).

    İki eşik (histerezis) ŞART: tek eşikle titreme sayımı patlatır.
    Sayaç ancak açı `low` altına inip sonra `high` üstüne çıkınca artar.
    min_frames: her durumda en az bu kadar kare kalınmalı (gürültü filtresi).

    Döner: dict(reps, tempo_per_min_frames, rep_frames)
    """
    angle = np.asarray(angle, dtype=float)
    reps, rep_frames = 0, []
    state = "up"          # "up" = açık/uzanmış, "down" = kapalı/bükülmüş
    held = 0
    for i, a in enumerate(angle):
        if state == "up" and a < low:
            held += 1
            if held >= min_frames:
                state, held = "down", 0
        elif state == "down" and a > high:
            held += 1
            if held >= min_frames:
                state, held = "up", 0
                reps += 1
                rep_frames.append(i)
        else:
            held = 0
    return {"reps": reps, "rep_frames": rep_frames}


# ─────────────────────────────────────────────────────────────────────
# 3) Kadans / frekans — ölçek TAMAMEN gereksiz
# ─────────────────────────────────────────────────────────────────────

def cadence_hz(signal, fps, fmin=0.5, fmax=5.0):
    """
    Periyodik hareketin baskın frekansı (Hz). Adım sıklığı, yumruk temposu.
    Yalnızca zaman gerektirir — kamera mesafesi, ölçek, kalibrasyon hiç girmez.
    """
    x = np.asarray(signal, dtype=float)
    if len(x) < 8:
        return None
    x = x - x.mean()
    x = x * np.hanning(len(x))
    spec = np.abs(np.fft.rfft(x))
    freqs = np.fft.rfftfreq(len(x), d=1.0 / fps)
    band = (freqs >= fmin) & (freqs <= fmax)
    if not band.any() or spec[band].max() <= 0:
        return None
    return round(float(freqs[band][np.argmax(spec[band])]), 2)


# ─────────────────────────────────────────────────────────────────────
# 4) Hareketlilik — "gövde boyu / saniye" biriminde
# ─────────────────────────────────────────────────────────────────────

def normalized_joint_velocity(lm, fps, joints=None):
    """
    Kare başına toplam eklem hızı, gövde boyuna normalize.
    Birim: gövde boyu/saniye. Kamera uzaklığı iptal olur.
    Döner: (T-1,) dizi
    """
    if joints is None:
        joints = [L_WRIST, R_WRIST, L_ELBOW, R_ELBOW, L_KNEE, R_KNEE, L_ANKLE, R_ANKLE]
    torso = torso_length(lm)
    d = np.linalg.norm(np.diff(lm[:, joints, :], axis=0), axis=2)   # (T-1, J)
    scale = (torso[1:] + 1e-9) / fps
    return d.sum(axis=1) / len(joints) / scale


def activity_ratio(njv, threshold=0.15):
    """
    Sporcunun kaç karede gerçekten hareket ettiği (0-1). Birimsiz, en sağlam metrik.
    """
    njv = np.asarray(njv, dtype=float)
    return round(float((njv > threshold).mean()), 3) if len(njv) else 0.0


def direction_changes(hip_xy, fps, torso, min_speed=0.3, min_angle_deg=90.0):
    """
    Kalça merkezinin hız vektörü kaç kez >90° döndü — çeviklik göstergesi.
    Yavaş anlarda yön gürültülü olur, min_speed altındakiler sayılmaz.
    Döner: dakikada yön değiştirme sayısı
    """
    hip_xy = np.asarray(hip_xy, dtype=float)
    if len(hip_xy) < 3:
        return 0.0
    v = np.diff(hip_xy, axis=0) / ((torso[1:, None] + 1e-9) / fps)
    speed = np.linalg.norm(v, axis=1)
    changes = 0
    prev = None
    for i in range(len(v)):
        if speed[i] < min_speed:
            continue
        u = v[i] / speed[i]
        if prev is not None:
            cos = float(np.clip(np.dot(prev, u), -1.0, 1.0))
            if np.degrees(np.arccos(cos)) > min_angle_deg:
                changes += 1
        prev = u
    minutes = len(hip_xy) / fps / 60.0
    return round(changes / minutes, 1) if minutes > 0 else 0.0


def coverage_ratio(hip_xy, torso):
    """
    Kalça merkezinin gezdiği alanın gövde boyuna göre büyüklüğü.
    Saha kaplama vekili — ölçekten bağımsız.
    """
    hip_xy = np.asarray(hip_xy, dtype=float)
    if len(hip_xy) < 2:
        return 0.0
    t = float(np.median(torso)) + 1e-9
    w = (hip_xy[:, 0].max() - hip_xy[:, 0].min()) / t
    h = (hip_xy[:, 1].max() - hip_xy[:, 1].min()) / t
    return round(float(w * h), 2)
