// As contas do painel. Só lê. O dia vira à meia-noite de Brasília.
import { linha, linhas } from './banco';

const DIA = 86_400_000, FUSO = 3 * 3_600_000;
export const PERIODOS = [7, 30, 90, 365];
export const periodo = (v: unknown) => (PERIODOS.includes(Number(v)) ? Number(v) : 30);
export const inicio = (dias: number) => Math.floor((Date.now() - FUSO) / DIA) * DIA + FUSO - (dias - 1) * DIA;
export const reais = (n: number) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: n >= 1000 ? 0 : 2 });
export const inteiro = (n: number) => n.toLocaleString('pt-BR');
export const parte = (n: number, de: number) => (de ? `${(n / de * 100).toLocaleString('pt-BR', { maximumFractionDigits: n / de < .1 ? 1 : 0 })}%` : '0%');
export const quando = (ms: number, hora = false) => new Date(ms).toLocaleString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit', year: '2-digit', ...(hora && { hour: '2-digit', minute: '2-digit' }) });
export const ESTADOS: Record<string, string> = { carrinho: 'Não terminou', aguarda: 'Esperando o Pix', analise: 'Em análise', pago: 'Pago', nada: 'Sem pagamento' };
export const FASES: Record<string, string> = { novo: 'Novo', previa: 'Prévia', producao: 'Produção', enviado: 'Enviado', entregue: 'Entregue', cancelado: 'Cancelado' };
export const ETAPAS = ['Visitou', 'Montou o boneco', 'Foi pagar', 'Preencheu a entrega', 'Gerou a cobrança', 'Pagou'];

type Totais = { vendas: number; pedidos: number; visitas: number; site: number };
export const totais = (de: number, ate = Date.now() + DIA) => ({
  ...linha<{ vendas: number; pedidos: number; site: number }>("SELECT COALESCE(SUM(total),0) vendas, COUNT(*) pedidos, COALESCE(SUM(canal='site'),0) site FROM pedidos WHERE estado='pago' AND pago_em>=? AND pago_em<?", de, ate)!,
  visitas: linha<{ n: number }>('SELECT COUNT(*) n FROM visitas WHERE quando>=? AND quando<?', de, ate)!.n }) as Totais;

export type Barra = { rotulo: string; valor: number };
/** Um valor por dia; por semana em 90 dias e por mês em um ano, para caber na tela. */
export function porDia(dias: number, tabela: 'visitas' | 'vendas'): Barra[] {
  const de = inicio(dias), passo = dias > 90 ? 30.4375 : dias > 30 ? 7 : 1, n = Math.ceil(dias / passo);
  const l = tabela === 'visitas' ? linhas<{ t: number; v: number }>('SELECT quando t, 1 v FROM visitas WHERE quando>=?', de) : linhas<{ t: number; v: number }>("SELECT pago_em t, total v FROM pedidos WHERE estado='pago' AND pago_em>=?", de);
  const soma = Array<number>(n).fill(0); for (const { t, v } of l) soma[Math.min(n - 1, Math.floor((t - de) / DIA / passo))] += v;
  return soma.map((valor, i) => ({ valor, rotulo: `${passo > 1 ? 'desde ' : ''}${new Date(de + i * passo * DIA).toLocaleDateString('pt-BR', { timeZone: 'America/Sao_Paulo', day: '2-digit', month: '2-digit' })}` }));
}
export function funil(de: number) {
  const l = linhas<{ etapa: number; n: number }>('SELECT etapa, COUNT(*) n FROM visitas WHERE quando>=? GROUP BY etapa', de);
  return ETAPAS.map((rotulo, i) => ({ rotulo, valor: l.reduce((s, x) => s + (x.etapa > i ? x.n : 0), 0) }));
}
export const whats = (de: number) => linha<{ n: number }>('SELECT COUNT(*) n FROM visitas WHERE whats=1 AND quando>=?', de)!.n;
const juntas = (sql: string) => (de: number) => linhas<Barra>(sql, de);
export const porModelo = juntas("SELECT CASE estilo WHEN 'toyart' THEN 'Toy Art' WHEN 'caricatura' THEN 'Caricatura' WHEN 'realista' THEN 'Realista' ELSE 'Outros' END rotulo, COUNT(*) valor FROM pedidos WHERE estado='pago' AND pago_em>=? GROUP BY rotulo ORDER BY valor DESC");
export const porLugar = juntas("SELECT CASE WHEN cidade='' THEN 'Sem endereço' ELSE cidade || CASE WHEN uf='' THEN '' ELSE ' - ' || uf END END rotulo, COUNT(*) valor FROM pedidos WHERE estado='pago' AND pago_em>=? GROUP BY LOWER(rotulo) ORDER BY valor DESC LIMIT 8");
export const porPagina = juntas('SELECT pagina rotulo, COUNT(*) valor FROM vistas WHERE quando>=? GROUP BY pagina ORDER BY valor DESC LIMIT 12');
export const porEntrada = juntas('SELECT entrada rotulo, COUNT(*) valor FROM visitas WHERE quando>=? GROUP BY entrada ORDER BY valor DESC LIMIT 8');
export const porAparelho = juntas("SELECT UPPER(SUBSTR(aparelho,1,1)) || SUBSTR(aparelho,2) rotulo, COUNT(*) valor FROM visitas WHERE quando>=? GROUP BY aparelho ORDER BY valor DESC");
export const aceite = (de: number) => linha<{ sim: number; n: number }>('SELECT COUNT(visitante) sim, COUNT(*) n FROM visitas WHERE quando>=?', de)!;

