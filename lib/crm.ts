// O que o site anota sobre pedidos e visitas. Só roda no servidor. Nada daqui pode parar uma venda: erro vira log e a compra segue.
// CPF e cartão não entram no banco: ficam só no Asaas.
import { banco, grava, linha, linhas, registraBanco } from './banco';
import { ESTILOS, OCASIOES, quem } from './loja.mjs';
import { codigo, dadosLimpos, digitos, type Compra, type Dados } from './pagar.mjs';

const DIA = 86_400_000;
const curto = (t: unknown, n: number) => (typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, n) : '');
const semParar = (onde: string, f: () => void) => { try { if (banco()) f(); } catch (e) { registraBanco(onde, e); } };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/* ---------- pedidos ---------- */
/** carrinho: preencheu e não gerou cobrança | aguarda | analise | pago | nada: a cobrança caiu ou foi devolvida */
export type Estado = 'carrinho' | 'aguarda' | 'analise' | 'pago' | 'nada';
export const resumo = (c: Compra) => [ESTILOS[c.estilo], quem(c.pessoas, c.pets), c.nome && `base: ${c.nome}`, c.ocasiao && OCASIOES[c.ocasiao]].filter(Boolean).join(' · ');

/** Um cliente por e-mail (ou por telefone, na venda anotada à mão). Quem já comprou só tem nome e contato trocados por outra compra paga ou pelo painel: digitar o e-mail de alguém não muda o cadastro. */
export function cliente(d: { nome: string; email?: string; fone?: string; cidade?: string; uf?: string }) {
  const email = (d.email ?? '').toLowerCase(), chave = email || `fone:${d.fone}`;
  grava('INSERT INTO clientes (chave, criado, nome, email, fone, cidade, uf) VALUES (?,?,?,?,?,?,?) ON CONFLICT(chave) DO NOTHING', chave, Date.now(), d.nome, email, d.fone ?? '', d.cidade ?? '', d.uf ?? '');
  return linha<{ id: number }>('SELECT id FROM clientes WHERE chave=?', chave)!.id;
}
const lugar = (t: string) => { const m = /^(.*?)\s*-\s*([A-Za-z]{2})$/.exec(t); return m ? { cidade: m[1], uf: m[2].toUpperCase() } : { cidade: t, uf: '' }; };

/** Anota o pedido. Depois que existe cobrança, o carrinho não mexe mais nele. */
export function anota(p: { ref: string; compra: Compra; dados: Dados; estado: Estado; forma?: string; vezes?: number; novidades?: unknown; visita?: unknown; visitante?: string | null; talvez?: boolean }) {
  semParar('pedido', () => {
    const d = dadosLimpos(p.dados), c = p.compra, l = lugar(d.cidade), agora = Date.now(), pago = p.estado === 'pago' ? agora : null;
    const ja = linha<{ estado: Estado; cliente: number }>('SELECT estado, cliente FROM pedidos WHERE ref=?', p.ref);
    if (ja && (ja.estado === 'pago' || ((p.estado === 'carrinho' || p.talvez) && ja.estado !== 'carrinho'))) return;
    const id = cliente({ ...d, ...l }), v = typeof p.visita === 'string' && UUID.test(p.visita) ? linha<{ fonte: string; campanha: string }>('SELECT fonte, campanha FROM visitas WHERE id=?', p.visita) : undefined;
    const endereco = `${d.rua}, ${d.numero}${d.complemento ? `, ${d.complemento}` : ''}, ${d.bairro}`;
    grava(`INSERT INTO pedidos (ref, cliente, criado, atualizado, pago_em, estado, nome, fone, estilo, descricao, dia, boneco, frete, envio, total, forma, parcelas, cep, endereco, cidade, uf, fonte, campanha) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(ref) DO UPDATE SET cliente=excluded.cliente, atualizado=excluded.atualizado, pago_em=excluded.pago_em, estado=excluded.estado, nome=excluded.nome, fone=excluded.fone, estilo=excluded.estilo, descricao=excluded.descricao, dia=excluded.dia, boneco=excluded.boneco, frete=excluded.frete, envio=excluded.envio, total=excluded.total, forma=excluded.forma, parcelas=excluded.parcelas, cep=excluded.cep, endereco=excluded.endereco, cidade=excluded.cidade, uf=excluded.uf, fonte=excluded.fonte, campanha=excluded.campanha`,
      p.ref, id, agora, agora, pago, p.estado, d.nome, d.fone, c.estilo, resumo(c), c.dia, c.boneco, c.frete, c.envio, c.total, p.forma ?? '', p.vezes ?? 1, d.cep, endereco, l.cidade, l.uf, v?.fonte ?? '', v?.campanha ?? '');
    if (p.estado === 'carrinho') return;
    grava('UPDATE clientes SET novidades=COALESCE(novidades, ?), visitante=COALESCE(?, visitante) WHERE id=?', p.novidades === true ? agora : null, p.visitante ?? null, id);
    if (pago) confirma(p.ref);
  });
}
/** Pagou: agora sim o contato deste pedido vale para o cadastro. */
const confirma = (ref: string) => grava(`UPDATE clientes SET nome=p.nome, fone=p.fone, cidade=p.cidade, uf=p.uf FROM pedidos p WHERE p.ref=? AND p.cliente=clientes.id AND p.cidade<>''`, ref);
/** Novo estado vindo do Asaas. 'nada' em pedido pago quer dizer que o dinheiro voltou. */
export function muda(ref: string, estado: Estado) {
  semParar('estado', () => { if (grava('UPDATE pedidos SET estado=?, atualizado=?, pago_em=CASE WHEN ?=\'pago\' THEN COALESCE(pago_em, ?) ELSE pago_em END WHERE ref=? AND canal=\'site\' AND estado<>? AND estado<>\'carrinho\'', estado, Date.now(), estado, Date.now(), ref, estado) && estado === 'pago') confirma(ref); });
}
/** Pedidos que ainda podem mudar sozinhos: Pix aberto e cartão em análise. */
export const aConferir = (dias = 30) => linhas<{ ref: string }>(`SELECT ref FROM pedidos WHERE canal='site' AND criado>? AND estado IN ('aguarda','analise') ORDER BY criado DESC LIMIT 25`, Date.now() - dias * DIA);

