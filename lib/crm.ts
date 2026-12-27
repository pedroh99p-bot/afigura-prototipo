// O que o site anota sobre pedidos e visitas. Só roda no servidor. Nada daqui pode parar uma venda: erro vira log e a compra segue.
// CPF e cartão não entram no banco: ficam só no Asaas.
import { avisa } from './avisa';
import { banco, grava, linha, linhas, registraBanco } from './banco';
import { usa } from './cupom';
import { varre } from './imagens';
import { ESTILOS, OCASIOES, quem } from './loja.mjs';
import { codigo, dadosLimpos, digitos, type Compra, type Dados } from './pagar.mjs';

const DIA = 86_400_000;
const curto = (t: unknown, n: number) => (typeof t === 'string' ? t.replace(/[\u0000-\u001f\u007f<>]/g, ' ').trim().slice(0, n) : '');
const semParar = (onde: string, f: () => void) => { try { if (banco()) f(); } catch (e) { registraBanco(onde, e); } };
export const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

/* ---------- pedidos ---------- */
/** carrinho: preencheu e não gerou cobrança | aguarda | analise | pago | nada: a cobrança caiu ou foi devolvida */
export type Estado = 'carrinho' | 'aguarda' | 'analise' | 'pago' | 'nada';
export const resumo = (c: Compra) => [c.prazo === 'urgente' && 'URGENTE', ESTILOS[c.estilo], quem(c.pessoas, c.pets, c.bicho), c.nome && `base: ${c.nome}`, c.ocasiao && OCASIOES[c.ocasiao]].filter(Boolean).join(' · ');

/** Um cliente por e-mail (ou por telefone, na venda anotada à mão). Quem já comprou só tem nome e contato trocados por outra compra paga ou pelo painel: digitar o e-mail de alguém não muda o cadastro. */
export function cliente(d: { nome: string; email?: string; fone?: string; cidade?: string; uf?: string }) {
  const email = (d.email ?? '').toLowerCase(), chave = email || `fone:${d.fone}`;
  grava('INSERT INTO clientes (chave, criado, nome, email, fone, cidade, uf) VALUES (?,?,?,?,?,?,?) ON CONFLICT(chave) DO NOTHING', chave, Date.now(), d.nome, email, d.fone ?? '', d.cidade ?? '', d.uf ?? '');
  return linha<{ id: number }>('SELECT id FROM clientes WHERE chave=?', chave)!.id;
}
const lugar = (t: string) => { const m = /^(.*?)\s*-\s*([A-Za-z]{2})$/.exec(t); return m ? { cidade: m[1], uf: m[2].toUpperCase() } : { cidade: t, uf: '' }; };

