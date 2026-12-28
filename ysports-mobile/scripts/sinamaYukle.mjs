// tamSinama.mjs için: uzantısız içe aktarmaları çözer, FirebaseConfig yerine oturumu değiştirilebilen bir kopya koyar.
import { registerHooks } from 'node:module';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const SAHTE = 'data:text/javascript,' + encodeURIComponent('export let db, auth, storage = null; export const gir = (o) => { db = o.db; auth = o.auth; }; globalThis.__gir = gir;');
registerHooks({
  resolve(ad, b, sonraki) {
    if (/\/FirebaseConfig$/.test(ad)) return { url: SAHTE, shortCircuit: true };
    if (ad.startsWith('.') && !b.parentURL?.includes('node_modules') && !/\.\w+$/.test(ad)) { const u = new URL(ad + '.js', b.parentURL); if (existsSync(fileURLToPath(u))) return sonraki(u.href, b); }
    return sonraki(ad, b);
  },
});
