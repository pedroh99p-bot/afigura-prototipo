// No Windows o Next grava __next.x/__PAGE__.txt numa pasta, mas o site pede __next.x.__PAGE__.txt. Aqui cada arquivo ganha o nome certo.
import { cpSync, readdirSync, statSync } from 'node:fs'; import { join } from 'node:path';
const anda = (dir) => { for (const n of readdirSync(dir)) { const c = join(dir, n); if (!statSync(c).isDirectory()) continue; if (n.startsWith('__next.')) achata(dir, c, n); else if (n !== '_next') anda(c); } };
const achata = (raiz, dir, nome) => { for (const n of readdirSync(dir)) { const c = join(dir, n); statSync(c).isDirectory() ? achata(raiz, c, `${nome}.${n}`) : cpSync(c, join(raiz, `${nome}.${n}`)); } };
anda('out');
