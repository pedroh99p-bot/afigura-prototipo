import { Borda } from '@/componentes/Borda';
import { Fecho } from '@/componentes/Fecho';
import { Ld } from '@/componentes/Ficha';
import { Icone } from '@/componentes/Icone';
import { Modelos } from '@/componentes/Modelos';
import { Montar } from '@/componentes/Montar';
import { LOJA, MOSTRA_PRECO, PAGA, PRODUTOS } from '@/lib/dados';
import { desde, reais } from '@/lib/modelos';
import { PRODUCAO } from '@/lib/loja.mjs';
import { trilhaLd } from '@/lib/ficha';
import { meta } from '@/lib/meta';
export const metadata = meta('/precos');
const LINHAS: [string, string, number, number][] = [['1 pessoa', 'pessoa', 1, 0], ['Casal', 'casal', 2, 0], ['3 pessoas', 'familia', 3, 0], ['4 pessoas', 'familia', 4, 0], ['Só o pet', 'pet', 0, 1]];
const valor = (v: string | null) => v ? <><i>R$ </i>{v.slice(3)}</> : <><span aria-hidden="true">–</span><span className="sr">não tem</span></>;   // no celular o R$ sai da tabela, já está escrito em cima
export default function Precos() {
  return <><Ld dados={trilhaLd('/precos')} /><section className="abre so-texto"><div className="larg"><div className="entra"><h1>Quanto custa</h1><p className="guia">{PAGA ? 'O preço do boneco. O frete sai pelo seu CEP, para todo o Brasil.' : MOSTRA_PRECO ? 'Preço de partida. O valor final sai no WhatsApp.' : 'Monta o seu e recebe o valor no WhatsApp.'}</p><div className="acoes"><Montar /></div></div></div></section>
    {MOSTRA_PRECO && <><section className="sec" style={{ paddingBottom: 0 }}><Borda t="altura" /><div className="larg"><Modelos precos /><p className="nota ilus">Uma pessoa ou um pet.{PAGA && ` Até ${LOJA.parcelas_sem_juros}x sem juros.`} Imagens ilustrativas.</p></div></section>
    <section className="sec"><div className="larg"><h2 data-surge>Com mais gente</h2><table className="tabela"><thead><tr><td>A partir de, em R$</td><th>Toy Art</th><th>Caricatura</th><th>Realista</th></tr></thead><tbody>{LINHAS.map(([n, i, a, b]) => <tr key={n}><th><span><Icone n={i} />{n}</span></th>{PRODUTOS.estilos.map((e) => <td key={e.id}>{valor(desde(e.id, a, b))}</td>)}</tr>)}<tr><th><span><Icone n="pessoapet" />Pet junto</span></th>{PRODUTOS.estilos.map((e) => <td key={e.id}>+ {valor(reais(e.pet_junto))}</td>)}</tr></tbody></table><p className="urgencia"><Icone n="prazo" /><span><b>{PRODUCAO.normal} de produção.</b> Urgente em {PRODUCAO.urgente}: + {reais(LOJA.taxa_urgente)}.</span></p></div></section></>}
    <Fecho fila /></>;
}
