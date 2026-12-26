/**
 * Test kuklası: bilinen sayıda hareket yapan 3B çöp adam → MediaPipe biçiminde kareler.
 * Eklemler ileri kinematikle kurulur (gerçekçi uzuv boyları), sonra kameraya izdüşürülür.
 * poz(t) → { govde, yan, yaw, kalcaY, x, bacak:[sol,sağ]{kalca,diz,ac}, kol:[sol,sağ]{omuz,dirsek,ac} } (derece)
 */
const R = Math.PI / 180;
export function kukla(poz, { sure = 12, fps = 30, kamera = 0, gurultu = 0.004, tohum = 7, kayip = 0 } = {}) {
  let s = tohum; const rs = () => ((s = (s * 16807) % 2147483647) / 2147483647 - 0.5) * 2;
  const kareler = [];
  for (let i = 0; i < sure * fps; i++) {
    const t = i / fps, p = { govde: 0, yan: 0, yaw: 0, kalcaY: null, x: 0, y: 0, ...poz(t) };
    const bacak = [0, 1].map((k) => ({ kalca: 0, diz: 0, ac: 0, ...p.bacak?.[k] })), kol = [0, 1].map((k) => ({ omuz: 5, dirsek: 10, ac: 0, ...p.kol?.[k] }));
    // Eksenler: x ileri, y aşağı, z sporcunun SOLU (-) / SAĞI (+)
    const yon = (a, ac, z) => [Math.sin(a * R) * Math.cos(ac * R), Math.cos(a * R) * Math.cos(ac * R), z * Math.sin(ac * R)];
    const top = (a, d, u) => a.map((v, e) => v + d[e] * u);
    const H = [0, 0, 0], g = [Math.sin(p.govde * R), -Math.cos(p.govde * R) * Math.cos(p.yan * R), Math.sin(p.yan * R)];
    const N = Array.from({ length: 33 }, () => null), gv = 0.5;
    const O = top(H, g, gv);
    [0, 1].forEach((k) => {
      const z = k ? 1 : -1;
      const h = [H[0], H[1], z * 0.12], o = [O[0], O[1], O[2] + z * 0.18];
      const dz = top(h, yon(bacak[k].kalca, bacak[k].ac, z), 0.42), ay = top(dz, yon(bacak[k].kalca - bacak[k].diz, bacak[k].ac, z), 0.42);
      const di = top(o, yon(kol[k].omuz + p.govde, kol[k].ac, z), 0.29), bi = top(di, yon(kol[k].omuz + kol[k].dirsek + p.govde, kol[k].ac, z), 0.26);
      Object.assign(N, { [23 + k]: h, [11 + k]: o, [25 + k]: dz, [27 + k]: ay, [13 + k]: di, [15 + k]: bi });
    });
    N[0] = top(O, g, 0.25);
    const c = Math.cos(p.yaw * R), q = Math.sin(p.yaw * R);
    const don = (v, A, B) => [v[0] * A + v[2] * B, v[1], -v[0] * B + v[2] * A];
    const D = N.map((v) => (v ? don(v, c, q) : N[0]));
    // Ayak yerdeyse kalça yüksekliği bacaktan gelir; verilmişse serbest (sıçrama, yatma)
    const yer = p.kalcaY == null ? -Math.max(D[27][1], D[28][1]) : -p.kalcaY;
    const kc = Math.cos(kamera * R), ks = Math.sin(kamera * R);
    const w = D.map((v) => don(v, kc, ks)); // kamera ekseni: x sağ, y aşağı, z derinlik
    const n = w.map((v) => [0.8 + (v[0] + p.x) * 0.36 + rs() * gurultu, 0.9 + (v[1] + yer + p.y) * 0.36 + rs() * gurultu, rs() * 0.5 + 0.5 < kayip ? 0.1 : 0.95]);
    kareler.push({ t: t * 1000, n, w: w.map((v) => v.map((x) => x + rs() * gurultu * 2)) });
  }
  return kareler;
}
export const dalga = (t, per, faz = 0) => (1 - Math.cos(2 * Math.PI * (t / per + faz))) / 2;   // 0→1→0
