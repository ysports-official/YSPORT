// node src/ai/uret.mjs — motoru, analiz sayfasına gömülecek metne çevirir.
import fs from 'node:fs';
export const cevir = () => {
  const k = fs.readFileSync(new URL('./motor.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
    .replace(/^export \{.*\};\n?$/m, '').replace(/^\/\*\*[\s\S]*?\*\/\n/, '')
    // Futbol ölçümü kendi kapsamında: yardımcı adları (medyan vb.) motorla çakışmasın.
    + '\nconst FUTBOL = (() => {\n' + fs.readFileSync(new URL('./futbolOlcum.js', import.meta.url), 'utf8').replace(/\r\n/g, '\n')
      .replace(/^\/\*\*[\s\S]*?\*\/\n/, '').replace(/^export /gm, '') + '\nreturn { futbolSonuc, cekimKontrol };\n})();\n';
  return '// ÜRETİLMİŞ DOSYA — elle düzenlemeyin. Kaynak: motor.js · node src/ai/uret.mjs\nexport const MOTOR = ' + JSON.stringify(k) + ';\n';
};
if (process.argv[1]?.endsWith('uret.mjs')) fs.writeFileSync(new URL('./motorKaynak.uretilmis.js', import.meta.url), cevir());
