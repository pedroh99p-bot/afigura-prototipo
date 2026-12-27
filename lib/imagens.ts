// Fotos que o cliente manda para a prévia e as prévias prontas. Ficam na pasta do servidor, só o painel abre, e somem em 60 dias.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { grava, linhas } from './banco';

const pasta = () => `${process.env.DADOS_DIR}/fotos`;
export const FICA = 60 * 86_400_000;
export function guarda(contato: number, tipo: 'foto' | 'previa', estilo: string, dado: Buffer) {
  const id = crypto.randomUUID(); mkdirSync(pasta(), { recursive: true }); writeFileSync(`${pasta()}/${id}.jpg`, dado, { mode: 0o600 });
  grava('INSERT INTO imagens VALUES (?,?,?,?,?)', id, contato, Date.now(), tipo, estilo); return id;
}
export const le = (id: string) => { try { return readFileSync(`${pasta()}/${id}.jpg`); } catch { return null; } };
export const imagensDe = (contato: number) => linhas<{ id: string; quando: number; tipo: string; estilo: string }>('SELECT id, quando, tipo, estilo FROM imagens WHERE contato=? ORDER BY quando DESC', contato);
/** Apaga do disco o que saiu do banco: assim nenhum arquivo fica para trás. */
export function varre() {
  grava('DELETE FROM imagens WHERE quando<?', Date.now() - FICA);
  const ficam = new Set(linhas<{ id: string }>('SELECT id FROM imagens').map((x) => `${x.id}.jpg`));
  try { for (const f of readdirSync(pasta())) if (/^[0-9a-f-]{36}\.jpg$/.test(f) && !ficam.has(f)) rmSync(`${pasta()}/${f}`); } catch { /* a pasta nasce na primeira foto */ }
}
