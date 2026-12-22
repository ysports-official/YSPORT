/**
 * AI kamera sayfasinin (app_bundle.html, #pg50) gorunumu.
 * HTML dosyasi degismez (OTA hash dogrulamasi); AIScreen bunlari telefondaki kopyaya yazar.
 * renk disaridan verilir ki dosya node ile test edilebilsin.
 */
export const aiCss = (r) => `
#pg50{--card:${r.yuzey};--border:${r.cizgi};--border2:${r.cizgi};--muted:${r.metinIkinci};--blue:${r.vurgu};--purple:${r.vurgu};--pur-light:${r.metin};--gold:${r.metin};background:${r.zemin} !important}
#pg50 .tb-title{font-size:17px;font-weight:800}
#pg50 #aiSportSelect{font-size:15px !important;padding:11px 12px !important;background:${r.yuzey2} !important}
#pg50 #aiTimer{font-size:17px !important}
#pg50 #aiStatusBadge{font-size:14px !important;white-space:normal !important;width:max-content;box-sizing:border-box}
#pg50 #aiStartBtn,#pg50 #aiStopBtn{font-size:15px !important;padding:14px !important}
#pg50 #aiStartBtn{background:${r.vurgu} !important}
#pg50 #aiLiveMetrics div,#pg50 #aiResultsPanel{font-size:12px}
#pg50 #aiLiveMetrics div>div>div:last-child{font-size:12px !important}
#pg50 #aiResultsPanel{max-height:55vh;overflow-y:auto}
#pg50 #aiResultsPanel div{font-size:13px !important}
#pg50 #aiResultsPanel [id^=res]:not(#resWeakSide){font-size:24px !important}
#pg50 #aiResultsPanel button{font-size:15px !important;padding:14px !important;background:${r.vurgu} !important}
#pg50 div:has(>#resMaxForce),#pg50 div:has(>#resSgsGain){display:none}
#toast{opacity:0;background:${r.yuzey2} !important;font-size:14px !important}
#toast.show{opacity:1}
`.replace(/\n/g, '');

/** Sayfaya gomulen betik. Metin olarak durur: Hermes Function.toString ile kaynak vermez. */
export const AI_METIN_JS = String.raw`function metinTemizle(m) {
  return m
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
    .replace(/Firestore'a Kaydet & SGS Güncelle/, 'Seansı kaydet')
    .replace('Kamera Başlatmak İçin Aşağıdaki Butona Bas', 'Başlamak için "Kamera Başlat"a dokun')
    .replace('MediaPipe yükleniyor', 'Hareket tanıma yükleniyor');
}`;
