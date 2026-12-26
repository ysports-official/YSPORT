/**
 * Akış sayfası — tam ekran, dikey kaydırmalı (scroll-snap) video listesi.
 * Ekranda olan video oynar, diğerleri durur. Dokununca ses aç/kapat.
 * Veri JSON olarak gömülür; '<' kaçırılır ki metin </script> ile sayfayı bozamasın.
 */
import { renk } from '../../theme';

// MaterialDesignIcons yolları (Apache-2.0) — WebView içinde ikon fontu yok, SVG çiziliyor.
const SVG = {
  kaydet: 'M17,18L12,15.82L7,18V5H17M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z',
  kaydedildi: 'M17,3H7A2,2 0 0,0 5,5V21L12,18L19,21V5C19,3.89 18.1,3 17,3Z',
  paylas: 'M18,16.08C17.24,16.08 16.56,16.38 16.04,16.85L8.91,12.7C8.96,12.47 9,12.24 9,12C9,11.76 8.96,11.53 8.91,11.3L15.96,7.19C16.5,7.69 17.21,8 18,8A3,3 0 0,0 21,5A3,3 0 0,0 18,2A3,3 0 0,0 15,5C15,5.24 15.04,5.47 15.09,5.7L8.04,9.81C7.5,9.31 6.79,9 6,9A3,3 0 0,0 3,12A3,3 0 0,0 6,15C6.79,15 7.5,14.69 8.04,14.19L15.16,18.34C15.11,18.55 15.08,18.77 15.08,19C15.08,20.61 16.39,21.91 18,21.91C19.61,21.91 20.92,20.61 20.92,19A2.92,2.92 0 0,0 18,16.08Z',
  profil: 'M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z',
  daha: 'M16,12A2,2 0 0,1 18,10A2,2 0 0,1 20,12A2,2 0 0,1 18,14A2,2 0 0,1 16,12M10,12A2,2 0 0,1 12,10A2,2 0 0,1 14,12A2,2 0 0,1 12,14A2,2 0 0,1 10,12M4,12A2,2 0 0,1 6,10A2,2 0 0,1 8,12A2,2 0 0,1 6,14A2,2 0 0,1 4,12Z',
};

/**
 * @param videolar  [{ id, uid, url, baslik, ad, dal, onayli }]
 * @param secenek   { kayitli: [uid], profilEtiketi: 'Sponsor ol' | 'Profili gör' | null }
 */
