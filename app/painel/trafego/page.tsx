import { aceite, inicio, inteiro, origens, parte, periodo, porAparelho, porEntrada, porPagina, reais, totais } from '@/lib/contas';
import { Cartao, Casca, Fila, type Busca_ } from '../pecas';
export default async function Trafego({ searchParams }: { searchParams: Busca_ }) {
  const dias = periodo((await searchParams).dias);
  return Casca({ aqui: '/painel/trafego', titulo: 'Tráfego', dias, children: () => {
    const de = inicio(dias), l = origens(de), v = totais(de).visitas, c = aceite(de);
    return <><Cartao t="De onde vêm" largo>{l.length ? <div className="rola"><table><thead><tr><th>Origem</th><th>Campanha</th><th className="n">Visitas</th><th className="n">Montaram</th><th className="n">WhatsApp</th><th className="n">Compras</th><th className="n">Vendas</th></tr></thead><tbody>{l.map((o) => <tr key={`${o.fonte} ${o.campanha}`}><td>{o.fonte}</td><td>{o.campanha}</td><td className="n">{inteiro(o.visitas)}</td><td className="n">{inteiro(o.montou)}</td><td className="n">{inteiro(o.whats)}</td><td className="n">{inteiro(o.pedidos)}</td><td className="n">{reais(o.vendas)}</td></tr>)}</tbody></table></div> : <p className="vazio">Nada por aqui ainda.</p>}</Cartao>
      <div className="grade"><Cartao t="Páginas mais vistas"><Fila dados={porPagina(de)} /></Cartao><div className="pilha"><Cartao t="Por onde entram"><Fila dados={porEntrada(de)} /></Cartao><Cartao t="Aparelho"><Fila dados={porAparelho(de)} de={v} /></Cartao></div></div>
      <Cartao t="Link para anúncio" largo><p>Troque as palavras em maiúsculas e use este endereço no anúncio. A campanha aparece na tabela acima.</p><code>https://afigura.com.br/?utm_source=instagram&amp;utm_medium=anuncio&amp;utm_campaign=NOME-DA-CAMPANHA&amp;utm_content=NOME-DO-ANUNCIO</code><p className="nota-p">{parte(c.sim, c.n)} das visitas aceitaram os cookies.</p></Cartao></>;
  } });
}
