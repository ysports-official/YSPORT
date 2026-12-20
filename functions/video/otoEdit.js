// Y SPORTS otomatik video edit motoru — yalnızca FFmpeg (açık kaynak, harici bağımlılık yok).
// Sporcunun yüklediği klipler → her klipten en hareketli an → 9:16 → geçişli birleştirme
// → isim/branş kartı → müzik + ses dengeleme → paylaşıma hazır MP4.
//
// CLI:  node functions/video/otoEdit.js --cikti out.mp4 --sporcu "Eyüp" --brans "Voleybol" [--muzik parca.mp3] klip1.mp4 klip2.mp4 ...
// Kod:  import { otoEdit } from './video/otoEdit.js'
import { spawn } from 'node:child_process';
import { mkdtempSync, writeFileSync, readdirSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { pathToFileURL } from 'node:url';

const FFMPEG = process.env.FFMPEG || 'ffmpeg';
const FFPROBE = process.env.FFPROBE || 'ffprobe';
const W = 1080, H = 1920, FPS = 30, GECIS = 0.4;

function calistir(cmd, args) {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, { windowsHide: true });
    let out = '', err = '';
    p.stdout.on('data', (d) => (out += d));
    p.stderr.on('data', (d) => (err += d));
    p.on('error', reject);
    p.on('close', (code) => (code === 0 ? resolve({ out, err }) : reject(new Error(`${cmd} çıkış ${code}: ${err.slice(-1500)}`))));
  });
}

async function incele(dosya) {
  const { out } = await calistir(FFPROBE, ['-v', 'error', '-show_entries', 'format=duration:stream=codec_type', '-of', 'json', dosya]);
  const j = JSON.parse(out);
  return { sure: Number(j.format.duration) || 0, sesVar: j.streams.some((s) => s.codec_type === 'audio') };
}

// Kare başına sahne değişim puanı (hareket göstergesi): [{t, puan}]
async function hareketPuanlari(dosya) {
  const { out } = await calistir(FFMPEG, ['-v', 'error', '-i', dosya, '-an', '-vf',
    "scale=160:-2,select='gte(scene,0)',metadata=print:file=-", '-f', 'null', '-']);
  const kareler = [];
  let t = null;
  for (const satir of out.split(/\r?\n/)) {
    const mt = satir.match(/pts_time:([\d.]+)/);
    if (mt) t = Number(mt[1]);
    const ms = satir.match(/lavfi\.scene_score=([\d.]+)/);
    if (ms && t !== null) kareler.push({ t, puan: Number(ms[1]) });
  }
  return kareler;
}

// Saf fonksiyon: [kenar, sure-kenar] içinde toplam hareketi en yüksek `uzunluk` sn'lik pencerenin başlangıcı.
export function enIyiPencere(kareler, sure, uzunluk, kenar = 0.3) {
  const basMin = Math.min(kenar, Math.max(0, sure - uzunluk));
  const basMax = Math.max(basMin, sure - uzunluk - kenar);
  if (!kareler.length || basMax <= basMin) return basMin;
  let enIyi = basMin, enIyiPuan = -1;
  for (let bas = basMin; bas <= basMax + 1e-9; bas += 0.1) {
    let toplam = 0;
    for (const k of kareler) if (k.t >= bas && k.t < bas + uzunluk) toplam += k.puan;
    if (toplam > enIyiPuan) { enIyiPuan = toplam; enIyi = bas; }
  }
  return Math.round(enIyi * 100) / 100;
}

// Saf fonksiyon: klip sayısına göre klip başı süre (toplam ~hedef sn, klip başı 2–5 sn).
export function klipSuresi(klipSayisi, hedef = 20) {
  return Math.min(5, Math.max(2, (hedef + (klipSayisi - 1) * GECIS) / klipSayisi));
}

