import { Fecho } from '@/componentes/Fecho';
import { Modelos } from '@/componentes/Modelos';
import { Whats } from '@/componentes/Icones';
import { MOSTRA_PRECO, PRODUTOS, zap } from '@/lib/dados';
import { desde, reais } from '@/lib/modelos';
import { meta } from '@/lib/meta';
export const metadata = meta('/precos');
const LINHAS: [string, number, number][] = [['1 pessoa', 1, 0], ['Casal', 2, 0], ['3 pessoas', 3, 0], ['4 pessoas', 4, 0], ['Só o pet', 0, 1]];
const valor = (v: string | null) => v ? <><i>R$ </i>{v.slice(3)}</> : 'não tem';   // no celular o R$ sai da tabela, já está escrito em cima
export default function Precos() {
  return <><section className="abre so-texto escuro"><div className="larg"><div className="entra"><h1>Quanto custa</h1><p className="guia">{MOSTRA_PRECO ? 'Aqui está o preço de partida. O valor final a gente fecha com você no WhatsApp, vendo a foto.' : 'Manda a foto e a gente responde com o preço e o prazo.'} Você só paga depois de aprovar a prévia.</p><div className="acoes"><a className="botao" href={zap('preços')} target="_blank" rel="noopener"><Whats />Pedir orçamento no WhatsApp</a></div></div></div></section>
    {MOSTRA_PRECO && <><section className="sec" style={{ paddingBottom: 0 }}><div className="larg"><Modelos precos /><p className="nota ilus">Preço para uma pessoa ou um pet. Imagens ilustrativas.</p></div></section>
    <section className="sec"><div className="larg"><h2 data-surge>Com mais gente na base</h2><p className="guia">Preço de partida, em reais.</p><table className="tabela"><thead><tr><td /><th>Toy Art</th><th>Caricatura</th><th>Realista</th></tr></thead><tbody>{LINHAS.map(([n, a, b]) => <tr key={n}><th>{n}</th>{PRODUTOS.estilos.map((e) => <td key={e.id}>{valor(desde(e.id, a, b))}</td>)}</tr>)}<tr><th>Cada pet</th>{PRODUTOS.estilos.map((e) => <td key={e.id}>+ {valor(reais(e.pet_junto))}</td>)}</tr></tbody></table></div></section></>}
    <section className="sec papel"><div className="larg"><h2 data-surge>O que muda o valor</h2><dl className="ficha">{[['O modelo', 'O Toy Art é o mais em conta. O realista é maior e tem o rosto pintado traço por traço.'], ['Quem vai na base', 'Uma pessoa, casal, família e os pets.'], ['O tamanho', 'O realista começa em 20 cm. Maior que isso, a gente orça.']].map(([t, d], i) => <div key={t} data-surge style={{ '--i': i } as React.CSSProperties}><dt>{t}</dt><dd>{d}</dd></div>)}</dl><p style={{ marginTop: '1rem' }}>O nome na base não muda o valor.</p></div></section><Fecho onde="preços" fila /></>;
}