export type Origem = { fonte: string; campanha: string; conteudo: string; visitas: number; montou: number; whats: number; contatos: number; pedidos: number; vendas: number; gasto: number };
/** Uma linha por anúncio. Venda fechada na conversa entra no anúncio de onde a pessoa veio, quando a mensagem trouxe o código. */
export const origens = (de: number) => linhas<Origem>(`SELECT fonte, campanha, conteudo, SUM(visitas) visitas, SUM(montou) montou, SUM(whats) whats, SUM(contatos) contatos, SUM(pedidos) pedidos, SUM(vendas) vendas, SUM(gasto) gasto FROM (
  SELECT fonte, campanha, conteudo, COUNT(*) visitas, SUM(etapa>1) montou, SUM(whats) whats, 0 contatos, 0 pedidos, 0 vendas, 0 gasto FROM visitas WHERE quando>=?1 GROUP BY fonte, campanha, conteudo
  UNION ALL SELECT CASE fonte WHEN '' THEN 'não sabemos' ELSE fonte END, campanha, conteudo, 0, 0, 0, COUNT(*), 0, 0, 0 FROM contatos WHERE criado>=?1 GROUP BY 1, campanha, conteudo
  UNION ALL SELECT CASE WHEN fonte<>'' THEN fonte WHEN canal<>'site' THEN canal ELSE 'não sabemos' END, campanha, conteudo, 0, 0, 0, 0, COUNT(*), SUM(total), 0 FROM pedidos WHERE estado='pago' AND pago_em>=?1 GROUP BY 1, campanha, conteudo
  UNION ALL SELECT fonte, campanha, conteudo, 0, 0, 0, 0, 0, 0, SUM(valor) FROM gastos WHERE dia>=?1 GROUP BY fonte, campanha, conteudo)
  GROUP BY fonte, campanha, conteudo ORDER BY gasto DESC, vendas DESC, visitas DESC LIMIT 80`, de);
export type Gasto = { id: number; dia: number; fonte: string; campanha: string; conteudo: string; valor: number };
export const gastos = () => linhas<Gasto>('SELECT * FROM gastos ORDER BY dia DESC, id DESC LIMIT 60');
/** Nomes já vistos nas visitas dos últimos 90 dias, para o gasto cair na mesma linha do anúncio. */
export const nomesDe = (coluna: 'campanha' | 'conteudo') => linhas<{ n: string }>(`SELECT ${coluna} n FROM visitas WHERE ${coluna}<>'' AND quando>? GROUP BY n ORDER BY COUNT(*) DESC LIMIT 60`, Date.now() - 90 * DIA).map((x) => x.n);

export type Contato = { id: number; fone: string; criado: number; atualizado: number; nome: string; onde: string; estilo: string; resumo: string; valor: number | null; estado: string; chamado: number | null; fonte: string; campanha: string; conteudo: string; nota: string; comprou: number };
const LEVA: Record<string, string> = { novos: "comprou=0 AND estado='novo'", chamados: "comprou=0 AND estado='chamado'", compraram: 'comprou=1', perdidos: "comprou=0 AND estado='perdido'" };
const TELS = "SELECT * FROM (SELECT c.*, EXISTS(SELECT 1 FROM pedidos p WHERE p.fone=c.fone AND p.estado='pago') comprou FROM contatos c)";
export const contatos = (ver: string, busca: string, limite = 100) => linhas<Contato>(`${TELS} WHERE ${Object.hasOwn(LEVA, ver) ? LEVA[ver] : '1'} AND (?1='' OR instr(LOWER(nome), LOWER(?1)) OR instr(fone, ?1) OR instr(LOWER(resumo), LOWER(?1))) ORDER BY atualizado DESC LIMIT ${Math.floor(limite)}`, busca);
export const novos = () => linha<{ n: number }>(`SELECT COUNT(*) n FROM (${TELS}) WHERE ${LEVA.novos}`)!.n;