function muzikSec(muzik) {
  if (!muzik) return null;
  if (!existsSync(muzik)) throw new Error(`Müzik bulunamadı: ${muzik}`);
  if (extname(muzik)) return muzik; // dosya
  const parcalar = readdirSync(muzik).filter((f) => /\.(mp3|m4a|wav|ogg|flac)$/i.test(f));
  if (!parcalar.length) return null;
  return join(muzik, parcalar[Math.floor(Math.random() * parcalar.length)]);
}

export async function otoEdit({ klipler, cikti, sporcu = '', brans = '', muzik = null, hedefSure = 20, odaklar = [],
  font = process.env.YSPORTS_FONT || 'C:/Windows/Fonts/arialbd.ttf' }) {
  if (!klipler?.length) throw new Error('En az bir klip gerekli');
  const gecici = mkdtempSync(join(tmpdir(), 'ysports-edit-'));
  try {
    const uzunluk = klipSuresi(klipler.length, hedefSure);
    const parcalar = [];
    for (const k of klipler) {
      const { sure, sesVar } = await incele(k);
      const len = Math.min(uzunluk, Math.max(0.5, sure - 0.1));
      const bas = enIyiPencere(await hareketPuanlari(k), sure, len);
      parcalar.push({ dosya: k, bas, len, sesVar });
    }
    const toplam = parcalar.reduce((a, p) => a + p.len, 0) - GECIS * (parcalar.length - 1);
    const muzikDosya = muzikSec(muzik);

    const args = ['-y', '-v', 'error'];
    for (const p of parcalar) args.push('-ss', String(p.bas), '-t', String(p.len), '-i', p.dosya);
    const mIdx = parcalar.length;
    if (muzikDosya) args.push('-stream_loop', '-1', '-i', muzikDosya);
    else args.push('-f', 'lavfi', '-i', // müzik yoksa sentetik 120 BPM ritim
      "aevalsrc='0.6*sin(2*PI*55*t)*exp(-25*mod(t,0.5))+0.08*(random(0)-0.5)*exp(-60*mod(t+0.25,0.5))':s=44100:c=stereo");

    const f = [];
    parcalar.forEach((p, i) => {
      const odak = odaklar[i];
      if (Number.isFinite(odak)) {
        // "Dokun ve takip et" (analyzer/takip.py odak_x): 9:16 kadraj sporcuya ortalanır
        f.push(`[${i}:v]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H}:x='min(max(${odak}*iw-${W}/2\\,0)\\,iw-${W})':y=(ih-${H})/2,fps=${FPS},setsar=1,format=yuv420p,eq=contrast=1.05:saturation=1.12,trim=duration=${p.len},setpts=PTS-STARTPTS[v${i}]`);
      } else
      // 9:16 — dikey değilse bulanık arka plan + ortalanmış video
      f.push(`[${i}:v]split[a${i}][b${i}]`,
        `[a${i}]scale=${W}:${H}:force_original_aspect_ratio=increase,crop=${W}:${H},boxblur=30:2[bg${i}]`,
        `[b${i}]scale=${W}:${H}:force_original_aspect_ratio=decrease[fg${i}]`,
        `[bg${i}][fg${i}]overlay=(W-w)/2:(H-h)/2,fps=${FPS},setsar=1,format=yuv420p,eq=contrast=1.05:saturation=1.12,trim=duration=${p.len},setpts=PTS-STARTPTS[v${i}]`);
      f.push(p.sesVar
        ? `[${i}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=duration=${p.len},asetpts=PTS-STARTPTS[s${i}]`
        : `anullsrc=r=44100:cl=stereo,atrim=duration=${p.len}[s${i}]`);
    });
    // Geçişli birleştirme
    let v = 'v0', s = 's0', ofset = parcalar[0].len;
    for (let i = 1; i < parcalar.length; i++) {
      ofset -= GECIS;
      f.push(`[${v}][v${i}]xfade=transition=fade:duration=${GECIS}:offset=${ofset.toFixed(3)}[vx${i}]`,
        `[${s}][s${i}]acrossfade=d=${GECIS}[sx${i}]`);
      v = `vx${i}`; s = `sx${i}`; ofset += parcalar[i].len;
    }
    // Yazılar (textfile → Türkçe karakter/kaçış sorunu yok)
    const yazi = (ad, metin) => { const yol = join(gecici, ad); writeFileSync(yol, metin, 'utf8'); return yol.replace(/\\/g, '/').replace(/:/g, '\\:'); };
    const fnt = font.replace(/\\/g, '/').replace(/:/g, '\\:');
    const son = Math.max(0, toplam - 2).toFixed(2);
    const metinler = [];
    if (sporcu) metinler.push(`drawtext=fontfile='${fnt}':textfile='${yazi('ad.txt', sporcu.toLocaleUpperCase('tr'))}':fontsize=96:fontcolor=white:borderw=5:bordercolor=black@0.7:x=(w-tw)/2:y=h*0.70:enable='lt(t,3)':alpha='min(1,t/0.4)'`);
    if (brans) metinler.push(`drawtext=fontfile='${fnt}':textfile='${yazi('brans.txt', brans)}':fontsize=60:fontcolor=0xFFC400:borderw=4:bordercolor=black@0.7:x=(w-tw)/2:y=h*0.70+120:enable='lt(t,3)'`);
    metinler.push(`drawtext=fontfile='${fnt}':textfile='${yazi('marka.txt', 'Y SPORTS')}':fontsize=110:fontcolor=white:borderw=6:bordercolor=0xFFC400:x=(w-tw)/2:y=(h-th)/2:enable='gte(t,${son})'`);
    f.push(`[${v}]${metinler.join(',')},fade=t=in:d=0.4,fade=t=out:st=${(toplam - 0.5).toFixed(2)}:d=0.5[vout]`);
    // Müzik + orijinal ses, sosyal medya ses seviyesi (-14 LUFS)
    f.push(`[${mIdx}:a]aformat=sample_rates=44100:channel_layouts=stereo,atrim=duration=${toplam.toFixed(3)},afade=t=in:d=0.5,afade=t=out:st=${(toplam - 1.5).toFixed(2)}:d=1.5,volume=0.8[m]`,
      `[${s}]volume=0.35[o]`,
      `[m][o]amix=inputs=2:duration=first:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11[aout]`);

    args.push('-filter_complex', f.join(';'), '-map', '[vout]', '-map', '[aout]',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-pix_fmt', 'yuv420p', '-r', String(FPS),
      '-c:a', 'aac', '-b:a', '192k', '-ar', '44100', '-movflags', '+faststart', '-t', toplam.toFixed(3), cikti);
    await calistir(FFMPEG, args);
    return { cikti, sure: Number(toplam.toFixed(2)), parcalar, muzik: muzikDosya || 'sentetik-ritim' };
  } finally {
    rmSync(gecici, { recursive: true, force: true });
  }
}

// CLI
if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const a = process.argv.slice(2), o = { klipler: [] };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--odak') { o.odaklar = a[++i].split(',').map((x) => (x === '' ? null : Number(x))); continue; }
    const anahtar = { '--cikti': 'cikti', '--sporcu': 'sporcu', '--brans': 'brans', '--muzik': 'muzik', '--sure': 'hedefSure' }[a[i]];
    if (anahtar) o[anahtar] = anahtar === 'hedefSure' ? Number(a[++i]) : a[++i];
    else o.klipler.push(a[i]);
  }
  if (!o.cikti || !o.klipler.length) {
    console.error('Kullanım: node otoEdit.js --cikti out.mp4 [--sporcu Ad] [--brans Branş] [--muzik dosya|klasör] [--sure 20] [--odak 0.4,,0.6] klip1 klip2 ...');
    process.exit(1);
  }
  otoEdit(o).then((r) => console.log(JSON.stringify(r, null, 2))).catch((e) => { console.error(e.message); process.exit(1); });
}
