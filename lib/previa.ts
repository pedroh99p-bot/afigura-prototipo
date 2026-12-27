// A prévia pela foto: manda a foto e um boneco nosso de exemplo para o gerador de imagem do Google e devolve o desenho. Só roda no servidor.
// Sem GEMINI_API_KEY, a parte da foto não aparece no site.
import { readFileSync } from 'node:fs';
import { banco, grava, linha } from './banco';

const chave = () => process.env.GEMINI_API_KEY?.trim() ?? '';
/** Teto por dia, para a conta do Google nunca surpreender. PREVIAS_DIA muda o número. */
const TETO = () => { const n = Number(process.env.PREVIAS_DIA); return Number.isInteger(n) && n > 0 ? Math.min(n, 1000) : 60; };
export const POR_CONTATO = 3;
const hoje = () => Math.floor((Date.now() - 3 * 3_600_000) / 86_400_000);
export const feitas = () => linha<{ n: number }>('SELECT n FROM geradas WHERE dia=?', hoje())?.n ?? 0;
export const teto = TETO;
export const ligada = () => !!chave();
export const temPrevia = () => { try { return !!chave() && !!banco() && feitas() < TETO(); } catch { return false; } };
/** Guarda a vez antes de gastar. false: o dia já deu. */
const reserva = () => !!grava('INSERT INTO geradas VALUES (?,1) ON CONFLICT(dia) DO UPDATE SET n=n+1 WHERE n<?', hoje(), TETO());
const devolve = () => grava('UPDATE geradas SET n=n-1 WHERE dia=? AND n>0', hoje());

const JEITO: Record<string, string> = {
  toyart: 'Designer toy style: oversized rounded head about half of the total height, two solid black round eyes with no pupils, tiny simple nose, no mouth unless there is a beard, small compact body.',
  caricatura: 'Caricature figurine style: big expressive head, slightly exaggerated smile and facial features, lively eyes, small body, friendly and flattering.',
  realista: 'Realistic figurine style: natural human proportions, faithful face, natural eyes and expression, detailed clothing.',
};
type Pedido = { estilo: string; pessoas: number; pets: number; nome: string };
function texto({ estilo, pessoas, pets, nome }: Pedido) {
  const letras = nome.replace(/[^\p{L}\p{N} &.'-]/gu, '').trim().slice(0, 24), n = pessoas + pets;
  const quem = [pessoas && `${pessoas} ${pessoas === 1 ? 'person' : 'people'}`, pets && `${pets} ${pets === 1 ? 'pet' : 'pets'}`].filter(Boolean).join(' and ');
  return `Image 1 is a customer photo. Image 2 is only a style sample from our shop: copy its style, finish and black base, never its character, hair, clothes or name.
Create one product photo of a 3D printed, hand painted collectible figure of the ${quem} in image 1${n > 1 ? ', all standing together on one single base, in the same order as in the photo' : ''}.
${JEITO[estilo] ?? JEITO.toyart}
Keep the likeness from image 1: hair shape and color, skin tone, glasses, beard, freckles, clothing and accessories${pets ? ', fur color and markings, ears, collar' : ''}.
Full body, standing, facing the camera, matte finish. Low round matte black base${letras ? ` with the raised cream letters "${letras}" on its front` : ' with no text on it'}.
Plain warm cream background, soft studio light, soft shadow, the whole figure and base inside the frame with some space around.
No other text, no logo, no box, no hands, no extra people.`;
}
const amostra = (p: Pedido) => readFileSync(`${process.cwd()}/public/img/ref-${p.pessoas ? p.estilo : 'pet'}.jpg`).toString('base64');
const URL_BASE = process.env.PUBLICADO === '1' ? 'https://generativelanguage.googleapis.com' : process.env.GEMINI_URL ?? 'https://generativelanguage.googleapis.com';

export type Saida = { imagem: Buffer } | { erro: 'foto' | 'cheio' | 'fora' };
export async function gera(p: Pedido, foto: string): Promise<Saida> {
  if (!reserva()) return { erro: 'cheio' };
  try {
    const r = await fetch(`${URL_BASE}/v1beta/interactions`, { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(80_000), headers: { 'Content-Type': 'application/json', 'x-goog-api-key': chave(), 'Api-Revision': '2026-05-20' },
      body: JSON.stringify({ model: process.env.GEMINI_MODELO?.trim() || 'gemini-nano-banana-3', input: [{ type: 'image', mime_type: 'image/jpeg', data: foto }, { type: 'image', mime_type: 'image/jpeg', data: amostra(p) }, { type: 'text', text: texto(p) }], response_format: { type: 'image', mime_type: 'image/jpeg', aspect_ratio: '3:4', image_size: '1K' } }) });
    const j = await r.json().catch(() => null) as { steps?: { type: string; content?: { type: string; data?: string }[] }[]; error?: { code?: string | number; message?: string } } | null;
    const dado = j?.steps?.filter((s) => s.type === 'model_output').flatMap((s) => s.content ?? []).find((c) => c.type === 'image')?.data;
    if (r.ok && dado) { const imagem = Buffer.from(dado, 'base64'); if (tipoDe(imagem)) return { imagem }; }
    if (!r.ok) devolve();   // só devolve a vez quando o Google disse não: resposta sem imagem ou perdida no caminho pode ter sido cobrada
    if (r.ok || (r.status === 400 && /safety|prohibited|jailbreak|blocklist|blocked/i.test(`${j?.error?.code} ${j?.error?.message}`))) return { erro: 'foto' };   // o Google recusou esta foto
    console.error(`[previa] ${r.status} ${String(j?.error?.code ?? '').slice(0, 60)}`); return { erro: 'fora' };   // sem a mensagem inteira: ela pode trazer dado da conta
  } catch (e) { console.error(`[previa] ${e instanceof Error ? e.name : 'erro'}`); return { erro: 'fora' }; }
}
/** Confere pelos primeiros bytes, não pelo nome do arquivo. */
export const tipoDe = (b: Buffer) => (b.length > 1000 && b.length < 12_000_000 ? b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff])) ? 'image/jpeg' : b.subarray(0, 4).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47])) ? 'image/png' : '' : '');
