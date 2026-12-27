import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { cobra, conta, explica, registra, situacao, type Pedido } from '@/lib/asaas';
import { cota } from '@/lib/frete';
import { CAMPOS, CAMPOS_CARTAO, compra, digitos, erros, REF, type Falha } from '@/lib/pagar.mjs';
import { corpo, hojeAqui, limite, mesmoSite, quemE, responde } from '@/lib/porta';

export const maxDuration = 60;
const falha = (erro: Falha['erro'], frase: string, status: number) => responde({ erro, frase }, status);
const HORA = 3_600_000, demais = limite(12), demaisNoDia = limite(30, 24 * HORA);
const recusas = limite(5, HORA), recusasNoSite = limite(30, HORA);   // robô testando cartão roubado: o cartão descansa, o Pix continua
const consultas = limite(150), consultasNoSite = limite(30, 60_000);   // o Asaas aceita 25 mil chamadas a cada 12 h: consulta não pode gastar as da venda
const andando = new Set<string>();   // dois toques no mesmo pedido, ao mesmo tempo

export async function GET(q: Request) {
  if (consultas(quemE(q)) || consultasNoSite('')) return falha('limite', 'Não deu para conferir agora.', 429);
  const ref = new URL(q.url).searchParams.get('ref') ?? '';
  if (!conta()) return falha('fora', 'O pagamento está fora do ar.', 503);
  if (!REF.test(ref)) return falha('dados', 'Pedido não encontrado.', 400);
  try { return responde(await situacao(ref)); } catch (e) { registra('situacao', e); return falha('incerto', 'Não deu para conferir agora.', 502); }
}

export async function POST(q: Request) {
  if (!conta()) return falha('fora', 'O pagamento está fora do ar. Fale com a gente no WhatsApp.', 503);
  if (!q.headers.get('content-type')?.includes('application/json') || !mesmoSite(q)) return falha('dados', 'Pedido recusado.', 403);
  const c = await corpo(q), ip = quemE(q);
  if (!c || typeof c.ref !== 'string' || !REF.test(c.ref) || !['pix', 'cartao'].includes(c.forma) || !c.pedido || typeof c.pedido !== 'object') return falha('dados', 'Pedido incompleto.', 400);
  const semFrete = compra(produtos, loja.opcional, c.pedido, hojeAqui());
  if (!semFrete) return falha('dados', 'Esse pedido precisa de orçamento. Fale com a gente no WhatsApp.', 400);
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
    const feita = envio ? compra(produtos, { ...loja.opcional, frete: envio.preco, envio: envio.nome }, c.pedido, hojeAqui())! : semFrete;
    if (c.total !== feita.total) return envio ? falha('frete', 'O frete mudou. Confira o total e tente de novo.', 409) : falha('dados', 'O preço mudou. Atualize a página.', 409);
    return responde(await cobra({ ref: c.ref, forma: c.forma, compra: feita, dados: c.dados, cartao: c.cartao, vezes: c.vezes, ip } as Pedido));
  } catch (e) { registra(c.forma, e); const f = explica(e, c.forma); if (f.erro === 'recusado') { recusas(ip); recusasNoSite(''); } return responde(f, f.erro === 'recusado' ? 402 : f.erro === 'dados' ? 400 : 502); }
  finally { andando.delete(c.ref); }
}
