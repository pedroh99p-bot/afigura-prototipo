import { clientes, contatos, ESTADOS, FASES, pedidos, quando } from '@/lib/contas';
import { codigo } from '@/lib/pagar.mjs';
import { dentro } from '@/lib/painel';

/** Texto digitado por cliente não pode virar fórmula quando a planilha abrir. */
const celula = (v: unknown) => { const t = typeof v === 'number' ? v.toFixed(2).replace('.', ',') : String(v ?? ''); return `"${(typeof v !== 'number' && /^[\s]*[=+\-@\t\r]/.test(t) ? `'${t}` : t).replace(/"/g, '""')}"`; };
const folha = (titulos: string[], linhas: unknown[][], sep = ';') => '\ufeff' + [titulos, ...linhas].map((l) => l.map(celula).join(sep)).join('\r\n');
const TODOS = 100_000;
export async function GET(q: Request) {
  if (!await dentro()) return new Response(null, { status: 404 });
  const o = new URL(q.url).searchParams.get('o');
  const corpo = o === 'pedidos' ? folha(['Pedido', 'Situação', 'Fase', 'Feito em', 'Pago em', 'Cliente', 'WhatsApp', 'O quê', 'Boneco', 'Urgente', 'Frete', 'Envio', 'Total', 'Pagamento', 'Parcelas', 'Endereço', 'Cidade', 'UF', 'CEP', 'Origem', 'Campanha', 'Rastreio', 'Anotação'], pedidos('todos', '', TODOS).map((p) => [codigo(p.ref), ESTADOS[p.estado], FASES[p.fase], quando(p.criado, true), p.pago_em && quando(p.pago_em, true), p.nome, p.fone, p.descricao, p.boneco, p.urgencia, p.frete, p.envio, p.total, p.forma, String(p.parcelas), p.endereco, p.cidade, p.uf, p.cep, p.fonte, p.campanha, p.rastreio, p.nota]))
    : o === 'clientes' ? folha(['Nome', 'E-mail', 'WhatsApp', 'Cidade', 'UF', 'Compras', 'Gastou', 'Última compra', 'Aceita ofertas', 'Anotação'], clientes('todos', '', TODOS).map((c) => [c.nome, c.email, c.fone, c.cidade, c.uf, String(c.compras), c.gasto, c.ultima && quando(c.ultima), c.novidades ? 'sim' : 'não', c.nota]))
    : o === 'contatos' ? folha(['Nome', 'WhatsApp', 'O que montou', 'Valor', 'Situação', 'Primeira vez', 'Última vez', 'Origem', 'Campanha', 'Anúncio', 'Anotação'], contatos('todos', '', TODOS).map((c) => [c.nome, c.fone, c.resumo, c.valor ?? '', c.comprou ? 'Comprou' : c.estado, quando(c.criado, true), quando(c.atualizado, true), c.fonte, c.campanha, c.conteudo, c.nota]))
    : o === 'publico' ? folha(['email', 'phone', 'fn', 'ct', 'st', 'country'], clientes('novidades', '', TODOS).map((c) => [c.email, c.fone && `55${c.fone}`, c.nome.split(' ')[0], c.cidade, c.uf, 'BR']), ',') : null;
  return corpo ? new Response(corpo, { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="afigura-${o}.csv"`, 'Cache-Control': 'no-store' } }) : new Response(null, { status: 404 });
}
