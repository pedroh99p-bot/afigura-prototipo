// 10% no primeiro boneco, um por CPF. O CPF não fica aqui: fica uma marca que só se refaz com a chave do servidor. Só roda no servidor.
import { createHmac } from 'node:crypto';
import { encerra, registra } from './asaas';
import { banco, grava, linha } from './banco';
import { digitos } from './pagar.mjs';

const marca = (cpf: string) => createHmac('sha256', process.env.ASAAS_API_KEY ?? '').update(`cupom:${digitos(cpf)}`).digest('base64url');
const USADO = 'Este CPF já usou os 10%. Confira o total sem o desconto.', ABERTO = 'Este CPF já tem um pagamento em andamento com os 10%.';
const segura = 'SELECT ref, ate FROM cupons WHERE marca=?';
/** '' = pode usar. O cupom fica preso a um pedido só (`ate` = quando prendeu, vazio = gasto). Se a pessoa volta com outro pedido, o Pix antigo é cancelado antes de o cupom mudar de lugar: nunca há dois Pix com desconto valendo.
 *  `andando`: pedidos sendo cobrados neste instante. */
export async function reserva(cpf: string, email: string, ref: string, andando: Set<string>) {
  if (!banco()) return USADO;
  if (linha("SELECT 1 FROM pedidos p JOIN clientes c ON c.id=p.cliente WHERE c.email=? AND p.estado='pago' AND p.ref<>?", email.trim().toLowerCase(), ref)) return USADO;
  const m = marca(cpf), agora = Date.now(); grava('INSERT OR IGNORE INTO cupons VALUES (?,?,?)', m, ref, agora);
  const ja = linha<{ ref: string; ate: number | null }>(segura, m)!;
  if (ja.ref !== ref) {
    if (ja.ate === null) return USADO;
    if (andando.has(ja.ref)) return ABERTO;
    andando.add(ja.ref);   // enquanto o antigo é desfeito, ninguém cobra por ele
    try {
      const s = await encerra(ja.ref); if (s === 'pago') { usa(ja.ref); return USADO; } if (s === 'analise') return ABERTO;
      if (!grava('UPDATE cupons SET ref=?, ate=? WHERE marca=? AND ref=? AND ate IS NOT NULL', ref, agora, m, ja.ref)) return ABERTO;
    } catch (e) { registra('cupom', e); return ABERTO; } finally { andando.delete(ja.ref); }
  }
  grava('DELETE FROM cupons WHERE ref=? AND marca<>? AND ate IS NOT NULL', ref, m);   // corrigiu o CPF no mesmo pedido
  return '';
}
export const usa = (ref: string) => grava('UPDATE cupons SET ate=NULL WHERE ref=?', ref);
