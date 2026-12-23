/** Paketsiz .xlsx yazıcı (saf). ZIP sıkıştırmasız; birkaç yüz satır için fazlası gerekmez. */
const kac = (s) => String(s ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bayt = (s) => Uint8Array.from((encodeURIComponent(s).match(/%[0-9A-F]{2}|[^%]/g) ?? []).map((x) => (x.length === 3 ? parseInt(x.slice(1), 16) : x.charCodeAt(0))));
const TABLO = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (a) => { let c = 0xFFFFFFFF; for (const b of a) c = TABLO[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
const sayi = (n, b) => Array.from({ length: b }, (_, i) => (n >>> (8 * i)) & 255);

function zip(dosyalar) {
  const parca = [], dizin = []; let yer = 0;
  for (const [ad, metin] of dosyalar) {
    const a = bayt(ad), v = bayt(metin);
    // 1 Ocak 1980: dosya tarihi önemsiz, sabit kalsın ki çıktı tekrarlanabilir olsun.
    const ortak = [20, 0, 0, 8, 0, 0, 0, 0, 33, 0, ...sayi(crc(v), 4), ...sayi(v.length, 4), ...sayi(v.length, 4), ...sayi(a.length, 2), 0, 0];
    parca.push([0x50, 0x4B, 3, 4, ...ortak], a, v);
    dizin.push([0x50, 0x4B, 1, 2, 20, 0, ...ortak, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, ...sayi(yer, 4)], a);
    yer += 30 + a.length + v.length;
  }
  const boy = dizin.reduce((t, x) => t + x.length, 0), n = dosyalar.length;
  const hepsi = [...parca, ...dizin, [0x50, 0x4B, 5, 6, 0, 0, 0, 0, ...sayi(n, 2), ...sayi(n, 2), ...sayi(boy, 4), ...sayi(yer, 4), 0, 0]];
  const cik = new Uint8Array(yer + boy + 22); let i = 0;
  for (const x of hepsi) { cik.set(x, i); i += x.length; }
  return cik;
}

const sutun = (i) => String.fromCharCode(65 + i);   // ponytail: 26 sütuna kadar
function hucre(d, r, c) {
  const yer = `${sutun(c)}${r}`;
  if (d === null || d === undefined || d === '') return '';
  // Excel günü: 1899-12-30'dan beri geçen yerel gün.
  if (d instanceof Date) return `<c r="${yer}" s="2"><v>${(d.getTime() - d.getTimezoneOffset() * 60000) / 86400000 + 25569}</v></c>`;
  if (typeof d === 'number') return Number.isFinite(d) ? `<c r="${yer}"><v>${d}</v></c>` : '';
  return `<c r="${yer}"${r === 1 ? ' s="1"' : ''} t="inlineStr"><is><t xml:space="preserve">${kac(d)}</t></is></c>`;
}
const BAS = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const NS = 'http://schemas.openxmlformats.org/';
function sayfa({ genislik, basliklar, satirlar }) {
  const l = [basliklar, ...satirlar];
  return `${BAS}<worksheet xmlns="${NS}spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`
    + `<cols>${genislik.map((g, i) => `<col min="${i + 1}" max="${i + 1}" width="${g}" customWidth="1"/>`).join('')}</cols>`
    + `<sheetData>${l.map((s, i) => `<row r="${i + 1}">${s.map((d, c) => hucre(d, i + 1, c)).join('')}</row>`).join('')}</sheetData>`
    + `<autoFilter ref="A1:${sutun(basliklar.length - 1)}${l.length}"/></worksheet>`;
}

/** @param sayfalar [{ ad, genislik:[], basliklar:[], satirlar:[[]] }] @returns Uint8Array */
export function xlsxYap(sayfalar) {
  const n = sayfalar.map((_, i) => i + 1);
  return zip([
    ['[Content_Types].xml', `${BAS}<Types xmlns="${NS}package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${n.map((i) => `<Override PartName="/xl/worksheets/sheet${i}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`],
    ['_rels/.rels', `${BAS}<Relationships xmlns="${NS}package/2006/relationships"><Relationship Id="rId1" Type="${NS}officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
    ['xl/workbook.xml', `${BAS}<workbook xmlns="${NS}spreadsheetml/2006/main" xmlns:r="${NS}officeDocument/2006/relationships"><sheets>${sayfalar.map((s, i) => `<sheet name="${kac(s.ad)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets></workbook>`],
    ['xl/_rels/workbook.xml.rels', `${BAS}<Relationships xmlns="${NS}package/2006/relationships">${n.map((i) => `<Relationship Id="rId${i}" Type="${NS}officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i}.xml"/>`).join('')}<Relationship Id="rId${n.length + 1}" Type="${NS}officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
    ['xl/styles.xml', `${BAS}<styleSheet xmlns="${NS}spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="dd\\.mm\\.yyyy\\ hh:mm"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1F2937"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf/><xf fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf numFmtId="164" applyNumberFormat="1"/></cellXfs></styleSheet>`],
    ...sayfalar.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sayfa(s)]),
  ]);
}
