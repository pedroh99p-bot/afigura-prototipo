// A escolha do aviso de cookies (af_c) e o número do visitante (af_v), que só existe para quem aceitou.
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';
import { UUID } from './crm';

/** `cria`: só na contagem de visita. Quem recusou ou ainda não escolheu fica sem número, e o antigo é apagado. */
export async function visitante(cria = false): Promise<{ id: string | null; nega: boolean }> {
  const c = await cookies(), escolha = c.get('af_c')?.value, tem = c.get('af_v')?.value, regra = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' } as const;
  if (escolha !== 'sim') { if (cria && tem) c.set('af_v', '', { ...regra, maxAge: 0 }); return { id: null, nega: escolha === 'nao' }; }
  if (tem && UUID.test(tem)) return { id: tem, nega: false };
  if (!cria) return { id: null, nega: false };
  const id = randomUUID(); c.set('af_v', id, { ...regra, maxAge: 180 * 86_400 }); return { id, nega: false };
}
