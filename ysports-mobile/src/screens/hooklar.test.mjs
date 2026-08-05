// node src/screens/hooklar.test.mjs
//
// REACT HOOK KURALI KORUMASI
// React, her render'da AYNI SAYIDA hook çağrılmasını şart koşar. Bir bileşende
// erken `return` varsa ve ondan SONRA hook çağrılıyorsa, render sayısı
// değiştiğinde React şu hatayı fırlatır:
//   "Rendered more hooks than during the previous render"
// ...ve ekran çöker.
//
// GERÇEKTEN OLDU: SporcuDashboardScreen'de `if (loading) return ...` satırının
// altında bir useEffect vardı. İlk render'da 10, veri gelince 11 hook
// çağrılıyordu — panel açılır açılmaz çöküyordu.
//
// Bu test bileşen gövdelerini tarar; bundler/emulator gerektirmez.
import assert from 'node:assert';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const BURASI = path.dirname(fileURLToPath(import.meta.url));
const APP = path.resolve(BURASI, '..', '..');
const projeRequire = createRequire(path.join(APP, 'package.json'));
const babel = projeRequire('@babel/core');
const traverse = projeRequire('@babel/traverse').default;

const HOOK = /^use[A-Z]/;

const jsDosyalari = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap(e => {
  const p = path.join(dir, e.name);
  if (e.isDirectory()) return jsDosyalari(p);
  return /\.js$/.test(e.name) ? [p] : [];
});

const hedefler = jsDosyalari(path.join(APP, 'src'))
  .concat([path.join(APP, 'App.js')].filter(fs.existsSync));

const sorunlar = [];

for (const f of hedefler) {
  const ast = babel.parseSync(fs.readFileSync(f, 'utf8'), {
    filename: f, presets: ['babel-preset-expo'],
    configFile: false, babelrc: false, ast: true, code: false,
  });

  traverse(ast, {
    Function(p) {
      // Yalnızca bileşen gövdeleri: içinde en az bir hook çağrısı olan bloklar
      const govde = p.node.body;
      if (!govde || govde.type !== 'BlockStatement') return;

      let ilkReturnSatiri = null;
      const hooklar = [];

      for (const st of govde.body) {
        // Bu döngü SADECE en üst seviyeye bakar; hook'lar zaten en üst
        // seviyede olmak zorunda (koşul/döngü içinde olamazlar).
        if (st.type === 'IfStatement' && ilkReturnSatiri === null) {
          const icerik = st.consequent;
          const donuyor = icerik.type === 'ReturnStatement'
            || (icerik.type === 'BlockStatement'
                && icerik.body.some(x => x.type === 'ReturnStatement'));
          if (donuyor) ilkReturnSatiri = st.loc?.start.line ?? 0;
        }
        if (st.type === 'ReturnStatement' && ilkReturnSatiri === null) {
          ilkReturnSatiri = st.loc?.start.line ?? 0;
        }

        // Bu ifadenin içinde hook çağrısı var mı?
        const metin = JSON.stringify(st);
        const eslesme = metin.match(/"name":"(use[A-Z][A-Za-z]*)"/g) || [];
        for (const m of eslesme) {
          const ad = m.match(/"name":"(use[A-Z][A-Za-z]*)"/)[1];
          if (HOOK.test(ad)) hooklar.push({ ad, satir: st.loc?.start.line ?? 0 });
        }
      }

      if (ilkReturnSatiri === null) return;
      for (const h of hooklar) {
        if (h.satir > ilkReturnSatiri) {
          sorunlar.push(
            `  ${path.relative(APP, f)}:${h.satir}  ${h.ad}() — ` +
            `satır ${ilkReturnSatiri}'deki erken return'den SONRA`);
        }
      }
    },
  });
}

assert.deepEqual([...new Set(sorunlar)], [],
  'Erken return SONRASI hook cagrisi — React "Rendered more hooks" ile COKER:\n'
  + [...new Set(sorunlar)].join('\n'));

console.log(`OK — ${hedefler.length} dosya, erken return sonrasi hook YOK`);
