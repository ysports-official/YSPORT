/** SHA-256 (FIPS 180-4) — uygulamada yerleşik özet işlevi yok, yeni paket OTA ile gelmez. Kuraldaki hashing.sha256 ile aynı sonucu verir. */
const K = [], H0 = [];
for (let n = 2; K.length < 64; n++) {
  let asal = true;
  for (let i = 2; i * i <= n; i++) if (n % i === 0) { asal = false; break; }
  if (!asal) continue;
  const kesir = (x) => ((x - Math.floor(x)) * 2 ** 32) | 0;
  if (H0.length < 8) H0.push(kesir(Math.sqrt(n)));
  K.push(kesir(Math.cbrt(n)));
}
const don = (x, n) => (x >>> n) | (x << (32 - n));

export function sha256(metin) {
  const b = [...unescape(encodeURIComponent(metin))].map((c) => c.charCodeAt(0)), uz = b.length;
  b.push(0x80);
  while (b.length % 64 !== 56) b.push(0);
  for (let i = 7; i >= 0; i--) b.push(Math.floor((uz * 8) / 2 ** (8 * i)) & 255);
  const h = [...H0], w = new Array(64);
  for (let o = 0; o < b.length; o += 64) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) { const j = o + i * 4; w[i] = (b[j] << 24) | (b[j + 1] << 16) | (b[j + 2] << 8) | b[j + 3]; continue; }
      const x = w[i - 15], y = w[i - 2];
      w[i] = (w[i - 16] + (don(x, 7) ^ don(x, 18) ^ (x >>> 3)) + w[i - 7] + (don(y, 17) ^ don(y, 19) ^ (y >>> 10))) | 0;
    }
    let [a, c, d, e, f, g, k, l] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (l + (don(f, 6) ^ don(f, 11) ^ don(f, 25)) + ((f & g) ^ (~f & k)) + K[i] + w[i]) | 0;
      const t2 = ((don(a, 2) ^ don(a, 13) ^ don(a, 22)) + ((a & c) ^ (a & d) ^ (c & d))) | 0;
      l = k; k = g; g = f; f = (e + t1) | 0; e = d; d = c; c = a; a = (t1 + t2) | 0;
    }
    [a, c, d, e, f, g, k, l].forEach((x, i) => { h[i] = (h[i] + x) | 0; });
  }
  return h.map((x) => (x >>> 0).toString(16).padStart(8, '0')).join('');
}
