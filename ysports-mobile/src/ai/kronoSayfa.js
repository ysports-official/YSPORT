/**
 * Video kronometre (WebView): videoyu kare kare gez, anı işaretle. Ağ kullanmaz, video telefondan çıkmaz.
 * Zaman, ekrandaki karenin kendi damgasıdır (requestVideoFrameCallback); hesap native tarafta (sahaTestKurallari.js).
 */
export function kronoSayfaHtml(adlar, renk) {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent;user-select:none}
html,body{margin:0;height:100%;background:${renk.zemin};color:${renk.metin};font-family:system-ui,sans-serif;overflow:hidden}
body{display:flex;flex-direction:column}
button,label{border:0;border-radius:12px;font:700 15px system-ui;color:${renk.metin};background:${renk.yuzey2};text-align:center;touch-action:manipulation}
button:active{opacity:.6}button:disabled{opacity:.4}
.yok{display:none!important}input[type=file]{display:none}.ana{background:${renk.vurgu}!important}
#bas{flex:1;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:24px}
#bas p{margin:0 0 10px;color:${renk.metinIkinci};font-size:15px;line-height:22px;text-align:center}#bas label{padding:17px;display:block}
#is{flex:1;min-height:0;display:flex;flex-direction:column}
video{display:block;width:100%;flex:1;min-height:0;object-fit:contain;background:${renk.zemin}}
#cizgi{width:100%;margin:6px 0 0;padding:0 12px;accent-color:${renk.vurgu};height:24px}
.s{display:flex;gap:8px;padding:6px 12px}.s button{flex:1;padding:13px 4px;font-size:14px}
#yv{align-items:center;font-size:13px;color:${renk.metinIkinci}}#yv button{flex:0 0 46px;padding:9px 0;font-size:13px}#yv span{flex:1;line-height:17px}
.sec{background:${renk.metin}!important;color:${renk.zemin}!important}
#bil{padding:4px 14px;font-size:13px;line-height:18px;color:${renk.metinIkinci};min-height:44px}
#alt{padding-bottom:14px!important}#alt button{padding:15px 6px;font-size:15px}#alt .ana{flex:2}
</style></head><body>
<div id="bas"><p>Telefonu sabitle, yandan ve ayaklar görünecek şekilde çek. Ağır çekim daha doğru sonuç verir.</p>
<label class="ana">Video seç<input id="f" type="file" accept="video/*"></label></div>
<div id="is" class="yok"><video id="v" playsinline muted></video>
<input id="cizgi" type="range" min="0" max="1000" value="0" aria-label="Videoda konum">
<div class="s"><button id="g5">−10 kare</button><button id="g">−1 kare</button><button id="oy">Oynat</button><button id="i">+1 kare</button><button id="i5">+10 kare</button></div>
<div class="s" id="yv"><span>Video ağır çekim mi? Kaç kat yavaş?</span></div>
<div id="bil"></div>
<div class="s" id="alt"><button id="geri">Geri al</button><button id="isr" class="ana" disabled>Hazırlanıyor…</button><button id="bit" disabled>Hesapla</button></div></div>
<script>
const AD = ${JSON.stringify(adlar).replace(/</g, '\\u003c')}, $ = (i) => document.getElementById(i), v = $('v');
const bildir = (o) => { window.sonMesaj = o; window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o)); };
let isaret = [], kare = 0, yavas = 1, an = 0, hazir = false, surukle = false, hedef = null;
const izle = !!v.requestVideoFrameCallback;
const yaz2 = (n) => n.toFixed(2).replace('.', ',');
for (const n of [1, 2, 4, 8]) { const b = document.createElement('button'); b.textContent = n === 1 ? 'Hayır' : n + 'x'; b.onclick = () => { yavas = n; ciz(); }; b.dataset.n = n; $('yv').append(b); }
function ciz(uyari) {
  for (const b of $('yv').querySelectorAll('button')) b.classList.toggle('sec', +b.dataset.n === yavas);
  const ad = AD[isaret.length];
  $('isr').textContent = !hazir ? 'Hazırlanıyor…' : ad ? ad + ' burada' : 'Hepsi işaretli'; $('isr').disabled = !hazir || !ad;
  $('bit').disabled = isaret.length < 2; $('geri').disabled = !isaret.length;
  $('bil').textContent = uyari || (hazir ? 'Kare ' + (Math.round(an / kare) + 1) + ' · saniyede ' + Math.round(yavas / kare) + ' kare' : '') + (isaret.length ? ' · ' + isaret.map((t, i) => AD[i] + ' ' + yaz2(t) + ' sn').slice(-3).join(', ') : '');
  bildir({ tur: 'adet', n: isaret.length });
}
const dinle = () => v.requestVideoFrameCallback((_, m) => { an = m.mediaTime; if (!surukle && v.duration) $('cizgi').value = 1000 * an / v.duration; if (hazir) ciz(); dinle(); });
/** Kare süresini videonun kendisinden ölç: çeyrek hızda birkaç kare oynat, aralıkların ortancasını al. */
function olc() {
  const z = []; let bitti = false;
  const son = () => {
    if (bitti) return; bitti = true; v.pause(); v.playbackRate = 1;
    const f = z.slice(1).map((x, i) => x - z[i]).filter((x) => x > 0.0005).sort((a, b) => a - b);
    if (f.length < 4) { kapat('Bu videonun kareleri okunamadı. Başka bir video dene.'); return; }
    kare = f[Math.floor(f.length / 2)]; v.currentTime = 0; hazir = true; dinle(); ciz();
  };
  const al = (_, m) => { z.push(m.mediaTime); if (z.length >= 14) son(); else if (!bitti) v.requestVideoFrameCallback(al); };
  v.requestVideoFrameCallback(al); v.playbackRate = 0.25; v.onended = son; setTimeout(son, 6000); v.play().catch(() => {});
}
function kapat(m) { $('is').classList.add('yok'); $('bas').classList.remove('yok'); document.querySelector('#bas p').textContent = m; }
$('f').onchange = (e) => {
  const d = e.target.files[0]; if (!d) return;
  if (!izle) { kapat('Telefonunun Android System WebView bileşeni eski. Play Store\\'dan güncelleyip yeniden dene.'); return; }
  isaret = []; hazir = false; hedef = null;
  $('bas').classList.add('yok'); $('is').classList.remove('yok'); ciz();
  v.onerror = () => kapat('Bu video açılamadı. Başka bir video seç.');
  v.onloadeddata = () => { v.onloadeddata = null; olc(); };
  v.src = URL.createObjectURL(d);
};
// Kare aralığının ortasına gidilir; sınırda kalıp komşu kareye düşmesin. Hızlı basışlar birikir.
const git = (n) => { if (!hazir) return; v.pause(); const b = hedef === null ? an : hedef; hedef = Math.max(0, Math.min((v.duration || 0) - kare, b + n * kare)); v.currentTime = hedef + kare / 2; };
v.onseeked = () => { hedef = null; };
v.onplay = v.onpause = () => { $('oy').textContent = v.paused ? 'Oynat' : 'Duraklat'; };
$('g').onclick = () => git(-1); $('i').onclick = () => git(1); $('g5').onclick = () => git(-10); $('i5').onclick = () => git(10);
$('oy').onclick = () => { if (!hazir) return; if (v.paused) v.play().catch(() => {}); else v.pause(); };
$('cizgi').oninput = (e) => { if (!hazir) return; surukle = true; v.pause(); v.currentTime = v.duration * e.target.value / 1000; };
$('cizgi').onchange = () => { surukle = false; };
$('isr').onclick = () => {
  if (!v.paused) v.pause();
  if (hedef !== null || v.seeking) return;   // kare henüz ekrana gelmedi
  if (isaret.length && an <= isaret[isaret.length - 1]) { ciz('Bu an, önceki işaretten sonra olmalı. İleri git ya da geri al.'); return; }
  isaret.push(an); ciz();
};
$('geri').onclick = () => { isaret.pop(); ciz(); };
$('bit').onclick = () => bildir({ tur: 'sonuc', veri: { isaret, kare, yavas } });
</script></body></html>`;
}
