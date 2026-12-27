// Preço do frete ao vivo, pelo SuperFrete. Só roda no servidor. Sem chave ou sem resposta devolve null, e o frete volta a ser combinado à parte: a venda não para.
import 'server-only';
import loja from '@/dados/loja.json';
import interno from '@/dados/interno.json';
import type { Compra, Envio } from './pagar.mjs';

const NOMES: Record<number, string> = { 1: 'PAC', 2: 'SEDEX' };
/** Caixa fechada, em cm e kg. Cada pessoa a mais alarga a caixa; pet conta como meia. */
function caixa(c: Compra) {
  const e = interno.embalagem[c.estilo === 'realista' ? 'grande' : 'pequena'], extras = c.pessoas + c.pets / 2 - 1;
  return { height: e.altura, width: Math.ceil(e.largura + e.largura_por_extra * Math.max(0, extras)), length: e.comprimento, weight: Math.round((e.kg + e.kg_por_extra * Math.max(0, extras)) * 100) / 100 };
}
const guardados = new Map<string, { hora: number; envios: Envio[] }>(), VALE = 30 * 60_000;

export async function cota(cep: string, c: Compra): Promise<Envio[] | null> {
  const chave = process.env.SUPERFRETE_TOKEN?.trim(), volume = caixa(c), id = `${cep} ${Object.values(volume)}`, ja = guardados.get(id);
  if (!chave || !/^\d{8}$/.test(cep)) return null;
  if (ja && Date.now() - ja.hora < VALE) return ja.envios;
  try {
    const casa = process.env.PUBLICADO !== '1' && process.env.SUPERFRETE_URL || 'https://api.superfrete.com';
    const r = await fetch(`${casa}/api/v0/calculator`, { method: 'POST', cache: 'no-store', redirect: 'error', signal: AbortSignal.timeout(8000), headers: { Authorization: `Bearer ${chave}`, 'User-Agent': 'loja-online/1.0', Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({ from: { postal_code: loja.opcional.cep_de_saida }, to: { postal_code: cep }, services: '1,2', options: { own_hand: false, receipt: false, insurance_value: 0, use_insurance_value: false }, package: volume }) });
    if (!r.ok) throw new Error(String(r.status));
    const lista = ((await r.json()) as { id: number; price: number | string; delivery_time: number; has_error?: boolean }[])
      .map((x) => ({ id: Number(x.id), nome: NOMES[Number(x.id)], preco: Math.round(Number(x.price) * 100) / 100, dias: Number(x.delivery_time), erro: x.has_error }))
      .filter((x) => x.nome && !x.erro && x.preco > 0 && x.dias > 0).sort((a, b) => a.preco - b.preco || a.dias - b.dias).map(({ erro: _, ...x }) => x);
    const envios = lista.filter((x, i) => !lista.slice(0, i).some((y) => y.dias <= x.dias));   // mais caro e sem chegar antes não é opção
    if (!envios.length) return null;
    if (guardados.size > 2000) guardados.clear();
    guardados.set(id, { hora: Date.now(), envios }); return envios;
  } catch (e) { console.error('[frete]', e instanceof Error ? e.message.slice(0, 80) : 'erro'); return null; }
}