/** Anota o pedido. Depois que existe cobrança, o carrinho não mexe mais nele. */
export function anota(p: { ref: string; compra: Compra; dados: Dados; estado: Estado; forma?: string; vezes?: number; novidades?: unknown; visita?: unknown; aceitou?: boolean; visitante?: string | null; talvez?: boolean; ip?: string }) {
  semParar('pedido', () => {
    const d = dadosLimpos(p.dados), c = p.compra, l = lugar(d.cidade), agora = Date.now(), pago = p.estado === 'pago' ? agora : null;
    const ja = linha<{ estado: Estado; cliente: number }>('SELECT estado, cliente FROM pedidos WHERE ref=?', p.ref);
    if (ja && (ja.estado === 'pago' || ((p.estado === 'carrinho' || p.talvez) && ja.estado !== 'carrinho'))) return;
    const id = cliente({ ...d, ...l }), v = typeof p.visita === 'string' && UUID.test(p.visita) ? linha<{ id: string; fonte: string; campanha: string; conteudo: string }>('SELECT id, fonte, campanha, conteudo FROM visitas WHERE id=?', p.visita) : undefined;
    const endereco = `${d.rua}, ${d.numero}${d.complemento ? `, ${d.complemento}` : ''}, ${d.bairro}`;
    grava(`INSERT INTO pedidos (ref, cliente, criado, atualizado, pago_em, estado, nome, fone, estilo, descricao, dia, boneco, frete, envio, total, forma, parcelas, cep, endereco, cidade, uf, fonte, campanha, conteudo, visita, desconto, urgencia) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(ref) DO UPDATE SET cliente=excluded.cliente, atualizado=excluded.atualizado, pago_em=excluded.pago_em, estado=excluded.estado, nome=excluded.nome, fone=excluded.fone, estilo=excluded.estilo, descricao=excluded.descricao, dia=excluded.dia, boneco=excluded.boneco, frete=excluded.frete, envio=excluded.envio, total=excluded.total, forma=excluded.forma, parcelas=excluded.parcelas, cep=excluded.cep, endereco=excluded.endereco, cidade=excluded.cidade, uf=excluded.uf, fonte=excluded.fonte, campanha=excluded.campanha, conteudo=excluded.conteudo, visita=excluded.visita, desconto=excluded.desconto, urgencia=excluded.urgencia`,
      p.ref, id, agora, agora, pago, p.estado, d.nome, d.fone, c.estilo, resumo(c), c.dia, c.boneco, c.frete, c.envio, c.total, p.forma ?? '', p.vezes ?? 1, d.cep, endereco, l.cidade, l.uf, v?.fonte ?? '', v?.campanha ?? '', v?.conteudo ?? '', (p.aceitou && v?.id) || null, c.desconto, c.urgencia);
    if (p.estado === 'carrinho') return;
    grava('UPDATE clientes SET novidades=COALESCE(novidades, ?), visitante=COALESCE(?, visitante) WHERE id=?', p.novidades === true ? agora : null, p.visitante ?? null, id);
    if (pago) confirma(p.ref); else if (p.estado === 'aguarda' || p.estado === 'analise') avisa({ tipo: 'cobranca', chave: `cobranca:${p.ref}`, visita: v?.id, pagina: '/pagar', valor: c.total, item: [c.estilo, ESTILOS[c.estilo]], ip: p.ip, pessoa: { ...d, ...l } });
  });
}
/** Pagou: agora sim o contato deste pedido vale para o cadastro, o cupom está gasto e os anúncios ficam sabendo. */
export function confirma(ref: string) {
  grava(`UPDATE clientes SET nome=p.nome, fone=p.fone, cidade=p.cidade, uf=p.uf FROM pedidos p WHERE p.ref=? AND p.cliente=clientes.id AND p.cidade<>''`, ref); usa(ref);
  const p = linha<{ visita: string | null; canal: string; total: number; frete: number | null; estilo: string; nome: string; fone: string; cidade: string; uf: string; email: string | null }>('SELECT p.*, c.email FROM pedidos p LEFT JOIN clientes c ON c.id=p.cliente WHERE p.ref=?', ref);
  if (p) avisa({ tipo: 'compra', chave: `compra:${ref}`, visita: p.visita, pagina: '/pagar', valor: p.total, frete: p.frete, item: p.estilo ? [p.estilo, ESTILOS[p.estilo as keyof typeof ESTILOS]] : undefined, pessoa: { ...p, email: p.email ?? '' }, conversa: p.canal !== 'site' });
}
/** Novo estado vindo do Asaas. 'nada' em pedido pago quer dizer que o dinheiro voltou. */
export function muda(ref: string, estado: Estado) {
  semParar('estado', () => { const mudou = grava('UPDATE pedidos SET estado=?, atualizado=?, pago_em=CASE WHEN ?=\'pago\' THEN COALESCE(pago_em, ?) ELSE pago_em END WHERE ref=? AND canal=\'site\' AND estado<>? AND (estado<>\'carrinho\' OR ?<>\'nada\')', estado, Date.now(), estado, Date.now(), ref, estado, estado); if (mudou && estado === 'pago') confirma(ref); });
}
/** Pedidos que ainda podem mudar sozinhos: Pix aberto e cartão em análise. */
export const aConferir = (dias = 30) => linhas<{ ref: string }>(`SELECT ref FROM pedidos WHERE canal='site' AND criado>? AND estado IN ('aguarda','analise') ORDER BY criado DESC LIMIT 25`, Date.now() - dias * DIA);

