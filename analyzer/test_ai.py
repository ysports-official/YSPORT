"""Gemma denetimi + dokun-takip testleri (Ollama gerekmez).   python test_ai.py"""
import json, os, subprocess, sys, tempfile
from pathlib import Path

KOK = Path(__file__).parent
sys.path.insert(0, str(KOK))
from gemma_kayit import denetle, sporcu_cevap  # noqa: E402

KAYIT = json.loads((KOK / "ornek_sporcu.json").read_text(encoding="utf-8"))


def test_denetim():
    assert denetle("Eyüp'ün dikey sıçraması 48'den 52 cm'ye çıktı (%8,3).", KAYIT)[0]
    assert not denetle("Sıçraması 60 cm oldu.", KAYIT)[0]                      # uydurma sayı
    assert not denetle("Eyüp çok yetenekli, milli olur.", KAYIT)[0]            # tahmin
    assert not denetle("İleride büyük POTANSİYEL var.", KAYIT)[0]              # büyük harf
    assert not denetle("   ", KAYIT)[0]


def test_iki_redden_sonra_sablon():
    r = sporcu_cevap(KAYIT, "özetle", sor_fn=lambda p, m: "Eyüp 70 cm sıçrar, milli olacak.")
    assert r["kaynak"] == "sablon" and "48 → 52" in r["cevap"], r
    assert denetle(r["cevap"], KAYIT)[0], "şablon da denetimden geçmeli"


def test_ikinci_denemede_duzelir():
    cevaplar = iter(["Sıçrama 99 cm.", "Sıçrama 48 cm'den 52 cm'ye çıktı."])
    r = sporcu_cevap(KAYIT, "özetle", sor_fn=lambda p, m: next(cevaplar))
    assert r["kaynak"] == "model" and r["deneme"] == 2, r


def test_takip_dogru_kisiyi_izler():
    from takip import takip
    with tempfile.TemporaryDirectory() as d:
        v = os.path.join(d, "grup.mp4")
        # A: 150→450 px sağa koşar; B: 1000 px'te sabit. Dokunuş A'ya.
        # Dokulu hedefler (gerçek insan gibi kendi deseniyle hareket eder; düz renk kutu gerçekçi değil)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "lavfi", "-i", "color=c=0x3a6b35:s=1280x720:d=5:r=25",
                        "-f", "lavfi", "-i", "testsrc2=s=140x380:r=25:d=5", "-f", "lavfi", "-i", "mandelbrot=s=140x380:r=25",
                        "-filter_complex", "[0][1]overlay=x=150+60*t:y=250[a];[a][2]overlay=x=1000:y=250:shortest=1",
                        "-pix_fmt", "yuv420p", "-t", "5", v], check=True)
        r = takip(v, (150 + 70) / 1280, (250 + 190) / 720)
        son_cx = r["kutular"][-1][1]
        beklenen = (150 + 60 * 5 + 70) / 1280
        assert abs(son_cx - beklenen) < 0.08, (son_cx, beklenen)
        assert r["odak_x"] < 0.5, "B'ye (sağdaki) kaymamalı"
        assert set(r) == {"kutular", "odak_x", "kayip_orani"}, "kimlik/biyometrik alan olmamalı"


if __name__ == "__main__":
    for ad, f in list(globals().items()):
        if ad.startswith("test_"):
            f(); print("OK", ad)
