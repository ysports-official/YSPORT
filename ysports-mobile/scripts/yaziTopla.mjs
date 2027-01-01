// Uygulamadaki ve sitedeki, kullanıcının görebileceği bütün yazıları toplar: [{ yer: 'dosya:satır', metin }].
import { readFileSync, readdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from '@babel/parser';

const APP = fileURLToPath(new URL('..', import.meta.url)), KOK = join(APP, '..');
const dosyalar = (d, uz) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? dosyalar(join(d, e.name), uz) : e.name.endsWith(uz) ? [join(d, e.name)] : []));
// Bilerek yanlış yazılmış sınav soruları ve denetçi örnekleri; kullanıcı görmez.
const ATLA = /services\/excel\.js$|ajanSinavi\.js$|Vakalari\.js$|yazimAjani\.js$|yazimSozlugu\.js$|data\/ilceler\.js$|\.uretilmis\.js$/;
/** Türkçe harfsiz ekran kimlikleri (gezinti adı); ekranda yazmaz. */
const EKRAN = /^(Kesfet|Buyume)$/;
/** Kod değil yazı: boşluk ya da Türkçe harf içerir, ya da büyük harfle başlayan bir sözcüktür. */
const yaziMi = (m) => /\p{L}{2}/u.test(m) && !/^(https?:|[\w./@-]*\/[\w./@-]+$|#|[MmLlCc]\s?-?\d)/.test(m) && (/[çğıöşüÇĞİÖŞÜ]/.test(m) || /\p{L}\s+\p{L}/u.test(m) || /^[A-Z][a-z]{2,}[.!?…]?$/.test(m));

function kaynak(yol) {
  const l = [], ad = relative(KOK, yol).replaceAll('\\', '/');
  const ekle = (n, m) => {
    m = m.split(/\|[a-z](?=:|$)/)[0];   // "Şut tekniği|a:sut_ayak": ardı kimliktir
    if (/<(script|style|div|body|canvas)\b/.test(m)) { l.push(...ayikla(m, ad, n.loc.start.line, true)); return; }   // uygulama içindeki gömülü sayfa
    // Küçük harfli, Türkçe harfsiz ve noktasız dizge arama anahtarı ya da kimliktir; ekrandaki yazı büyük harfle başlar.
    if (n.type === 'StringLiteral' && /^[a-z0-9 _|*?()[\]+:.,-]+$/.test(m)) return;
    if (EKRAN.test(m)) return;
    if (yaziMi(m)) l.push({ yer: `${ad}:${n.loc.start.line}`, metin: m });
  };
  const gez = (n, ust) => {
    if (!n || typeof n.type !== 'string') return;
    if (/^(Import|ExportAll)/.test(n.type)) return;
    // console.warn ve geliştirici iletileri kullanıcıya görünmez
    if (n.type === 'CallExpression' && n.callee.object?.name === 'console') return;
    if (n.type === 'JSXText') ekle(n, n.value.replace(/\s+/g, ' ').trim());
    else if (n.type === 'StringLiteral' && !(ust?.type === 'ObjectProperty' && ust.key === n)) ekle(n, n.value);
    else if (n.type === 'TemplateLiteral') ekle(n, n.quasis.map((q) => q.value.cooked).join('{}'));   // {} = değişken
    for (const k in n) { if (k === 'loc' || /omments$/.test(k)) continue; const v = n[k]; if (Array.isArray(v)) v.forEach((x) => gez(x, n)); else if (v && typeof v === 'object') gez(v, n); }
  };
  gez(parse(readFileSync(yol, 'utf8'), { sourceType: 'module', plugins: ['jsx'] }).program);
  return l;
}
const HTML = { '&amp;': '&', '&nbsp;': ' ', '&quot;': '"', '&#39;': "'", '&lt;': '<', '&gt;': '>' };
/** HTML'deki yazılar; satir: sayfanın başladığı satır. gomulu: betiğin içindeki tırnaklı yazılar da alınır. */
function ayikla(html, ad, satir, gomulu) {
  const l = [], betik = [];
  // İngilizce bölüm Türkçe denetlenmez.
  html = html.replace(/<(\w+)[^>]*\blang="en"[^>]*>[\s\S]*?<\/\1>/g, (x) => x.replace(/[^\n]/g, ''));
  const t = html.replace(/<(script|style)\b[\s\S]*?(<\/\1>|$)|<!--[\s\S]*?-->/g, (x, tur) => { if (tur === 'script' && gomulu) betik.push(x); return x.replace(/[^\n]/g, ''); });
  // Satır içi etiketler sözcüğü bölmez.
  for (const p of t.replace(/<\/?(b|strong|em|i|a|span|br|small|sup)\b[^>]*>/g, (x, _, i, tum) => (/^<(br|\/?span)/.test(x) || /^<\/a>\s*<a\b/.test(tum.slice(i, i + 200)) ? ' ' : '')).split(/(<[^>]*>)/)) {
    const m = p.replace(/&[#\w]+;/g, (x) => HTML[x] ?? ' ').replace(/\s+/g, ' ').trim();
    if (!p.startsWith('<') && yaziMi(m)) l.push({ yer: `${ad}:${satir + p.match(/^\s*/)[0].split('\n').length - 1}`, metin: m });
    satir += p.split('\n').length - 1;
  }
  for (const b of betik) for (const [, , m] of b.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.)*)\1/g)) if (/[çğıöşüÇĞİÖŞÜ]/.test(m) && !/[;={}<>]/.test(m)) l.push({ yer: `${ad}:${satir}`, metin: m });
  return l;
}
const sayfa = (yol) => ayikla(readFileSync(yol, 'utf8'), relative(KOK, yol).replaceAll('\\', '/'), 1, false);
export function yazilariTopla() {
  const js = [join(APP, 'App.js'), ...dosyalar(join(APP, 'src'), '.js')].filter((f) => !ATLA.test(f.replaceAll('\\', '/')));
  return [...js.flatMap(kaynak), ...dosyalar(join(KOK, 'site'), '.html').flatMap(sayfa)];
}
