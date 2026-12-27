// Conversa com o Asaas. Só roda no servidor. Cartão nunca é gravado nem escrito em log: entra, vai para o Asaas e some.
import 'server-only';
import { dadosLimpos, descricao, digitos, pixVenceu, type Cartao, type Compra, type Dados, type Falha, type Situacao } from './pagar.mjs';

/** A chave diz sozinha se é de teste ou de verdade. No site publicado só entra a de verdade: com a de teste, qualquer um "pagaria" de mentira. */
export function conta() {
  const k = process.env.ASAAS_API_KEY?.trim() ?? '', real = k.startsWith('$aact_prod_');
  if (!k || (!real && (process.env.VERCEL_ENV === 'production' || process.env.PUBLICADO === '1'))) return null;
  return { k, teste: !real, base: real ? 'https://api.asaas.com/v3' : process.env.ASAAS_URL ?? 'https://api-sandbox.asaas.com/v3' };
}

class Recusa extends Error { constructor(public status: number, public codigo: string, public frase: string) { super(codigo); } }
type Cobranca = { id: string; status: string; billingType: string; value: number; description?: string; deleted?: boolean };

async function chama<T>(metodo: string, caminho: string, corpo?: unknown, ms = 15_000): Promise<T> {
  const c = conta();
  if (!c) throw new Recusa(503, 'sem_conta', '');
  const r = await fetch(c.base + caminho, { method: metodo, headers: { access_token: c.k, 'User-Agent': 'loja-online', 'Content-Type': 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined, signal: AbortSignal.timeout(ms), cache: 'no-store', redirect: 'error' });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Recusa(r.status, j.errors?.[0]?.code ?? '', j.errors?.[0]?.description ?? '');
  return j as T;
}

const PAGO = ['CONFIRMED', 'RECEIVED', 'RECEIVED_IN_CASH'];
const cobrancas = async (ref: string) => (await chama<{ data: Cobranca[] }>('GET', `/payments?externalReference=${ref}&limit=30`)).data.filter((p) => !p.deleted);
const abertoPix = (p: Cobranca) => p.billingType === 'PIX' && ['PENDING', 'OVERDUE'].includes(p.status);
const emCurso = (p: Cobranca) => p.billingType === 'CREDIT_CARD' && ['PENDING', 'AWAITING_RISK_ANALYSIS'].includes(p.status);

/** Como está o pedido agora, direto da fonte. */
export async function situacao(ref: string): Promise<Situacao> {
  const l = await cobrancas(ref);
  return { estado: l.some((p) => PAGO.includes(p.status)) ? 'pago' : l.some(emCurso) ? 'analise' : l.some(abertoPix) ? 'aguarda' : 'nada' };
}

/** O mesmo cliente voltou com outro pedido: o Pix aberto do antigo deixa de valer. Devolve como ficou; 'nada' quer dizer que o antigo não pode mais ser pago. */
export async function encerra(ref: string): Promise<Situacao['estado']> {
  const l = await cobrancas(ref); if (l.some((p) => PAGO.includes(p.status))) return 'pago'; if (l.some(emCurso)) return 'analise';
  for (const x of l.filter(abertoPix)) await chama('DELETE', `/payments/${x.id}`);
  return 'nada';
}

/** A cobrança já existe: se o código não vier de primeira, tenta de novo antes de incomodar o cliente. */
async function qr(id: string): Promise<Situacao> {
  for (let vez = 1; ; vez++) try {
    const q = await chama<{ encodedImage?: string; payload?: string; expirationDate?: string }>('GET', `/payments/${id}/pixQrCode`, undefined, 6000);
    if (!q.payload) throw new Recusa(502, 'qr_vazio', '');
    return { estado: 'aguarda', pix: { imagem: (q.encodedImage ?? '').replace(/^data:[^,]*,/, ''), codigo: q.payload, vence: q.expirationDate } };
  } catch (e) { if (vez === 3 || (e instanceof Recusa && e.status < 500 && e.status !== 404)) throw e; registra('qr', e); await new Promise((r) => setTimeout(r, vez * 700)); }
}

/** Um cadastro por pedido. O endereço de entrega fica nele, dentro do painel do Asaas. */
async function cliente(d: Dados, ref: string) {
  const corpo = { name: d.nome, cpfCnpj: d.cpf, email: d.email, mobilePhone: d.fone, postalCode: d.cep, address: d.rua, addressNumber: d.numero, complement: d.complemento || undefined, province: d.bairro, observations: `Entrega: ${d.rua}, ${d.numero}${d.complemento ? `, ${d.complemento}` : ''}, ${d.bairro}, ${d.cidade}, CEP ${d.cep}`, externalReference: ref };
  const ja = (await chama<{ data: { id: string }[] }>('GET', `/customers?externalReference=${ref}&limit=1`)).data[0];
  if (ja) { await chama('PUT', `/customers/${ja.id}`, corpo); return ja.id; }
  const { id } = await chama<{ id: string }>('POST', '/customers', corpo);
  // o padrão do Asaas manda SMS e até liga para quem não pagou. Aqui fica só o e-mail de pagamento recebido, para o cliente e para a loja
  try {
    const n = (await chama<{ data: { id: string; event: string }[] }>('GET', `/customers/${id}/notifications`)).data;
    await chama('PUT', '/notifications/batch', { customer: id, notifications: n.map((x) => { const fica = x.event === 'PAYMENT_RECEIVED'; return { id: x.id, enabled: fica, emailEnabledForProvider: fica, smsEnabledForProvider: false, emailEnabledForCustomer: fica, smsEnabledForCustomer: false, phoneCallEnabledForCustomer: false, whatsappEnabledForCustomer: false }; }) });
  } catch (e) { registra('avisos', e); await chama('PUT', `/customers/${id}`, { ...corpo, notificationDisabled: true }); }
  return id;
}

export type Pedido = { ref: string; compra: Compra; dados: Dados; ip: string } & ({ forma: 'pix' } | { forma: 'cartao'; cartao: Cartao; vezes: number });

/** Cria a cobrança uma vez só por pedido: antes de cobrar, olha o que já existe com o mesmo número. */
export async function cobra(p: Pedido): Promise<Situacao> {
  const d = dadosLimpos(p.dados), texto = descricao(p.compra, p.ref, d.cep), antes = await cobrancas(p.ref);
  if (antes.some((x) => PAGO.includes(x.status))) return { estado: 'pago', antiga: true };
  if (antes.some(emCurso)) return { estado: 'analise', antiga: true };
  const aberta = antes.find(abertoPix);
  if (aberta && p.forma === 'pix' && aberta.status === 'PENDING' && aberta.value === p.compra.total && aberta.description === texto) { await cliente(d, p.ref); const s = await qr(aberta.id); if (!pixVenceu(s.pix?.vence)) return s; }   // o mesmo Pix, com o endereço de agora
  for (const x of antes.filter(abertoPix)) await chama('DELETE', `/payments/${x.id}`);   // trocou de ideia: o Pix antigo deixa de valer antes de cobrar de novo
  const base = { customer: await cliente(d, p.ref), dueDate: new Date().toLocaleDateString('sv-SE', { timeZone: 'America/Sao_Paulo' }), description: texto, externalReference: p.ref };
  if (p.forma === 'pix') return qr((await chama<Cobranca>('POST', '/payments', { ...base, billingType: 'PIX', value: p.compra.total })).id);
  const val = digitos(p.cartao.validade), c = await chama<Cobranca>('POST', '/payments', {
    ...base, billingType: 'CREDIT_CARD', ...(p.vezes > 1 ? { installmentCount: p.vezes, totalValue: p.compra.total } : { value: p.compra.total }),
    creditCard: { holderName: String(p.cartao.nome).trim(), number: digitos(p.cartao.numero), expiryMonth: val.slice(0, 2), expiryYear: `20${val.slice(2)}`, ccv: digitos(p.cartao.ccv) },
    creditCardHolderInfo: { name: String(p.cartao.nome).trim(), email: d.email, cpfCnpj: digitos(p.cartao.cpf), postalCode: d.cep, addressNumber: d.numero, addressComplement: d.complemento || undefined, phone: d.fone, mobilePhone: d.fone }, remoteIp: p.ip,
  }, 45_000);
  return { estado: PAGO.includes(c.status) ? 'pago' : 'analise' };
}

/** Só código e status vão para o log. Nunca o corpo do pedido. */
export const registra = (onde: string, e: unknown) => console.error('[pagar]', onde, e instanceof Recusa ? `${e.status} ${e.codigo}` : e instanceof Error ? e.name : 'erro');

export function explica(e: unknown, forma: string): Falha {
  if (e instanceof Recusa && e.status === 400) {
    if (/creditcard/i.test(e.codigo) || (forma === 'cartao' && /cart[aã]o|autorizad/i.test(e.frase))) return { erro: 'recusado', frase: 'O banco não autorizou. Confira os dados, use outro cartão ou pague com Pix.' };
    return { erro: 'dados', frase: e.frase.slice(0, 160) || 'Algum dado não foi aceito. Confira e tente de novo.' };
  }
  if (e instanceof Recusa && e.status < 500 && e.status !== 408) return { erro: 'fora', frase: 'O pagamento está fora do ar. Tente daqui a pouco ou fale com a gente no WhatsApp.' };
  return { erro: 'incerto', frase: 'A conexão caiu no meio. Estamos conferindo se o pagamento entrou.' };
}
