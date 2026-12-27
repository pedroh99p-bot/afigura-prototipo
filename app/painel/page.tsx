import { funil, inicio, inteiro, novos, parte, periodo, porDia, porLugar, porModelo, quantos, reais, totais, volta, whats } from '@/lib/contas';
import { Cartao, Casca, Colunas, Fila, Numero, type Busca_ } from './pecas';
export default async function Geral({ searchParams }: { searchParams: Busca_ }) {
  const dias = periodo((await searchParams).dias);
  return Casca({ aqui: '/painel', titulo: 'Visão geral', dias, children: () => {
    const de = inicio(dias), t = totais(de), a = totais(de - dias * 86_400_000, de), etapas = funil(de), r = volta();
    const fazer = [{ v: 'contatos', n: 'Contatos para chamar', q: novos(), h: '/painel/contatos' }, ...[['fazer', 'Pagos para produzir'], ['abertos', 'Esperando pagamento'], ['parados', 'Não terminaram a compra']].map(([v, n]) => ({ v, n, q: quantos(v), h: `/painel/pedidos?ver=${v}` }))];
    return <><div className="numeros"><Numero t="Vendas" v={reais(t.vendas)} antes={a.vendas} agora={t.vendas} /><Numero t="Pedidos pagos" v={inteiro(t.pedidos)} antes={a.pedidos} agora={t.pedidos} /><Numero t="Valor médio" v={t.pedidos ? reais(t.vendas / t.pedidos) : 'R$ 0'} /><Numero t="Visitas" v={inteiro(t.visitas)} antes={a.visitas} agora={t.visitas} /><Numero t="Visitas que compram" v={parte(t.site, t.visitas)} /><Numero t="Clientes que voltaram" v={parte(r.v, r.n)} /></div>
      <div className="fazer">{fazer.map(({ v, n, q, h }) => <a key={v} href={h}><b>{q}</b>{n}</a>)}</div>
      <div className="grade"><Cartao t="Vendas"><Colunas dados={porDia(dias, 'vendas')} dinheiro /></Cartao><Cartao t="Visitas"><Colunas dados={porDia(dias, 'visitas')} /></Cartao>
        <Cartao t="Caminho até a compra"><Fila dados={etapas} de={etapas[0].valor} /><p className="nota-p">{inteiro(whats(de))} visitas tocaram no WhatsApp.</p></Cartao>
        <div className="pilha"><Cartao t="Modelos vendidos"><Fila dados={porModelo(de)} /></Cartao><Cartao t="Onde estão os clientes"><Fila dados={porLugar(de)} /></Cartao></div></div></>;
  } });
}