/* ---------- contatos ---------- */
/** Deixou nome e WhatsApp no site. Uma linha por telefone: voltou, atualiza. Devolve o número da linha, ou null se não há onde guardar. */
export function contato(p: { nome: unknown; fone: unknown; onde: 'montar' | 'previa' | 'empresas' | 'pagar' | 'cupom'; estilo?: string; resumo?: string; valor?: number | null; visita?: unknown; aceitou?: boolean }): number | null {
  const nome = curto(p.nome, 60), fone = digitos(p.fone).replace(/^55(?=\d{10,11}$)/, ''); let id: number | null = null;
  if (nome.length < 2 || !/^[1-9]\d9?\d{8}$/.test(fone)) return null;
  semParar('contato', () => {
    const agora = Date.now(), v = typeof p.visita === 'string' && UUID.test(p.visita) ? linha<{ id: string; fonte: string; campanha: string; conteudo: string }>('SELECT id, fonte, campanha, conteudo FROM visitas WHERE id=?', p.visita) : undefined;
    grava(`INSERT INTO contatos (fone, criado, atualizado, nome, onde, estilo, resumo, valor, visita, fonte, campanha, conteudo) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(fone) DO UPDATE SET atualizado=excluded.atualizado, nome=excluded.nome, onde=CASE excluded.onde WHEN 'cupom' THEN contatos.onde ELSE excluded.onde END, estilo=CASE excluded.onde WHEN 'cupom' THEN contatos.estilo ELSE excluded.estilo END, resumo=CASE excluded.onde WHEN 'cupom' THEN contatos.resumo ELSE excluded.resumo END, valor=CASE excluded.onde WHEN 'cupom' THEN contatos.valor ELSE excluded.valor END, visita=COALESCE(excluded.visita, visita), fonte=CASE WHEN excluded.fonte IN ('','direto') THEN fonte ELSE excluded.fonte END, campanha=CASE WHEN excluded.fonte IN ('','direto') THEN campanha ELSE excluded.campanha END, conteudo=CASE WHEN excluded.fonte IN ('','direto') THEN conteudo ELSE excluded.conteudo END, estado=CASE estado WHEN 'perdido' THEN 'novo' ELSE estado END`,
      fone, agora, agora, nome, p.onde, curto(p.estilo, 12), curto(p.resumo, 300), p.valor ?? null, (p.aceitou && v?.id) || null, v?.fonte ?? '', v?.campanha ?? '', v?.conteudo ?? '');
    id = linha<{ id: number }>('SELECT id FROM contatos WHERE fone=?', fone)!.id;
    avisa({ tipo: 'contato', chave: `contato:${id}`, visita: v?.id, pagina: p.onde === 'empresas' ? '/empresas' : p.onde === 'cupom' ? '/' : '/criar', valor: p.valor ?? undefined, pessoa: { nome, fone } });
  });
  return id;
}

