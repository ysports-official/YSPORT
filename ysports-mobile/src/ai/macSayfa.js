/**
 * Maç analizi sayfası (WebView): video ya da canlı süre + olay düğmeleri. Ağ kullanmaz, video telefondan çıkmaz.
 * Yalnız ham olayları gönderir; hesap ve kayıt native tarafta (services/macKurallari.js).
 */
const guvenli = (x) => JSON.stringify(x).replace(/</g, '\\u003c');

export function macSayfaHtml(olaylar, renk) {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{margin:0;height:100%;background:${renk.zemin};color:${renk.metin};font-family:system-ui,sans-serif;overflow:hidden}
body{display:flex;flex-direction:column}
button,label{border:0;border-radius:12px;font:700 15px system-ui;color:${renk.metin};background:${renk.yuzey2};text-align:center;touch-action:manipulation}
button:active{opacity:.6}
.yok{display:none!important}input[type=file]{display:none}
#bas{flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:24px}
#bas p{margin:0 0 10px;color:${renk.metinIkinci};font-size:15px;line-height:22px;text-align:center}
#bas button,#bas label{padding:17px;display:block}.ana{background:${renk.vurgu}!important}
#is{flex:1;min-height:0;display:flex;flex-direction:column}
#ust{position:relative;background:${renk.zemin}}
video{display:block;width:100%;height:36vh;object-fit:contain}
#saat{font-size:44px;font-weight:800;text-align:center;padding:12px 0 4px;font-variant-numeric:tabular-nums}
.v #saat{position:absolute;right:10px;top:8px;font-size:17px;padding:4px 9px;border-radius:8px;background:${renk.zemin}}
#kon{display:flex;gap:8px;padding:8px 12px}#kon button{flex:1;padding:12px 4px;font-size:14px}
#cizgi{width:100%;margin:0;padding:0 12px;accent-color:${renk.vurgu};height:22px}
#liste{flex:1;overflow-y:auto;padding:4px 12px}
.o{display:flex;align-items:center;gap:8px;margin-bottom:8px}
.o span{flex:1;font-size:16px;font-weight:600}
.o button{width:76px;height:52px;font-size:18px}.o .tek{width:160px}
.i{background:${renk.basariSis}!important;color:${renk.basari}!important}.z{background:${renk.hataSis}!important;color:${renk.hata}!important}
#alt{display:flex;gap:8px;align-items:center;padding:8px 12px 14px}
#son{flex:1;color:${renk.metinIkinci};font-size:14px;line-height:18px}
#alt button{padding:14px 16px}
</style></head><body>
<div id="bas"><p>Videoyu izle ya da sahanın kenarında say: her olayda düğmesine bas. Yalnız kendi hareketlerini say.</p>
<label class="ana">Videodan say<input id="f" type="file" accept="video/*"></label><button id="canli">Canlı say</button></div>
<div id="is" class="yok"><div id="ust"><video id="v" playsinline></video><div id="saat">0:00</div></div>
<input id="cizgi" type="range" min="0" max="1000" value="0" aria-label="Videoda konum">
<div id="kon"><button id="g">−5 sn</button><button id="oy">Oynat</button><button id="i">+5 sn</button><button id="hz">1x</button></div>
<div id="liste"></div>
<div id="alt"><div id="son"></div><button id="geri">Geri al</button><button id="bit" class="ana">Bitir</button></div></div>
<script>
const O = ${guvenli(olaylar)}, $ = (i) => document.getElementById(i), v = $('v');
const bildir = (o) => { window.sonMesaj = o; window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o)); };
let video = false, olay = [], enUzak = 0, gecen = 0, basladi = 0;
// Canlıda duraklatma: gecen, biten dilimlerin toplamı; basladi 0 ise saat durmuştur.
const simdi = () => video ? v.currentTime : (gecen + (basladi ? Date.now() - basladi : 0)) / 1000;
const sa = (t) => Math.floor(t / 60) + ':' + String(Math.floor(t % 60)).padStart(2, '0');
const dugme = (sinif, yazi, is, etiket) => { const b = document.createElement('button'); b.className = sinif; b.textContent = yazi; b.onclick = is; if (etiket) b.setAttribute('aria-label', etiket); return b; };
for (const o of O) {
  const d = document.createElement('div'), s = document.createElement('span'); d.className = 'o'; s.textContent = o.ad; d.append(s);
  const ekle = (x) => () => { olay.push(x === undefined ? { k: o.k, t: simdi() } : { k: o.k, t: simdi(), s: x }); ciz(); };
  if (o.tur === 'isabet') { o.d = [dugme('i', '', ekle(1), o.ad + ' başarılı'), dugme('z', '', ekle(0), o.ad + ' başarısız')]; } else o.d = [dugme('tek', '', ekle(), o.ad)];
  d.append(...o.d); $('liste').append(d);
}
const cizim = (yol) => '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" aria-hidden="true"><path d="' + yol + '"/></svg> ';
const TIK = cizim('M4 13l5 5L20 6'), CARPI = cizim('M5 5l14 14M19 5L5 19');
function ciz() {
  for (const o of O) {
    const l = olay.filter((x) => x.k === o.k);
    if (o.tur === 'isabet') { const b = l.filter((x) => x.s).length; o.d[0].innerHTML = TIK + b; o.d[1].innerHTML = CARPI + (l.length - b); } else o.d[0].textContent = l.length;
  }
  const s = olay[olay.length - 1], o = s && O.find((x) => x.k === s.k);
  $('son').textContent = s ? 'Son: ' + o.ad + (o.tur === 'isabet' ? (s.s ? ' başarılı' : ' başarısız') : '') + ' · ' + sa(s.t) : 'Henüz olay yok';
  bildir({ tur: 'adet', n: olay.length });
}
function oynatYaz() { $('oy').textContent = (video ? !v.paused : basladi) ? 'Duraklat' : video ? 'Oynat' : 'Devam et'; }
function ac() {
  $('bas').classList.add('yok'); $('is').classList.remove('yok'); $('ust').classList.toggle('v', video);
  for (const x of ['v', 'cizgi', 'g', 'i', 'hz']) $(x).classList.toggle('yok', !video);
  oynatYaz(); ciz();
}
$('f').onchange = (e) => {
  const d = e.target.files[0]; if (!d) return;
  video = true; v.src = URL.createObjectURL(d); ac();
  v.onerror = () => { video = false; $('is').classList.add('yok'); $('bas').classList.remove('yok'); document.querySelector('#bas p').textContent = 'Bu video açılamadı. Başka bir video seç ya da canlı say.'; };
  v.onplay = v.onpause = oynatYaz;
  v.play().catch(() => {});
};
$('canli').onclick = () => { basladi = Date.now(); ac(); };
$('oy').onclick = () => { if (video) { if (v.paused) v.play().catch(() => {}); else v.pause(); } else { if (basladi) { gecen += Date.now() - basladi; basladi = 0; } else basladi = Date.now(); oynatYaz(); } };
const kay = (n) => () => { v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + n)); };
$('g').onclick = kay(-5); $('i').onclick = kay(5);
$('hz').onclick = () => { const h = [1, .5, .25, 2], n = h[(h.indexOf(v.playbackRate) + 1) % 4]; v.playbackRate = n; $('hz').textContent = String(n).replace('.', ',') + 'x'; };
$('cizgi').oninput = (e) => { if (v.duration) v.currentTime = v.duration * e.target.value / 1000; };
$('geri').onclick = () => { olay.pop(); ciz(); };
$('bit').onclick = () => {
  if (!olay.length) { $('son').textContent = 'Önce en az bir olay say'; return; }
  if (video) v.pause(); else if (basladi) { gecen += Date.now() - basladi; basladi = 0; }
  oynatYaz();
  // Video: izlenen son nokta. Canlı: geçen süre. Saymaya devam edilebilsin diye olaylar silinmez.
  bildir({ tur: 'sonuc', veri: { sure: Math.max(1, video ? Math.max(enUzak, v.currentTime) : simdi(), ...olay.map((x) => x.t)), olaylar: olay, kaynak: video ? 'video' : 'canli' } });
};
setInterval(() => { const t = simdi(); if (video) { if (!v.paused) enUzak = Math.max(enUzak, t); if (v.duration) $('cizgi').value = 1000 * t / v.duration; } $('saat').textContent = sa(t); }, 200);
</script></body></html>`;
}
