/**
 * Kamera/video analiz sayfası (WebView). Yalnız poz çıkarır ve ölçer; KAYDI native taraf yazar.
 * Görüntü telefondan çıkmaz: model indirilir, çıkarım cihazda yapılır.
 *
 * Sürümler SABİT: "latest" kullanılırsa bir gün model değişir ve eski ölçümlerle karşılaştırma bozulur.
 */
import { MOTOR } from './motorKaynak.uretilmis.js';

const MP = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@1.5.0';
const MODEL = 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task';
export const VIDEO_SINIRI_SN = 60;
export const CEKIM_SINIRI_SN = 20;   // yavaş telefonda önce kaydedilir, sonra ölçülür: uzun kayıt uzun bekletir
const guvenli = (x) => JSON.stringify(x).replace(/</g, '\\u003c');

export function sayfaHtml(hareket, renk) {
  return `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,user-scalable=no">
<style>
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
html,body{margin:0;height:100%;background:${renk.zemin};color:${renk.metin};font-family:system-ui,sans-serif;overflow:hidden}
body{display:flex;flex-direction:column}
#s{position:relative;flex:1;min-height:0;overflow:hidden}
video,canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.ayna{transform:scaleX(-1)}
#b{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:28px;gap:10px}
#b b{font-size:19px}#b span{color:${renk.metinIkinci};font-size:15px;line-height:22px}
#say{position:absolute;left:16px;bottom:14px;font-size:64px;font-weight:800;line-height:1;text-shadow:0 2px 10px black;display:none}
#say small{display:block;font-size:14px;font-weight:600;margin-top:4px}
#sure{position:absolute;right:16px;bottom:18px;font-size:18px;font-weight:700;text-shadow:0 2px 8px black}
#cub{height:4px;background:${renk.yuzey2};display:none}#cub i{display:block;height:100%;width:0;background:${renk.vurgu}}
#d{display:flex;gap:10px;padding:14px 16px 18px}
button,label{flex:1;border:0;border-radius:12px;padding:15px 8px;font:700 15px system-ui;color:${renk.metin};background:${renk.yuzey2};text-align:center}
.ana{background:${renk.vurgu}}.dar{flex:0 0 52px}.yok{display:none}input{display:none}
</style></head><body>
<div id="s"><video id="v" muted playsinline></video><canvas id="c"></canvas>
<div id="b"><b id="bb"></b><span id="bs"></span></div>
<div id="say"><span id="n">0</span><small id="nb"></small></div><div id="sure"></div></div>
<div id="cub"><i id="ci"></i></div>
<div id="d"><button id="kam" class="ana">Kamerayla ölç</button><label id="vid">Videodan ölç<input id="f" type="file" accept="video/*"></label>
<button id="cev" class="dar" aria-label="Kamerayı çevir">⇄</button><button id="bit" class="ana yok">Bitir</button></div>
<script type="module">
${MOTOR}
const H = ${guvenli(hareket)};
const $ = (i) => document.getElementById(i), v = $('v'), c = $('c'), g = c.getContext('2d');
const bildir = (o) => { window.sonMesaj = o; window.ReactNativeWebView && window.ReactNativeWebView.postMessage(JSON.stringify(o)); };
const yaz = (b, s) => { $('b').style.display = b || s ? 'flex' : 'none'; $('bb').textContent = b || ''; $('bs').textContent = s || ''; };
const goster = (calisiyor) => { for (const i of ['kam', 'vid', 'cev']) $(i).classList.toggle('yok', calisiyor); $('bit').classList.toggle('yok', !calisiyor); $('say').style.display = calisiyor ? 'block' : 'none'; };
window.addEventListener('error', (e) => bildir({ tur: 'hata', mesaj: e.message || 'betik hatası' }));
yaz(H.ad, H.cekim);
// Sprint yalnız videodan ölçülür: işe yaramayan kamera düğmeleri gösterilmez.
if (H.futbol === 'sprint') { for (const i of ['kam', 'cev']) $(i).style.display = 'none'; $('vid').classList.add('ana'); }

// Futbol ölçümü (H.futbol): çekim kontrol listesi için ışık ve titreme örnekleri.
const ortam = { p: [], f: [] }, ortamOzet = () => { const md = (d) => d.length ? [...d].sort((a, b) => a - b)[d.length >> 1] : NaN; return { parlaklik: md(ortam.p), titreme: md(ortam.f) }; };
let poz = null, kisiler = null, sonKisi = -1e9, onceki = null, yon = 'environment', akis = null, sira = 0, kareler = [], damga = 0, bitisAdres = null;
async function hazirla() {
  if (poz) return poz;
  yaz('Hazırlanıyor…', 'İlk seferde ölçüm modeli indirilir. Bağlantına göre bir dakikayı bulabilir.');
  const { PoseLandmarker, FilesetResolver } = await import('${MP}/vision_bundle.mjs');
  const fs = await FilesetResolver.forVisionTasks('${MP}/wasm');
  const kur = async (runningMode, numPoses) => { const y = (delegate) => PoseLandmarker.createFromOptions(fs, { baseOptions: { modelAssetPath: '${MODEL}', delegate }, runningMode, numPoses }); try { return await y('GPU'); } catch (e) { return y('CPU'); } };
  // Ayrı model: ölçümü yapan tek kişilik takip değişmesin, eski ölçümlerle kıyas bozulmasın.
  kisiler = await kur('IMAGE', 3);
  poz = await kur('VIDEO', 1);
  return poz;
}
const CIZGI = [[11,12],[11,23],[12,24],[23,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28]];
// Model kadraj dışındaki eklemi TAHMİN eder ve güvenli gösterir; görülmeyen eklemden ölçüm üretilmez.
const kadrajda = (p) => p.x > -.02 && p.x < 1.02 && p.y > -.02 && p.y < 1.02;
// Sahne kesmesi için karenin küçük gri kopyası; öncekiyle ortalama fark (0-255).
const kc = document.createElement('canvas'); kc.width = 32; kc.height = 18; const kg = kc.getContext('2d', { willReadFrequently: true });
function sahneFarki() {
  // Yavaş telefonda kare yetişmediyse kıyaslama yapma: gecikme, sahne kesmesi gibi görünür.
  if (v.seeking) { onceki = null; return 0; }
  kg.drawImage(v, 0, 0, 32, 18);
  const p = kg.getImageData(0, 0, 32, 18).data, y = new Float32Array(576);
  for (let i = 0; i < 576; i++) y[i] = (p[4 * i] + p[4 * i + 1] + p[4 * i + 2]) / 3;
  const f = onceki ? y.reduce((a, x, i) => a + Math.abs(x - onceki[i]), 0) / 576 : 0;
  ortam.p.push(y.reduce((a, x) => a + x, 0) / 576); if (onceki) ortam.f.push(f);
  onceki = y; return f;
}
function isle(t) {
  const W = v.videoWidth, Y = v.videoHeight;
  if (!W) return;
  if (c.width !== W) { c.width = W; c.height = Y; }
  damga = Math.max(damga + 1, Math.round(t));
  const r = poz.detectForVideo(v, damga), n = r.landmarks[0], w = r.worldLandmarks[0], o = W / Y;
  kareler.push({ t, n: n ? n.map((p) => [p.x * o, p.y, kadrajda(p) ? p.visibility ?? 1 : 0]) : null, w: w ? w.map((p) => [p.x, p.y, p.z]) : null });
  const kare = kareler[kareler.length - 1];
  if (!akis || H.futbol) kare.f = sahneFarki();
  if (t - sonKisi >= (akis ? 2000 : 1000)) { sonKisi = t; kare.k = kisiler.detect(v).landmarks.map((q) => q.map((p) => [p.x * o, p.y, p.visibility ?? 1])); }
  g.clearRect(0, 0, W, Y);
  if (!n) return;
  g.lineWidth = Math.max(3, Y / 180); g.strokeStyle = '${renk.vurgu}'; g.fillStyle = 'white'; g.lineCap = 'round';
  for (const [a, b] of CIZGI) if (n[a].visibility > .35 && n[b].visibility > .35) { g.beginPath(); g.moveTo(n[a].x * W, n[a].y * Y); g.lineTo(n[b].x * W, n[b].y * Y); g.stroke(); }
  for (let i = 11; i < 29; i++) if ((i < 17 || i > 22) && n[i].visibility > .35) { g.beginPath(); g.arc(n[i].x * W, n[i].y * Y, g.lineWidth * 1.1, 0, 7); g.fill(); }
}
// Ara sayım bütün çekimi yeniden hesaplar. Dönen değer: bir sonrakine kadar beklenecek ms (sürenin en çok ~%7'si).
const kontrolYaz = () => { const k = FUTBOL.cekimKontrol(kareler.slice(-90), ortamOzet(), H.futbol); $('nb').textContent = k.liste.map((x) => (x.durum === 'yesil' ? 'Tamam: ' : x.durum === 'kirmizi' ? 'Düzelt: ' : 'Bekle: ') + x.ad).join(' · '); return k; };
const sonucAl = () => H.futbol ? FUTBOL.futbolSonuc(kareler, { ...H, huniler }, ortamOzet()) : analizEt(kareler, H);
const sayac = () => { if (H.futbol) { kontrolYaz(); return 700; } const bas = performance.now(), r = analizEt(kareler, H); $('n').textContent = r.sayac; $('nb').textContent = r.gecerli ? (r.sayacBirim === 'sn' ? 'saniye' : r.metrikler[0].ad) : r.sorun ? 'Tek sporcu, kesintisiz çekim gerekli' : 'Harekete başla'; return Math.max(700, 15 * (performance.now() - bas)); };
function bitir(kaynak) {
  sira++;
  if (akis) { akis.getTracks().forEach((x) => x.stop()); akis = null; v.srcObject = null; }
  if (bitisAdres) { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(bitisAdres); bitisAdres = null; }
  g.clearRect(0, 0, c.width, c.height); $('sure').textContent = ''; $('cub').style.display = 'none'; goster(false); yaz(H.ad, H.cekim);
  const r = sonucAl(); kareler = []; ortam.p = []; ortam.f = []; sonKisi = -1e9; onceki = null;
  bildir({ tur: 'sonuc', veri: { ...r, kaynak } });
}
const hata = (e) => {
  const izin = e && (e.name === 'NotAllowedError' || e.name === 'NotFoundError');
  sira++; if (kayit) { kayit.onstop = null; kayit.stop(); kayit = null; } if (akis) { akis.getTracks().forEach((x) => x.stop()); akis = null; } goster(false);
  yaz(izin ? 'Kameraya erişilemedi' : 'Başlatılamadı', izin ? 'Telefonun ayarlarından Y SPORTS için kamera iznini aç ya da "Videodan ölç"ü kullan.' : navigator.onLine === false ? 'İnternet yok. İlk kullanımda ölçüm modelinin inmesi gerekir.' : 'Tekrar dene. Sürerse "Videodan ölç"ü kullan.');
  bildir({ tur: 'uyari', mesaj: String(e && e.message || e) });
};
// Bu türler 30 kare/sn ister. Model yavaş telefonda karede ~80 ms sürer (canlıda 12 kare/sn): hareket önce belleğe kaydedilir, sonra kare kare ölçülür.
const HIZLI = ['vurus', 'sicrama', 'salinim'].includes(H.tur) || H.futbol === 'cmj', YAVAS_MS = 45;
let kayit = null, kareMs = 80;
function kaydet(ben) {
  const tip = ['video/mp4', 'video/webm;codecs=vp8', 'video/webm'].find((x) => window.MediaRecorder && MediaRecorder.isTypeSupported(x));
  if (!tip) return false;
  const parca = [], r = new MediaRecorder(akis, { mimeType: tip, videoBitsPerSecond: 2500000 });
  r.ondataavailable = (e) => { if (e.data.size) parca.push(e.data); };
  r.onstop = () => {
    kayit = null; clearInterval(say); $('sure').textContent = '';
    if (akis) { akis.getTracks().forEach((x) => x.stop()); akis = null; } v.srcObject = null;
    if (ben === sira) videodan(new Blob(parca, { type: tip }), 'canli');
  };
  g.clearRect(0, 0, c.width, c.height); yaz(); $('n').textContent = ''; $('nb').textContent = 'Kaydediliyor. Hareketini yap, sonra Bitir düğmesine bas.';
  const t0 = performance.now(), say = setInterval(() => { const sn = Math.floor((performance.now() - t0) / 1000); $('sure').textContent = '0:' + String(sn).padStart(2, '0'); if (ben !== sira || sn >= ${CEKIM_SINIRI_SN}) kayit && kayit.stop(); }, 250);
  kayit = r; r.start(); return true;
}
async function kamera() {
  const ben = ++sira;
  try {
    goster(true); $('say').style.display = 'none';
    akis = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: yon }, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: H.futbol ? 60 : 30 } } });
    v.srcObject = akis; for (const x of [v, c]) x.classList.toggle('ayna', yon === 'user');
    await v.play();
    // Sıçrama yüksekliği uçuş süresinden bulunur, 60 kare/sn ister. Kamera vermiyorsa kontrol listesinde bekletme, yolu söyle.
    if (H.futbol === 'cmj' && akis.getVideoTracks()[0].getSettings().frameRate < 48) { sira++; akis.getTracks().forEach((x) => x.stop()); akis = null; v.srcObject = null; goster(false); yaz('Bu ölçüm videodan yapılır', 'Telefonunun kamera uygulamasında 60 kare/sn seç ve sıçrarken kendini çek. Sonra "Videodan ölç"e bas.'); return; }
    await hazirla();
    // Modelin bu telefondaki hızı: ilk kare ısınmadır, sayılmaz.
    const ms = []; if (HIZLI) for (let i = 0; i < 6; i++) { if (ben !== sira) return; await new Promise((r) => requestAnimationFrame(r)); const a = performance.now(); isle(a); if (i) ms.push(performance.now() - a); }
    if (ms.length) kareMs = ms.sort((a, b) => a - b)[2];
    const yavas = HIZLI && kareMs > YAVAS_MS;
    if (H.futbol && !yavas) {
      if (H.futbol === 'sprint') { yaz('Kamerayla sprint', 'Sprint videodan ölçülür: huniler videonun ilk karesinde işaretlenir. "Videodan ölç"ü kullan.'); sira++; goster(false); akis.getTracks().forEach((x) => x.stop()); akis = null; return; }
      kareler = []; ortam.p = []; ortam.f = []; const bas = performance.now(); $('say').style.display = 'block';
      for (;;) { if (ben !== sira) return; const t = performance.now(); isle(t); const k = kontrolYaz(); if (k.hazir && kareler.length > 60) break; yaz('Çekim kontrolü', k.liste.filter((x) => x.durum !== 'yesil').map((x) => x.ipucu).join(' ') || 'Bekle…'); if (t - bas > 60000) return bitir('canli'); await new Promise((r) => requestAnimationFrame(r)); }
      yaz('Hazır', 'Şimdi sıçra.'); kareler = kareler.slice(-30);
    } else
    for (let i = 5; i > 0; i--) { if (ben !== sira) return; yaz(String(i), 'Yerini al, tüm vücudun görünsün'); isle(performance.now()); await new Promise((r) => setTimeout(r, 1000)); }
    if (ben !== sira) return;
    if (yavas) { goster(true); if (kaydet(ben)) return; }
    yaz(); goster(true); if (!H.futbol) kareler = []; sonKisi = -1e9; onceki = null; const t0 = performance.now(); let sonraki = 0, sn = -1, kare = -1;
    const dongu = () => {
      if (ben !== sira) return;
      const t = performance.now();
      if (v.currentTime !== kare) { kare = v.currentTime; isle(t); }
      if (t > sonraki) sonraki = t + sayac();
      const s = Math.floor((t - t0) / 1000);
      if (s !== sn) { sn = s; $('sure').textContent = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
      if (t - t0 > 180000) return bitir('canli');
      requestAnimationFrame(dongu);
    };
    dongu();
  } catch (e) { if (ben === sira) hata(e); }
}
// Sprint ölçeği: ilk karede her huniye bir kez dokunulur (huni yerini motor bilir, zamanı motor bulur).
let huniler = [];
async function huniSec(ben) {
  huniler = []; v.currentTime = 0; await new Promise((r) => { v.onseeked = r; setTimeout(r, 1500); });
  for (const m of H.huniMetre) {
    yaz(m + ' m hunisine dokun', 'Huninin dibine, koşu çizgisi üstüne dokun.');
    const x = await new Promise((r) => { c.onclick = (e) => { const b = c.getBoundingClientRect(), W = v.videoWidth, Y = v.videoHeight, o = Math.min(b.width / W, b.height / Y); r(((e.clientX - b.left - (b.width - W * o) / 2) / (W * o)) * (W / Y)); }; });
    if (ben !== sira) return;
    huniler.push({ m, x });
  }
  c.onclick = null;
}
async function videodan(dosya, kaynak = 'video') {
  const ben = ++sira;
  try {
    goster(true); for (const x of [v, c]) x.classList.remove('ayna');
    await hazirla(); if (ben !== sira) return;
    bitisAdres = URL.createObjectURL(dosya); v.src = bitisAdres;
    await new Promise((r, x) => { v.onloadeddata = r; v.onerror = () => x(new Error('Video açılamadı')); });
    if (H.futbol === 'sprint') { await huniSec(ben); if (ben !== sira) return; }
    // Tarayıcının kendi kaydında süre yazmayabilir: sona gidince öğrenilir.
    if (!Number.isFinite(v.duration)) await new Promise((r) => { const z = setTimeout(r, 4000); v.ondurationchange = () => { if (Number.isFinite(v.duration)) { clearTimeout(z); r(); } }; v.currentTime = 1e7; });
    yaz(); $('n').textContent = ''; $('nb').textContent = 'Ölçülüyor…'; $('cub').style.display = 'block'; kareler = []; ortam.p = []; ortam.f = []; sonKisi = -1e9; onceki = null;
    const son = Math.min(v.duration || 0, ${VIDEO_SINIRI_SN}),
      // Yavaş harekette 12 kare/sn yeter (motor.test.mjs bu hızda da denetler). Pedal, süpürme gibi 0,4 sn'den kısa döngüde açının uçları kaçar: iki kat sık okunur.
      adim = H.futbol ? 1 / 60 : HIZLI ? (son <= 25 ? 1 / 30 : 1 / 20) : H.tur === 'dongu' && H.p.enAz < .4 ? 1 / 24 : 1 / 12, taban = damga + 100; let ekran = 0;
    const ilerleme = (t) => { if (performance.now() > ekran) { ekran = performance.now() + sayac(); $('ci').style.width = 100 * t / son + '%'; $('sure').textContent = '%' + Math.round(100 * t / son); } };
    // Video, modelin yetişeceği hızda oynatılır: kare kare atlamaktan kat kat hızlıdır. Hız her karede yeniden ayarlanır.
    // Hızlı vuruşta kaçan kare sayıyı değiştirir: seçilen videoda o hareketler eksiksiz yoldan ölçülür.
    if (!H.futbol && (!HIZLI || kaynak === 'canli') && v.requestVideoFrameCallback) {
      let sonT = -1, onarilan = -1; const hiz = () => { v.playbackRate = Math.max(.1, Math.min(4, adim * 1000 / (kareMs * 1.7))); };
      v.muted = true; await new Promise((r) => { const z = setTimeout(r, 1500); v.onseeked = () => { clearTimeout(z); r(); }; v.currentTime = 0; });
      isle(damga + 1); kareler = []; onceki = null; ortam.p = []; ortam.f = []; sonKisi = -1e9; hiz();   // modeli video dururken ısıt
      await new Promise((r, x) => {
        let bekci; const dur = (f, e) => { clearTimeout(bekci); v.onended = null; f(e); }, canli = () => { clearTimeout(bekci); bekci = setTimeout(() => dur(r), 5000); };   // kare gelmiyorsa takılıp kalma
        const kare = (_, m) => {
          if (ben !== sira || m.mediaTime >= son) return dur(r);
          // Telefon yetişemeyip boşluk bıraktıysa geri sar, daha yavaş oynat: kaçan kare kaçan tekrar demektir. Aynı yer bir kez onarılır.
          if (sonT >= 0 && m.mediaTime - sonT > adim * 2.5 && onarilan !== sonT) {
            onarilan = sonT; kareMs *= 1.3; hiz(); v.pause(); canli();
            v.onseeked = () => { v.onseeked = null; v.requestVideoFrameCallback(kare); v.play().catch((e) => dur(x, e)); };
            v.currentTime = sonT + adim; return;
          }
          clearTimeout(bekci);
          try { if (m.mediaTime >= sonT + adim * .9) { const a = performance.now(); sonT = m.mediaTime; const agir = taban + sonT * 1000 - sonKisi >= 1000; if (agir) v.pause(); isle(taban + sonT * 1000); ilerleme(sonT); if (agir) v.play().catch((e) => dur(x, e)); else { kareMs += (performance.now() - a - kareMs) * .15; hiz(); } } } catch (e) { return dur(x, e); }
          canli(); v.requestVideoFrameCallback(kare);
        };
        v.onended = () => dur(r); v.requestVideoFrameCallback(kare); canli(); v.play().catch((e) => dur(x, e));
      });
      v.pause(); v.playbackRate = 1;
      if (ben === sira) bitir(kaynak);
      return;
    }
    // Hızlı vuruş, futbol testleri ve eski tarayıcı: kare kare gezilir, hiçbir kare kaçmaz.
    for (let t = 0; t < son; t += adim) {
      if (ben !== sira) return;
      await new Promise((r) => { const z = setTimeout(r, 1500); v.onseeked = () => { clearTimeout(z); r(); }; v.currentTime = t; });
      isle(taban + t * 1000);
      ilerleme(t);
    }
    bitir(kaynak);
  } catch (e) { if (ben === sira) { hata(e); if (/açılamadı/.test(e.message)) yaz('Video açılamadı', 'Başka bir video seç. MP4 en güvenlisidir.'); } }
}
$('kam').onclick = kamera; $('cev').onclick = () => { yon = yon === 'user' ? 'environment' : 'user'; yaz(yon === 'user' ? 'Ön kamera' : 'Arka kamera', H.cekim); };
$('f').onchange = (e) => { const d = e.target.files[0]; e.target.value = ''; if (d) videodan(d); };
$('bit').onclick = () => { if (kayit) kayit.stop(); else if (kareler.length) bitir(akis ? 'canli' : 'video'); else { sira++; hata({ message: 'iptal' }); yaz(H.ad, H.cekim); } };
bildir({ tur: 'hazir' });
</script></body></html>`;
}