/* ---------- visitas ---------- */
export const ETAPAS = { pagina: 1, montar: 2, pagar: 3, dados: 4, cobranca: 5, pago: 6 };
const LIMITE_DIA = 40_000;   // trava contra robô enchendo o disco
let contagem = { dia: 0, n: 0 };
/** O Meta escreve fb e ig no link do anúncio. */
const CASA: Record<string, string> = { fb: 'facebook', ig: 'instagram', msg: 'messenger', an: 'audience network' };
const fonteDe = (t: unknown) => { const f = curto(t, 40).toLowerCase(); return CASA[f] ?? (f || 'direto'); };
export function visita(c: Record<string, unknown>, visitante: string | null, aparelho: string, demais: () => boolean, marcas: object = {}, ip?: string) {
  semParar('visita', () => {
    const id = c.id, tipo = c.tipo, agora = Date.now(), hoje = Math.floor(agora / DIA);
    if (typeof id !== 'string' || !UUID.test(id) || typeof tipo !== 'string') return;
    if (contagem.dia !== hoje) { contagem = { dia: hoje, n: 0 }; limpa(); }
    if (++contagem.n > LIMITE_DIA) return;
    if (tipo === 'pagina') {
      if (!linha('SELECT 1 FROM visitas WHERE id=?', id) && demais()) return;   // visita inventada em massa pelo mesmo endereço
      const pagina = /^\/[\w/-]{0,80}$/.test(String(c.pagina)) ? String(c.pagina) : '/outra';
      grava('INSERT INTO visitas (id, quando, visitante, fonte, meio, campanha, conteudo, clique, entrada, aparelho) VALUES (?,?,?,?,?,?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET visitante=COALESCE(excluded.visitante, visitante), clique=CASE WHEN clique=\'\' THEN excluded.clique ELSE clique END', id, agora, visitante, fonteDe(c.fonte), curto(c.meio, 40).toLowerCase(), curto(c.campanha, 80), curto(c.conteudo, 80), visitante ? curto(c.clique, 200) : '', pagina, aparelho);
      if (!grava('UPDATE visitas SET paginas=paginas+1, etapa=MAX(etapa, ?) WHERE id=? AND paginas<200', pagina === '/criar' ? 2 : pagina === '/pagar' ? 3 : 1, id)) return;
      grava('INSERT INTO vistas VALUES (?,?,?)', id, agora, pagina); marca(id, visitante, marcas);
      if (pagina === '/pagar') avisa({ tipo: 'checkout', chave: `checkout:${id}`, visita: id, pagina, ip });
    } else if (tipo === 'aceite') { grava("UPDATE visitas SET visitante=?, clique=?, marcas='' WHERE id=?", visitante, visitante ? curto(c.clique, 200) : '', id); marca(id, visitante, marcas); }
    else if (tipo === 'whats') grava('UPDATE visitas SET whats=1 WHERE id=?', id);
    else if (Object.hasOwn(ETAPAS, tipo)) grava('UPDATE visitas SET etapa=MAX(etapa, ?) WHERE id=?', ETAPAS[tipo as keyof typeof ETAPAS], id);
  });
}
/** Só de quem aceitou: os números que o Pixel e o Analytics deram para esta visita. */
const marca = (id: string, visitante: string | null, m: object) => { if (visitante) grava("UPDATE visitas SET marcas=json_patch(CASE marcas WHEN '' THEN '{}' ELSE marcas END, ?) WHERE id=? AND visitante IS NOT NULL", JSON.stringify(m), id); };
/** Uma vez por dia: visita some em 13 meses, pedido que nunca foi pago e contato que não comprou em 90 dias, foto em 60. */
function limpa() {
  const agora = Date.now();
  grava('DELETE FROM visitas WHERE quando<?', agora - 395 * DIA); grava("DELETE FROM pedidos WHERE canal='site' AND pago_em IS NULL AND estado<>'pago' AND criado<?", agora - 90 * DIA); grava('DELETE FROM cupons WHERE ate<?', agora - 90 * DIA); grava('DELETE FROM sessoes WHERE ate<?', agora);
  grava("DELETE FROM contatos WHERE atualizado<?", agora - 90 * DIA); grava('DELETE FROM enviados WHERE quando<?', agora - 90 * DIA); grava('DELETE FROM avisos WHERE quando<?', agora - 30 * DIA); varre();
  grava('DELETE FROM clientes WHERE criado<? AND novidades IS NULL AND id NOT IN (SELECT cliente FROM pedidos WHERE cliente IS NOT NULL)', agora - 90 * DIA);
}
export const conhece = (ref: string) => { try { return !!linha('SELECT 1 FROM pedidos WHERE ref=?', ref); } catch { return false; } };
export function esqueceContato(fone: string) { grava('DELETE FROM contatos WHERE fone=?', fone); varre(); banco()?.exec('PRAGMA wal_checkpoint(TRUNCATE)'); }
/** Pedido de exclusão (LGPD): some quem é, fica só o valor da venda. */
export function esquece(id: number) {
  const c = linha<{ visitante: string | null; fone: string }>('SELECT visitante, fone FROM clientes WHERE id=?', id), v = c?.visitante;
  for (const f of new Set([c?.fone, ...linhas<{ fone: string }>('SELECT fone FROM pedidos WHERE cliente=?', id).map((p) => p.fone)].map((f) => digitos(f ?? '').replace(/^55(?=\d{10,11}$)/, '')))) if (f) esqueceContato(f);
  if (v) grava('DELETE FROM visitas WHERE visitante=?', v);
  grava("DELETE FROM pedidos WHERE cliente=? AND estado IN ('carrinho','nada')", id);
  grava("UPDATE pedidos SET cliente=NULL, nome='', fone='', endereco='', cep='', descricao='', nota='', rastreio='', visita=NULL WHERE cliente=?", id);
  grava('DELETE FROM clientes WHERE id=?', id);
  banco()?.exec('PRAGMA wal_checkpoint(TRUNCATE)');   // tira do disco também o rascunho do banco
}
export { codigo, digitos };