export type Pedido = { ref: string; cliente: number | null; criado: number; atualizado: number; pago_em: number | null; estado: string; fase: string; canal: string; nome: string; fone: string; estilo: string; descricao: string; dia: string; boneco: number; frete: number | null; envio: string | null; total: number; forma: string; parcelas: number; cep: string; endereco: string; cidade: string; uf: string; fonte: string; campanha: string; conteudo: string; desconto: number; urgencia: number; rastreio: string; nota: string };
const VER: Record<string, string> = { pagos: "estado='pago'", fazer: "estado='pago' AND fase IN ('novo','previa','producao')", abertos: "estado IN ('aguarda','analise')", parados: "estado='carrinho'" };
export const pedidos = (ver: string, busca: string, limite = 200) => linhas<Pedido>(`SELECT * FROM pedidos WHERE ${Object.hasOwn(VER, ver) ? VER[ver] : '1'} AND (?1='' OR instr(LOWER(nome), LOWER(?1)) OR instr(fone, ?1) OR instr('af-' || SUBSTR(ref,1,6), LOWER(?1)) OR instr(LOWER(cidade), LOWER(?1))) ORDER BY criado DESC LIMIT ${Math.floor(limite)}`, busca);
export const umPedido = (ref: string) => linha<Pedido>('SELECT * FROM pedidos WHERE ref=?', ref);
export const doCliente = (id: number) => linhas<Pedido>('SELECT * FROM pedidos WHERE cliente=? ORDER BY criado DESC', id);
export const quantos = (ver: string) => linha<{ n: number }>(`SELECT COUNT(*) n FROM pedidos WHERE ${VER[ver]}`)!.n;

export type Cliente = { id: number; criado: number; nome: string; email: string; fone: string; cidade: string; uf: string; novidades: number | null; visitante: string | null; nota: string; compras: number; gasto: number; ultima: number | null };
const QUAIS: Record<string, string> = { compraram: 'compras>0', voltaram: 'compras>1', quase: 'compras=0', novidades: 'novidades IS NOT NULL' };
const COM = "SELECT * FROM (SELECT c.*, COUNT(p.ref) compras, COALESCE(SUM(p.total),0) gasto, MAX(p.pago_em) ultima FROM clientes c LEFT JOIN pedidos p ON p.cliente=c.id AND p.estado='pago' GROUP BY c.id)";
export const clientes = (ver: string, busca: string, limite = 200) => linhas<Cliente>(`${COM} WHERE ${Object.hasOwn(QUAIS, ver) ? QUAIS[ver] : '1'} AND (?1='' OR instr(LOWER(nome), LOWER(?1)) OR instr(email, LOWER(?1)) OR instr(fone, ?1) OR instr(LOWER(cidade), LOWER(?1))) ORDER BY gasto DESC, criado DESC LIMIT ${Math.floor(limite)}`, busca);
export const umCliente = (id: number) => linha<Cliente>(`${COM} WHERE id=?`, id);
export const volta = () => linha<{ n: number; v: number }>("SELECT COUNT(*) n, COALESCE(SUM(k>1),0) v FROM (SELECT COUNT(*) k FROM pedidos WHERE estado='pago' AND cliente IS NOT NULL GROUP BY cliente)")!;
export const visitasDe = (v: string) => linhas<{ quando: number; fonte: string; campanha: string; entrada: string; etapa: number; paginas: number; aparelho: string }>('SELECT quando, fonte, campanha, entrada, etapa, paginas, aparelho FROM visitas WHERE visitante=? ORDER BY quando DESC LIMIT 30', v);
/** O modelo com mais vendas pagas. Só vale com dez vendas ou mais e sem empate: antes disso o site não diz que alguém escolheu. */
export function maisEscolhido(): string {
  const l = linhas<{ estilo: string; n: number }>("SELECT estilo, COUNT(*) n FROM pedidos WHERE estado='pago' AND estilo<>'' GROUP BY estilo ORDER BY n DESC"), total = l.reduce((s, x) => s + x.n, 0);
  return total >= 10 && l[0].n > (l[1]?.n ?? 0) ? l[0].estilo : '';
}
