import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { cobra, conta, explica, registra, situacao, type Pedido } from '@/lib/asaas';
import { anota, conhece, muda, type Estado } from '@/lib/crm';
import { reserva } from '@/lib/cupom';
import { cota } from '@/lib/frete';
import { visitante } from '@/lib/visitante';
import { CAMPOS, CAMPOS_CARTAO, compra, CUPOM, digitos, erros, REF, type Falha } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE, responde } from '@/lib/porta';

export const maxDuration = 60;
const falha = (erro: Falha['erro'], frase: string, status: number) => responde({ erro, frase }, status);
const HORA = 3_600_000, demais = limite(12), demaisNoDia = limite(30, 24 * HORA);
const recusas = limite(5, HORA), recusasNoSite = limite(30, HORA);   // robô testando cartão roubado: o cartão descansa, o Pix continua
// o Asaas aceita 25 mil chamadas a cada 12 h: consulta não pode gastar as da venda. Pedido que a loja conhece tem fila própria: um estranho perguntando por pedido inventado não atrasa o aviso de quem pagou.
const consultas = limite(150), conhecidos = limite(120, 60_000), estranhos = limite(20, 60_000), noTurno = limite(15_000, 12 * HORA);
const andando = new Set<string>();   // dois toques no mesmo pedido, ao mesmo tempo

export async function GET(q: Request) {
  const ref = new URL(q.url).searchParams.get('ref') ?? '';
  if (!conta()) return falha('fora', 'O pagamento está fora do ar.', 503);
  if (!REF.test(ref)) return falha('dados', 'Pedido não encontrado.', 400);
  if (consultas(quemE(q)) || (conhece(ref) ? conhecidos : estranhos)('') || noTurno('')) return falha('limite', 'Não deu para conferir agora.', 429);
  try { const s = await situacao(ref); muda(ref, s.estado); return responde(s); } catch (e) { registra('situacao', e); return falha('incerto', 'Não deu para conferir agora.', 502); }
}

export async function POST(q: Request) {
  if (!conta()) return falha('fora', 'O pagamento está fora do ar. Fale com a gente no WhatsApp.', 503);
  if (!q.headers.get('content-type')?.includes('application/json') || !mesmoSite(q)) return falha('dados', 'Pedido recusado.', 403);
  const c = await corpo(q), ip = quemE(q);
  if (!c || typeof c.ref !== 'string' || !REF.test(c.ref) || !['pix', 'cartao'].includes(c.forma) || !c.pedido || typeof c.pedido !== 'object') return falha('dados', 'Pedido incompleto.', 400);
  const regras = { ...loja.opcional, cupom: c.cupom === true ? CUPOM : 0 }, semFrete = compra(produtos, regras, c.pedido, hojeAqui());
  if (!semFrete) return falha('dados', 'Esse pedido a gente precisa combinar antes. Fale com a gente no WhatsApp.', 400);
  const ruins = { ...erros(CAMPOS, c.dados), ...(c.forma === 'cartao' ? erros(CAMPOS_CARTAO, c.cartao) : {}) };
  if (Object.keys(ruins).length) return falha('dados', Object.values(ruins)[0], 400);
  if (c.forma === 'cartao' && !(Number.isInteger(c.vezes) && c.vezes >= 1 && c.vezes <= semFrete.parcelas)) return falha('dados', 'Escolha as parcelas de novo.', 400);
  if (c.forma === 'cartao' && (recusas(ip, false) || recusasNoSite('', false))) return falha('limite', 'O cartão está indisponível agora. Pague com Pix.', 429);
  if (demais(ip) || demaisNoDia(ip)) return falha('limite', 'Muitas tentativas seguidas. Espere 10 minutos ou fale com a gente no WhatsApp.', 429);
  if (andando.has(c.ref)) return falha('incerto', 'Seu pagamento já está em andamento.', 409);
  andando.add(c.ref);
  try {
    // o frete também é conferido aqui: vale o preço do SuperFrete agora, não o que o navegador mandou
    const envios = await cota(digitos(c.dados.cep), semFrete), envio = envios?.find((x) => x.id === c.envio);
    if (envios ? !envio : c.envio) return falha('frete', 'O frete mudou. Confira o total e tente de novo.', 409);
    const feita = envio ? compra(produtos, { ...regras, frete: envio.preco, envio: envio.nome }, c.pedido, hojeAqui())! : semFrete;
    if (c.total !== feita.total) return envio ? falha('frete', 'O frete mudou. Confira o total e tente de novo.', 409) : falha('dados', 'O preço mudou. Atualize a página.', 409);
    const recusa = regras.cupom ? await reserva(c.dados.cpf, c.dados.email, c.ref, andando) : '';
    if (recusa) return falha('cupom', recusa, 409);
    const v = await visitante(), nota = (estado: Estado, talvez = false) => anota({ ref: c.ref, compra: feita, dados: c.dados, estado, forma: c.forma, vezes: c.forma === 'cartao' ? c.vezes : 1, novidades: c.novidades, visita: v.nega ? null : c.visita, aceitou: !!v.id, visitante: v.id, talvez, ip });
    try {
      const s = await cobra({ ref: c.ref, forma: c.forma, compra: feita, dados: c.dados, cartao: c.cartao, vezes: c.vezes, ip } as Pedido);
      if (s.antiga) muda(c.ref, s.estado); else nota(s.estado);   // já estava pago: ninguém troca o pedido depois
      return responde(s);
    } catch (e) {
      registra(c.forma, e); const f = explica(e, c.forma);
      if (f.erro === 'recusado') { recusas(ip); recusasNoSite(''); }
      if (f.erro === 'incerto') nota('analise', true);   // a resposta se perdeu e pode ter sido pago: o painel confere depois
      return responde(f, f.erro === 'recusado' ? 402 : f.erro === 'dados' ? 400 : 502);
    }
  }
  finally { andando.delete(c.ref); }
}
