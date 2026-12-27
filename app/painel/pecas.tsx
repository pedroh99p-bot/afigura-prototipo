import type { ReactNode } from 'react';
import { confereAbertos } from './confere';
import { exige } from '@/lib/painel';
import { ESTADOS, FASES, inteiro, parte, PERIODOS, quando, reais, type Barra, type Pedido } from '@/lib/contas';
import { codigo } from '@/lib/pagar.mjs';

const MENU = [['/painel', 'Visão geral'], ['/painel/contatos', 'Contatos'], ['/painel/pedidos', 'Pedidos'], ['/painel/clientes', 'Clientes'], ['/painel/trafego', 'Anúncios'], ['/painel/fotos', 'Fotos']];
/** Casca de toda página do painel. Confere a entrada antes de qualquer coisa. */
export async function Casca({ aqui, titulo, dias, children }: { aqui: string; titulo: string; dias?: number; children: () => ReactNode }) {
  await exige(); await confereAbertos();
  return <div className="painel"><header><a href="/painel" aria-label="Painel"><img src="/marca/simbolo-sobre-escuro.svg" alt="" width="26" height="34" /></a><nav>{MENU.map(([h, t]) => <a key={h} href={h} aria-current={aqui === h ? 'page' : undefined}>{t}</a>)}</nav><form method="post" action="/painel/acao"><button name="acao" value="sair">Sair</button></form></header>
    <div className="painel-cx"><div className="painel-topo"><h1>{titulo}</h1>{dias && <nav className="abas" aria-label="Período">{PERIODOS.map((d) => <a key={d} href={`${aqui}?dias=${d}`} aria-current={d === dias ? 'page' : undefined}>{d === 365 ? '1 ano' : `${d} dias`}</a>)}</nav>}</div>{children()}</div></div>;
}
export const Numero = ({ t, v, antes, agora }: { t: string; v: string; antes?: number; agora?: number }) => {
  const d = antes && agora !== undefined ? Math.round((agora / antes - 1) * 100) : null;
  return <div className="numero"><p>{t}</p><strong>{v}</strong>{d !== null && <small>{d > 0 ? '▲' : d < 0 ? '▼' : '='} {Math.abs(d)}% contra o período anterior</small>}</div>;
};
export const Cartao = ({ t, children, largo }: { t: string; children: ReactNode; largo?: boolean }) => <section className={`cartao ${largo ? 'largo' : ''}`}><h2>{t}</h2>{children}</section>;
export const Vazio = () => <p className="vazio">Nada por aqui ainda.</p>;
/** Barras em pé, uma por dia. O valor aparece ao passar o mouse ou tocar; a tabela fica logo abaixo. */
export function Colunas({ dados, dinheiro }: { dados: Barra[]; dinheiro?: boolean }) {
  const teto = Math.max(...dados.map((d) => d.valor)), f = dinheiro ? reais : inteiro; if (!teto) return <Vazio />;
  return <><div className="colunas" role="img" aria-label={`De ${dados[0].rotulo} a ${dados.at(-1)!.rotulo}. Maior valor: ${f(teto)}`}><span className="teto">{f(teto)}</span>{dados.map((d, i) => <i key={i} tabIndex={0} data-dica={`${d.rotulo}: ${f(d.valor)}`} className={i > dados.length / 2 ? 'dir' : ''}><b style={{ height: `${d.valor / teto * 100}%` }} /></i>)}</div><p className="eixo"><span>{dados[0].rotulo}</span><span>{dados.at(-1)!.rotulo}</span></p>
    <details><summary>Ver em tabela</summary><table><tbody>{dados.filter((d) => d.valor).map((d, i) => <tr key={i}><td>{d.rotulo}</td><td className="n">{f(d.valor)}</td></tr>)}</tbody></table></details></>;
}
/** Barras deitadas com nome e valor. `de`: mostra a parte do total. */
export function Fila({ dados, de }: { dados: Barra[]; de?: number }) {
  const teto = Math.max(0, ...dados.map((d) => d.valor)); if (!teto) return <Vazio />;
  return <ul className="fila-b">{dados.map((d) => <li key={d.rotulo}><span>{d.rotulo}</span><span className="n">{inteiro(d.valor)}{de !== undefined && <small> {parte(d.valor, de)}</small>}</span><i><b style={{ width: `${d.valor / teto * 100}%` }} /></i></li>)}</ul>;
}
export const Selo = ({ p }: { p: Pedido }) => <span className={`selo-p ${p.estado}`}>{p.estado === 'pago' ? FASES[p.fase] : p.estado === 'nada' && p.pago_em ? 'Devolvido' : ESTADOS[p.estado]}</span>;
export const numero = (p: Pedido) => (p.canal === 'site' ? codigo(p.ref) : `Z-${p.ref.slice(0, 6).toUpperCase()}`);
export function Tabela({ lista }: { lista: Pedido[] }) {
  if (!lista.length) return <Vazio />;
  return <div className="rola"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>O quê</th><th>Cidade</th><th>Situação</th><th className="n">Total</th><th>Data</th></tr></thead><tbody>{lista.map((p) => <tr key={p.ref}><td><a href={`/painel/pedidos/${p.ref}`}>{numero(p)}</a></td><td>{p.nome || 'Dados apagados'}</td><td>{p.descricao}</td><td>{p.cidade}{p.uf && ` - ${p.uf}`}</td><td><Selo p={p} /></td><td className="n">{reais(p.total)}</td><td>{quando(p.criado)}</td></tr>)}</tbody></table></div>;
}
export const Busca = ({ aqui, ver, busca, opcoes, baixa }: { aqui: string; ver: string; busca: string; opcoes: string[][]; baixa: string }) => <div className="filtros"><nav className="abas" aria-label="Mostrar">{opcoes.map(([v, t]) => <a key={v} href={`${aqui}?ver=${v}`} aria-current={v === ver ? 'page' : undefined}>{t}</a>)}</nav><form action={aqui}><input type="hidden" name="ver" value={ver} /><input name="busca" defaultValue={busca} placeholder="Nome, telefone ou cidade" aria-label="Buscar" maxLength={60} /><button className="bt">Buscar</button></form><a className="bt" href={`/painel/baixar?o=${baixa}`}>Baixar planilha</a></div>;
export const texto = (v: string | string[] | undefined) => (typeof v === 'string' ? v.slice(0, 60).trim() : '');
export type Busca_ = Promise<Record<string, string | string[] | undefined>>;
