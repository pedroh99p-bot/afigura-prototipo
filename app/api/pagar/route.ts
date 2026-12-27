import loja from '@/dados/loja.json';
import produtos from '@/dados/produtos.json';
import { cobra, conta, explica, registra, situacao, type Pedido } from '@/lib/asaas';
import { CAMPOS, CAMPOS_CARTAO, compra, erros, REF, type Falha } from '@/lib/pagar.mjs';

export const maxDuration = 60;
const responde = (corpo: unknown, status = 200) => Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store' } });
const falha = (erro: Falha['erro'], frase: string, status: number) => responde({ erro, frase }, status);
// Pelo túnel do Cloudflare todo mundo chega com o IP do túnel; o do cliente vem em cf-connecting-ip.
const quemE = (q: Request) => q.headers.get('cf-connecting-ip') ?? q.headers.get('x-real-ip') ?? q.headers.get('x-forwarded-for')?.split(',')[0].trim() ?? '127.0.0.1';

// shortcut: contagem na memória de cada servidor, some quando ele reinicia. Se aparecer robô testando cartão, pôr um limite na frente (proxy do Coolify ou Cloudflare).
const vistos = new Map<string, number[]>(), JANELA = 10 * 60_000, MAXIMO = 12;
function demais(ip: string) {
  const agora = Date.now(), l = (vistos.get(ip) ?? []).filter((t) => agora - t < JANELA);
  if (vistos.size > 5000) vistos.clear();
  l.push(agora); vistos.set(ip, l); return l.length > MAXIMO;
}
const hojeAqui = () => new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));   // o servidor vive em outro fuso
const mesmoSite = (q: Request) => { const o = q.headers.get('origin'); try { return !o || new URL(o).host === q.headers.get('host'); } catch { return false; } };
const andando = new Set<string>();   // dois toques no mesmo pedido, ao mesmo tempo

export async function GET(q: Request) {
  const ref = new URL(q.url).searchParams.get('ref') ?? '';
  if (!conta()) return falha('fora', 'O pagamento está fora do ar.', 503);
  if (!REF.test(ref)) return falha('dados', 'Pedido não encontrado.', 400);
  try { return responde(await situacao(ref)); } catch (e) { registra('situacao', e); return falha('incerto', 'Não deu para conferir agora.', 502); }
}

export async function POST(q: Request) {
  if (!conta()) return falha('fora', 'O pagamento está fora do ar. Fale com a gente no WhatsApp.', 503);
  if (!q.headers.get('content-type')?.includes('application/json') || !mesmoSite(q)) return falha('dados', 'Pedido recusado.', 403);
  const texto = await q.text(), ip = quemE(q);
  let c; try { c = texto.length < 6000 ? JSON.parse(texto) : null; } catch { c = null; }
  if (!c || typeof c !== 'object' || !REF.test(c.ref) || !['pix', 'cartao'].includes(c.forma) || !c.pedido || typeof c.pedido !== 'object') return falha('dados', 'Pedido incompleto.', 400);
  const feita = compra(produtos, loja.opcional, c.pedido, hojeAqui());
  if (!feita) return falha('dados', 'Esse pedido precisa de orçamento. Fale com a gente no WhatsApp.', 400);
  if (c.total !== feita.total) return falha('dados', 'O preço mudou. Atualize a página.', 409);
  const ruins = { ...erros(CAMPOS, c.dados), ...(c.forma === 'cartao' ? erros(CAMPOS_CARTAO, c.cartao) : {}) };
  if (Object.keys(ruins).length) return falha('dados', Object.values(ruins)[0], 400);
  if (c.forma === 'cartao' && !(Number.isInteger(c.vezes) && c.vezes >= 1 && c.vezes <= feita.parcelas)) return falha('dados', 'Escolha as parcelas de novo.', 400);
  if (demais(ip)) return falha('limite', 'Muitas tentativas seguidas. Espere 10 minutos ou fale com a gente no WhatsApp.', 429);
  if (andando.has(c.ref)) return falha('incerto', 'Seu pagamento já está em andamento.', 409);
  andando.add(c.ref);
  try { return responde(await cobra({ ref: c.ref, forma: c.forma, compra: feita, dados: c.dados, cartao: c.cartao, vezes: c.vezes, ip } as Pedido)); }
  catch (e) { registra(c.forma, e); const f = explica(e, c.forma); return responde(f, f.erro === 'recusado' ? 402 : f.erro === 'dados' ? 400 : 502); }
  finally { andando.delete(c.ref); }
}
