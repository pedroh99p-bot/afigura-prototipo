// 10% no primeiro boneco, um por CPF. O CPF não fica aqui: fica uma marca que só se refaz com a chave do servidor. Só roda no servidor.
import { createHmac } from 'node:crypto';
import { banco, grava, linha } from './banco';
import { digitos } from './pagar.mjs';

const DIA = 86_400_000;
const marca = (cpf: string) => createHmac('sha256', process.env.ASAAS_API_KEY ?? '').update(`cupom:${digitos(cpf)}`).digest('base64url');
export const USADO = 'Este CPF já usou os 10%. Confira o total sem o desconto.', ABERTO = 'Este CPF já tem um pedido aberto com os 10%. Pague aquele ou tente amanhã.';
/** '' = pode usar. Segura o cupom para este pedido por um dia; se o Pix não for pago, ele volta. */
export function reserva(cpf: string, email: string, ref: string) {
  if (!banco()) return USADO;
  const agora = Date.now(); grava('DELETE FROM cupons WHERE ate<?', agora);
  if (linha("SELECT 1 FROM pedidos p JOIN clientes c ON c.id=p.cliente WHERE c.email=? AND p.estado='pago' AND p.ref<>?", email.trim().toLowerCase(), ref)) return USADO;
  const m = marca(cpf), ja = linha<{ ref: string; ate: number | null }>('SELECT ref, ate FROM cupons WHERE marca=?', m);
  if (ja && ja.ref !== ref) return ja.ate ? ABERTO : USADO;
  grava('INSERT INTO cupons VALUES (?,?,?) ON CONFLICT(marca) DO UPDATE SET ate=CASE WHEN ate IS NULL THEN NULL ELSE excluded.ate END', m, ref, agora + DIA);
  return '';
}
export const usa = (ref: string) => grava('UPDATE cupons SET ate=NULL WHERE ref=?', ref);
export const devolve = (ref: string) => grava('DELETE FROM cupons WHERE ref=? AND ate IS NOT NULL', ref);