/* ---------- visitas ---------- */
export const ETAPAS = { pagina: 1, montar: 2, pagar: 3, dados: 4, cobranca: 5, pago: 6 };
const LIMITE_DIA = 40_000;   // trava contra robô enchendo o disco
let contagem = { dia: 0, n: 0 };
export function visita(c: Record<string, unknown>, visitante: string | null, aparelho: string, demais: () => boolean) {
  semParar('visita', () => {
    const id = c.id, tipo = c.tipo, agora = Date.now(), hoje = Math.floor(agora / DIA);
    if (typeof id !== 'string' || !UUID.test(id) || typeof tipo !== 'string') return;
    if (contagem.dia !== hoje) { contagem = { dia: hoje, n: 0 }; limpa(); }
    if (++contagem.n > LIMITE_DIA) return;
    if (tipo === 'pagina') {
      if (!linha('SELECT 1 FROM visitas WHERE id=?', id) && demais()) return;   // visita inventada em massa pelo mesmo endereço
      const pagina = /^\/[\w/-]{0,80}$/.test(String(c.pagina)) ? String(c.pagina) : '/outra';
      grava('INSERT INTO visitas (id, quando, visitante, fonte, meio, campanha, conteudo, clique, entrada, aparelho) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET visitante=COALESCE(excluded.visitante, visitante), clique=CASE WHEN clique=\'\' THEN excluded.clique ELSE clique END', id, agora, visitante, curto(c.fonte, 40).toLowerCase() || 'direto', curto(c.meio, 40).toLowerCase(), curto(c.campanha, 80), curto(c.conteudo, 80), visitante ? curto(c.clique, 200) : '', pagina, aparelho);
      if (!grava('UPDATE visitas SET paginas=paginas+1, etapa=MAX(etapa, ?) WHERE id=? AND paginas<200', pagina === '/criar' ? 2 : pagina === '/pagar' ? 3 : 1, id)) return;
      grava('INSERT INTO vistas VALUES (?,?,?)', id, agora, pagina);
    } else if (tipo === 'aceite') grava('UPDATE visitas SET visitante=?, clique=? WHERE id=?', visitante, visitante ? curto(c.clique, 200) : '', id);
    else if (tipo === 'whats') grava('UPDATE visitas SET whats=1 WHERE id=?', id);
    else if (Object.hasOwn(ETAPAS, tipo)) grava('UPDATE visitas SET etapa=MAX(etapa, ?) WHERE id=?', ETAPAS[tipo as keyof typeof ETAPAS], id);
  });
}
/** Uma vez por dia: visita some em 13 meses, carrinho largado em 90 dias, com o cliente que nunca comprou. */
function limpa() {
  const agora = Date.now();
  grava('DELETE FROM visitas WHERE quando<?', agora - 395 * DIA); grava("DELETE FROM pedidos WHERE estado='carrinho' AND criado<?", agora - 90 * DIA); grava('DELETE FROM sessoes WHERE ate<?', agora);
  grava('DELETE FROM clientes WHERE criado<? AND novidades IS NULL AND id NOT IN (SELECT cliente FROM pedidos WHERE cliente IS NOT NULL)', agora - 90 * DIA);
}
export const conhece = (ref: string) => { try { return !!linha('SELECT 1 FROM pedidos WHERE ref=?', ref); } catch { return false; } };
/** Pedido de exclusão (LGPD): some quem é, fica só o valor da venda. */
export function esquece(id: number) {
  const v = linha<{ visitante: string | null }>('SELECT visitante FROM clientes WHERE id=?', id)?.visitante;
  if (v) grava('DELETE FROM visitas WHERE visitante=?', v);
  grava("DELETE FROM pedidos WHERE cliente=? AND estado IN ('carrinho','nada')", id);
  grava("UPDATE pedidos SET cliente=NULL, nome='', fone='', endereco='', cep='', descricao='', nota='', rastreio='' WHERE cliente=?", id);
  grava('DELETE FROM clientes WHERE id=?', id);
  banco()?.exec('PRAGMA wal_checkpoint(TRUNCATE)');   // tira do disco também o rascunho do banco
}
export { codigo, digitos };