export function akisHtml(videolar, secenek = {}) {
  const veri = JSON.stringify(videolar).replace(/</g, '\\u003c');
  const ayar = JSON.stringify({ kayitli: secenek.kayitli || [], profil: secenek.profilEtiketi || null, svg: SVG }).replace(/</g, '\\u003c');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<style>
html,body{margin:0;height:100%;background:${renk.zemin};font-family:sans-serif;color:${renk.metin}}
#akis{height:100%;overflow-y:scroll;scroll-snap-type:y mandatory}
.k{height:100%;scroll-snap-align:start;position:relative;display:flex;align-items:center;justify-content:center;background:black}
video{width:100%;height:100%;object-fit:contain}
.alt{position:absolute;left:14px;right:70px;bottom:18px;text-shadow:0 1px 4px black}
.ad{font-weight:800;font-size:17px}.dal{color:${renk.metinIkinci};font-size:14px;margin-top:2px}.bs{font-size:14px;margin-top:6px}
.onay{display:inline-block;background:${renk.basari};color:${renk.metin};font-size:11px;font-weight:800;padding:2px 6px;border-radius:6px;margin-left:6px}
.yan{position:absolute;right:10px;bottom:24px;display:flex;flex-direction:column;gap:16px;align-items:center}
.yd{display:flex;flex-direction:column;align-items:center;font-size:11px;font-weight:700;text-shadow:0 1px 3px black}
.yan button{width:48px;height:48px;border-radius:24px;border:0;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;margin-bottom:3px}
.yan svg{width:28px;height:28px;fill:${renk.metin}}
.yan .acik svg{fill:${renk.vurgu}}
.cta{display:inline-block;margin-top:10px;background:${renk.vurgu};color:${renk.metin};border:0;border-radius:10px;padding:9px 16px;font-weight:800;font-size:14px}
.ses{position:absolute;top:14px;right:14px;background:rgba(0,0,0,.55);padding:6px 10px;border-radius:14px;font-size:12px}
</style></head><body><div id="akis"></div><script>
var V=${veri}, A=${ayar}, sesli=false;
function ikon(ad){return '<svg viewBox="0 0 24 24"><path d="'+A.svg[ad]+'"/></svg>'}
function dugme(yan,ad,etiket,fn){var d=document.createElement('div');d.className='yd';var b=document.createElement('button');b.innerHTML=ikon(ad);b.setAttribute('aria-label',etiket);b.onclick=fn;d.appendChild(b);var t=document.createElement('span');t.textContent=etiket;d.appendChild(t);yan.appendChild(d);return b}
function gonder(m){window.ReactNativeWebView.postMessage(JSON.stringify(m))}
var a=document.getElementById('akis');
V.forEach(function(v){
  var k=document.createElement('div');k.className='k';
  var vd=document.createElement('video');vd.src=v.url;vd.loop=true;vd.muted=true;vd.playsInline=true;vd.preload='metadata';
  vd.onclick=function(){sesli=!sesli;document.querySelectorAll('video').forEach(function(x){x.muted=!sesli});document.querySelectorAll('.ses').forEach(function(s){s.textContent=sesli?'Ses açık':'Ses kapalı · dokun'})};
  k.appendChild(vd);
  var ses=document.createElement('div');ses.className='ses';ses.textContent='Ses kapalı · dokun';k.appendChild(ses);
  var alt=document.createElement('div');alt.className='alt';
  var ad=document.createElement('div');ad.className='ad';ad.textContent=v.ad||'Sporcu';
  if(v.onayli){var o=document.createElement('span');o.className='onay';o.textContent='ONAYLI';ad.appendChild(o)}
  var dal=document.createElement('div');dal.className='dal';dal.textContent=v.dal||'';
  var bs=document.createElement('div');bs.className='bs';bs.textContent=v.baslik||'';
  ad.onclick=function(){if(A.profil)gonder({tur:'profil',id:v.id})};
  alt.appendChild(ad);alt.appendChild(dal);alt.appendChild(bs);
  if(A.profil){var c=document.createElement('button');c.className='cta';c.textContent=A.profil;c.onclick=function(){gonder({tur:'profil',id:v.id})};alt.appendChild(c)}
  k.appendChild(alt);
  var yan=document.createElement('div');yan.className='yan';
  var kb=dugme(yan,'kaydet','Kaydet',function(){var on=A.kayitli.indexOf(v.uid)<0;
    if(on)A.kayitli.push(v.uid);else A.kayitli=A.kayitli.filter(function(x){return x!==v.uid});
    document.querySelectorAll('[data-uid="'+v.uid+'"]').forEach(function(x){x.innerHTML=ikon(on?'kaydedildi':'kaydet');x.classList.toggle('acik',on)});
    gonder({tur:'kaydet',id:v.id})});
  kb.setAttribute('data-uid',v.uid);if(A.kayitli.indexOf(v.uid)>=0){kb.innerHTML=ikon('kaydedildi');kb.classList.add('acik')}
  dugme(yan,'paylas','Paylaş',function(){gonder({tur:'paylas',id:v.id})});
  if(A.profil)dugme(yan,'profil','Profil',function(){gonder({tur:'profil',id:v.id})});
  dugme(yan,'daha','Bildir',function(){gonder({tur:'sikayet',id:v.id})});
  k.appendChild(yan);
  a.appendChild(k);
});
var g=new IntersectionObserver(function(es){es.forEach(function(e){var vd=e.target.querySelector('video');
  if(e.isIntersecting&&e.intersectionRatio>0.6){vd.play().catch(function(){})}else{vd.pause()}})},{threshold:[0,0.6,1]});
document.querySelectorAll('.k').forEach(function(k){g.observe(k)});
</script></body></html>`;
}
