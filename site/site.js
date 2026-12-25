(() => {
const $ = (s) => document.querySelector(s), kok = document.documentElement;
const sakin = matchMedia('(prefers-reduced-motion:reduce)').matches;
const sik = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const yum = (t) => t * t * t * (t * (t * 6 - 15) + 10);
kok.classList.add('js');

/* ---- Logonun içine dalış ---- */
const dalis = $('#dalis'), tuval = $('#y'), sozler = [...document.querySelectorAll('.soz')];
let cizY = null, yGorunur = true;
if (!sakin) {
  const gl = tuval.getContext('webgl', { antialias: false, alpha: false });
  if (gl) kurY(gl);
  new IntersectionObserver(([e]) => { yGorunur = e.isIntersecting; }).observe(dalis);
}
function kurY(gl) {
  const vs = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs = `precision highp float;uniform sampler2D r;uniform vec2 ek,kon,fare;uniform float olc,t,isik;
  void main(){
    vec2 q=(gl_FragCoord.xy-ek*.5)/min(ek.x,ek.y);q.y=-q.y;
    vec2 uv=kon+q/olc;
    float d=length(uv-vec2(.5,.45));
    uv+=fare*.006*(1.-d);
    vec3 c=vec3(0.);
    if(uv.x>0.&&uv.x<1.&&uv.y>0.&&uv.y<1.){
      c=texture2D(r,uv).rgb;
      float mx=max(c.r,max(c.g,c.b)),mn=min(c.r,min(c.g,c.b));
      float tup=smoothstep(.45,.85,mx)*smoothstep(.12,.35,mx-mn)*step(c.r,c.b+.45);
      float yol=uv.y*2.2+abs(uv.x-.5)*1.1;
      float dalga=pow(.5+.5*sin(yol*6.283-t*1.7),10.);
      c+=c*tup*dalga*1.5+vec3(.35,.8,1.)*tup*dalga*.22;
    }
    c=mix(c,vec3(.86,.96,1.),isik);
    gl_FragColor=vec4(c,1.);
  }`;
  const pr = gl.createProgram();
  for (const [tur, k] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const s = gl.createShader(tur); gl.shaderSource(s, k); gl.compileShader(s); gl.attachShader(pr, s); }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(pr, 0, 'p'); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  const u = Object.fromEntries(['ek', 'kon', 'fare', 'olc', 't', 'isik'].map((n) => [n, gl.getUniformLocation(pr, n)]));
  const im = new Image();
  im.onload = () => {
    if (im.width > gl.getParameter(gl.MAX_TEXTURE_SIZE)) return;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [a, b] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, a, b);
    kok.classList.add('gl');
    cizY = (t, v) => {
      gl.viewport(0, 0, tuval.width, tuval.height);
      gl.uniform2f(u.ek, tuval.width, tuval.height); gl.uniform2f(u.kon, v.x, v.y); gl.uniform2f(u.fare, fare.x, fare.y);
      gl.uniform1f(u.olc, v.z); gl.uniform1f(u.t, t); gl.uniform1f(u.isik, v.isik);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
  };
  im.src = innerWidth * devicePixelRatio > 1300 ? 'g/y-2560.webp' : 'g/y-1440.webp';
}
const fare = { x: 0, y: 0, hx: 0, hy: 0 };
addEventListener('pointermove', (e) => { fare.hx = e.clientX / innerWidth * 2 - 1; fare.hy = e.clientY / innerHeight * 2 - 1; }, { passive: true });

/* Kamera durakları: s = kaydırma, x/y = logoda bakılan nokta, z = yakınlık */
function kamera(s) {
  const dik = innerWidth < innerHeight;
  const D = dik
    ? [[0, .5, .64, .98], [.1, .5, .64, .98], [.3, .545, .60, 3.0], [.43, .545, .59, 3.2], [.6, .5, .47, 2.7], [.73, .47, .47, 2.8], [.9, .604, .55, 9], [1, .6035, .55, 60]]
    : [[0, .27, .47, 1.0], [.1, .27, .47, 1.0], [.3, .425, .545, 3.2], [.43, .43, .55, 3.4], [.6, .395, .43, 2.8], [.73, .39, .425, 2.9], [.9, .604, .55, 10], [1, .6035, .55, 70]];
  let i = 0; while (i < D.length - 2 && s > D[i + 1][0]) i++;
  const a = D[i], b = D[i + 1], k = yum(sik((s - a[0]) / (b[0] - a[0])));
  const z = Math.exp(Math.log(a[3]) + (Math.log(b[3]) - Math.log(a[3])) * k);
  // Konumu yakınlıkla orantılı kaydır; hedef hep çerçevede kalsın
  const kk = Math.abs(b[3] - a[3]) < .01 ? k : (1 / a[3] - 1 / z) / (1 / a[3] - 1 / b[3]);
  return { x: a[1] + (b[1] - a[1]) * kk, y: a[2] + (b[2] - a[2]) * kk, z, isik: 0 };
}

/* ---- Işıktan figür: çömelme ve sayaç ---- */
const fc = $('#figur'), f2 = fc.getContext('2d');
let figGorunur = false;
new IntersectionObserver(([e]) => { figGorunur = e.isIntersecting; if (sakin) figur(.25); }).observe(fc);
const RENK = ['#ffb43d', '#a6e34f', '#38c9e6', '#8d72ff', '#ff6bb0'];
function figur(t) {
  const c = f2, S = 2.6, faz = (t % S) / S, sayi = Math.floor(t / S) % 10 + (faz > .92 ? 1 : 0);
  const q = yum(.5 - .5 * Math.cos(faz * 2 * Math.PI));
  c.clearRect(0, 0, 900, 900);
  const bilek = [430, 760], diz = [430 + 95 * q + 12, 590 + 22 * q], kalca = [430 - 118 * q, 420 + 168 * q];
  const omuz = [kalca[0] + 14 + 92 * q, kalca[1] - 205 + 26 * q], bas = [omuz[0] + 14 + 10 * q, omuz[1] - 84];
  const dirsek = [omuz[0] + 20 + 78 * q, omuz[1] + 104 - 78 * q], el = [dirsek[0] + 14 + 84 * q, dirsek[1] + 92 - 100 * q];
  const kemik = [[bilek, [505, 772], 0], [bilek, diz, 0], [diz, kalca, 1], [kalca, omuz, 2], [omuz, dirsek, 3], [dirsek, el, 4]];
  c.lineCap = 'round';
  // zemin
  const zg = c.createRadialGradient(440, 792, 10, 440, 792, 300); zg.addColorStop(0, '#38c9e655'); zg.addColorStop(1, '#0000');
  c.fillStyle = zg; c.save(); c.translate(0, 700); c.scale(1, .12); c.fillRect(100, 400, 700, 900); c.restore();
  for (const [kal, a, bul] of [[46, .16, 26], [24, .55, 14], [7, 1, 0]]) {
    c.lineWidth = kal; c.globalAlpha = a; c.shadowBlur = bul;
    for (const [p, r, k] of kemik) { c.strokeStyle = c.shadowColor = kal === 7 ? '#fff' : RENK[k]; c.beginPath(); c.moveTo(...p); c.lineTo(...r); c.stroke(); }
    c.strokeStyle = c.shadowColor = kal === 7 ? '#fff' : RENK[3]; c.beginPath(); c.arc(bas[0], bas[1], 40, 0, 7); c.stroke();
  }
  c.globalAlpha = 1; c.shadowBlur = 0;
  // diz açısı
  const a1 = Math.atan2(kalca[1] - diz[1], kalca[0] - diz[0]), a2 = Math.atan2(bilek[1] - diz[1], bilek[0] - diz[0]);
  let fark = Math.abs(a1 - a2); if (fark > Math.PI) fark = 2 * Math.PI - fark;
  c.strokeStyle = '#d5ad66'; c.lineWidth = 4; c.beginPath(); c.arc(diz[0], diz[1], 58, a2, a1, a1 < a2 ? false : false); c.stroke();
  c.fillStyle = '#f3f4f6'; c.font = '600 34px Onest,sans-serif'; c.fillText(Math.round(fark * 57.3) + '°', diz[0] + 78, diz[1] + 10);
  c.font = '600 150px Unbounded,sans-serif'; c.fillText(String(sayi), 640, 250);
  c.font = '500 32px Onest,sans-serif'; c.fillStyle = '#a3a7ae'; c.fillText('tekrar', 646, 300);
}

/* ---- Ana döngü: yalnız görünen çizilir ---- */
const yol = $('.yol');
let son = -1;
function kare(ms) {
  requestAnimationFrame(kare);
  const t = ms / 1000;
  fare.x += (fare.hx - fare.x) * .07; fare.y += (fare.hy - fare.y) * .07;
  if (yGorunur) {
    const dpr = Math.min(devicePixelRatio, innerWidth < 800 ? 1.75 : 2), w = Math.round(tuval.clientWidth * dpr), h = Math.round(tuval.clientHeight * dpr);
    if (tuval.width !== w || tuval.height !== h) { tuval.width = w; tuval.height = h; }
    const s = sik(-dalis.getBoundingClientRect().top / (dalis.offsetHeight - innerHeight));
    if (cizY) { const v = kamera(s); v.isik = yum(sik((s - .93) / .05)) * (1 - yum(sik((s - .985) / .015))); cizY(t, v); }
    if (s !== son) {
      son = s; let en = 0;
      for (const e of sozler) {
        const a = +e.dataset.a, b = +e.dataset.b, o = sik(Math.min((s - a) / .04, (b - s) / .04 + 1));
        e.style.setProperty('--o', o); e.style.setProperty('--v', o > .01 ? 'visible' : 'hidden'); en = Math.max(en, o);
      }
      dalis.firstElementChild.style.setProperty('--perde', en);
    }
  }
  if (figGorunur) figur(t);
}
if (!sakin) {
  requestAnimationFrame(kare);
  const akt = () => {
    const r = yol.getBoundingClientRect(), k = sik((innerHeight * .85 - r.top) / (innerHeight * .75));
    yol.style.setProperty('--k0', sik(k / .35)); yol.style.setProperty('--k', yum(sik((k - .35) / .65)));
  };
  addEventListener('scroll', akt, { passive: true }); akt();
}

/* ---- Örnek kart ---- */
const kart = $('#ornek'), DAL = { bisiklet: ['Bisiklet', 'Konya', 'bisikletçi'], kayak: ['Kayak', 'Erzurum', 'kayakçı'], okculuk: ['Okçuluk', 'Ankara', 'okçu'] };
document.querySelectorAll('[data-dal]').forEach((b) => b.addEventListener('click', () => {
  document.querySelectorAll('[data-dal]').forEach((x) => x.setAttribute('aria-pressed', x === b));
  const [ad, il, kim] = DAL[b.dataset.dal], im = $('#kfoto');
  im.src = `g/${b.dataset.dal}.webp`; im.alt = `Örnek kart görseli: ${kim} figürü`;
  $('#kdal').textContent = ad; $('#kil').textContent = il;
  kart.classList.remove('degis'); void kart.offsetWidth; kart.classList.add('degis');
}));
if (!sakin) kart.parentElement.addEventListener('pointermove', (e) => {
  const r = kart.getBoundingClientRect();
  kart.style.setProperty('--x', sik((e.clientX - r.left) / r.width * 2 - 1, -1)); kart.style.setProperty('--y', sik((e.clientY - r.top) / r.height * 2 - 1, -1));
});

/* ---- Veli onayı ---- */
$('#onay').addEventListener('click', (e) => {
  const ac = e.currentTarget.getAttribute('aria-checked') !== 'true';
  e.currentTarget.setAttribute('aria-checked', ac);
  $('#kapi').classList.toggle('acik', ac);
  $('#onaydurum').textContent = ac ? 'Onay verildi. Sponsor bu kartı görebilir.' : 'Onay yok. Sponsor bu kartı göremez.';
});
})();
