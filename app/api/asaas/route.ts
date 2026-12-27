import { createHash, timingSafeEqual } from 'node:crypto';
import { registra, situacao } from '@/lib/asaas';
import { grava } from '@/lib/banco';
import { conhece, muda } from '@/lib/crm';
import { REF } from '@/lib/pagar.mjs';
import { corpo } from '@/lib/porta';

const resumo = (t: string) => createHash('sha256').update(t).digest(), diz = (status: number) => new Response(null, { status });
/** O Asaas avisa que um pagamento mudou. O aviso só acorda o site: quem diz se está pago é a consulta direta ao Asaas. */
export async function POST(q: Request) {
  const chave = process.env.ASAAS_WEBHOOK_TOKEN?.trim() ?? '', veio = q.headers.get('asaas-access-token') ?? '';
  if (chave.length < 32) return diz(404);
  if (!timingSafeEqual(resumo(chave), resumo(veio))) return diz(401);
  const c = await corpo(q, 60_000), ref = c?.payment?.externalReference, id = typeof c?.id === 'string' ? c.id.slice(0, 120) : '';
  if (!id || typeof ref !== 'string' || !REF.test(ref) || !conhece(ref)) return diz(200);   // não é pedido do site: o Asaas para a fila se a gente recusar
  if (!grava('INSERT OR IGNORE INTO avisos VALUES (?,?)', id, Date.now())) return diz(200);
  try { muda(ref, (await situacao(ref)).estado); return diz(200); }
  catch (e) { registra('aviso', e); grava('DELETE FROM avisos WHERE id=?', id); return diz(500); }   // o Asaas manda de novo
}
