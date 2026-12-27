import { clientes, inteiro, quando, reais } from '@/lib/contas';
import { Busca, Cartao, Casca, texto, type Busca_ } from '../pecas';
export default async function Clientes({ searchParams }: { searchParams: Busca_ }) {
  const p = await searchParams, ver = texto(p.ver) || 'compraram', busca = texto(p.busca);
  return Casca({ aqui: '/painel/clientes', titulo: 'Clientes', children: () => {
    const l = clientes(ver, busca);
    return <><Busca aqui="/painel/clientes" ver={ver} busca={busca} baixa="clientes" opcoes={[['compraram', 'Compraram'], ['voltaram', 'Voltaram'], ['quase', 'Quase compraram'], ['novidades', 'Aceitam ofertas'], ['todos', 'Todos']]} />
      <Cartao t="Lista" largo>{l.length ? <div className="rola"><table><thead><tr><th>Cliente</th><th>WhatsApp</th><th>Cidade</th><th className="n">Compras</th><th className="n">Gastou</th><th>Última</th></tr></thead><tbody>{l.map((c) => <tr key={c.id}><td><a href={`/painel/clientes/${c.id}`}>{c.nome}</a></td><td>{c.fone.replace(/^(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3')}</td><td>{c.cidade}{c.uf && ` - ${c.uf}`}</td><td className="n">{inteiro(c.compras)}</td><td className="n">{reais(c.gasto)}</td><td>{c.ultima ? quando(c.ultima) : ''}</td></tr>)}</tbody></table></div> : <p className="vazio">Nada por aqui ainda.</p>}</Cartao>
      <Cartao t="Para as campanhas" largo><p>Só entra quem marcou que quer receber ofertas. A planilha serve para criar público no Instagram, Facebook e Google.</p><p className="botoes"><a className="bt" href="/painel/baixar?o=publico">Baixar público</a></p></Cartao></>;
  } });
}
