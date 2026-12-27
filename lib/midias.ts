// Fotos e vídeos da seção "Da nossa bancada". Os arquivos ficam na pasta do servidor, fora do código.
import { createReadStream, mkdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { banco, grava, linhas } from './banco';

export type Midia = { id: string; quando: number; tipo: 'foto' | 'video'; legenda: string; ordem: number; mostra: number; largura: number; altura: number };
const pasta = () => `${process.env.DADOS_DIR}/midias`, ID = /^[0-9a-f]{8}-[0-9a-f-]{27}$/;
export const arquivo = (id: string, ext: 'jpg' | 'mp4') => `${pasta()}/${id}.${ext}`;
export const preparaPasta = () => { mkdirSync(pasta(), { recursive: true }); return pasta(); };
export const lista = (soVisiveis = false): Midia[] => banco() ? linhas<Midia>(`SELECT * FROM midias ${soVisiveis ? 'WHERE mostra=1' : ''} ORDER BY ordem, quando DESC`) : [];
export function poe(m: Pick<Midia, 'id' | 'tipo' | 'legenda' | 'largura' | 'altura'>, de: { jpg: string; mp4?: string }) {
  renameSync(de.jpg, arquivo(m.id, 'jpg')); if (de.mp4) renameSync(de.mp4, arquivo(m.id, 'mp4'));
  const primeiro = (linhas<{ n: number | null }>('SELECT MIN(ordem) n FROM midias')[0]?.n ?? 1) - 1;
  grava('INSERT INTO midias (id, quando, tipo, legenda, ordem, mostra, largura, altura) VALUES (?,?,?,?,?,1,?,?)', m.id, Date.now(), m.tipo, m.legenda, primeiro, m.largura, m.altura);
}
export function tira(id: string) { if (!ID.test(id)) return; grava('DELETE FROM midias WHERE id=?', id); for (const e of ['jpg', 'mp4'] as const) rmSync(arquivo(id, e), { force: true }); }
export const legenda = (id: string, t: string) => grava('UPDATE midias SET legenda=? WHERE id=?', t, id);
export const alterna = (id: string) => grava('UPDATE midias SET mostra=1-mostra WHERE id=?', id);
/** Sobe ou desce uma posição, trocando com a vizinha. */
export function move(id: string, d: -1 | 1) {
  const l = lista(), i = l.findIndex((m) => m.id === id), j = i + d; if (i < 0 || j < 0 || j >= l.length) return;
  [l[i], l[j]] = [l[j], l[i]]; l.forEach((m, k) => grava('UPDATE midias SET ordem=? WHERE id=?', k, m.id));
}
/** Entrega o arquivo inteiro ou só um pedaço: sem isso o vídeo não toca no iPhone. */
export function entrega(nome: string, faixa: string | null): Response {
  const m = /^([0-9a-f-]{36})\.(jpg|mp4)$/.exec(nome); if (!m || !ID.test(m[1]) || !process.env.DADOS_DIR) return new Response(null, { status: 404 });
  const f = arquivo(m[1], m[2] as 'jpg' | 'mp4'); let t: number; try { t = statSync(f).size; } catch { return new Response(null, { status: 404 }); }
  const base = { 'Content-Type': m[2] === 'jpg' ? 'image/jpeg' : 'video/mp4', 'Accept-Ranges': 'bytes', 'Cache-Control': 'public, max-age=31536000, immutable', 'X-Content-Type-Options': 'nosniff' };
  const r = /^bytes=(\d*)-(\d*)$/.exec(faixa ?? ''); let a = 0, z = t - 1, parte = false;
  if (r && (r[1] || r[2])) { a = r[1] ? +r[1] : Math.max(0, t - +r[2]); z = r[1] && r[2] ? Math.min(+r[2], t - 1) : t - 1; if (a > z) return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${t}` } }); parte = true; }
  const fluxo = createReadStream(f, { start: a, end: z });
  const corpo = new ReadableStream<Uint8Array>({ start(c) { fluxo.on('data', (d) => { c.enqueue(new Uint8Array(d as Buffer)); if ((c.desiredSize ?? 1) <= 0) fluxo.pause(); }); fluxo.on('end', () => c.close()); fluxo.on('error', (e) => c.error(e)); }, pull() { fluxo.resume(); }, cancel() { fluxo.destroy(); } });
  return new Response(corpo, { status: parte ? 206 : 200, headers: { ...base, 'Content-Length': String(z - a + 1), ...(parte && { 'Content-Range': `bytes ${a}-${z}/${t}` }) } });
}
