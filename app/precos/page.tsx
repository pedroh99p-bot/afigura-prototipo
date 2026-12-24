import { Fecho } from '@/componentes/Fecho';
import { Elo } from '@/componentes/Passagem';
import { MOSTRA_PRECO, PRODUTOS, reais } from '@/lib/dados';
import { preco } from '@/lib/loja.mjs';
import { meta } from '@/lib/meta';
const m = meta('/precos');
export const metadata = MOSTRA_PRECO ? m : { ...m, description: 'O que muda no valor do seu boneco: estilo, tamanho, pessoas e pets. O valor fechado chega junto com a prévia grátis.' };
const LINHAS: [string, number, number][] = [['1 pessoa', 1, 0], ['Casal', 2, 0], ['Família de 3', 3, 0], ['Família de 4', 4, 0], ['1 pessoa e 1 pet', 1, 1], ['Casal e 1 pet', 2, 1], ['Só o pet', 0, 1]];
export default function Precos() {
  const v = (e: string, a: number, b: number) => { const n = preco(PRODUTOS, e, a, b); return n === null ? 'não tem' : reais(n); };
  return <><section className="abre so-texto escuro"><div className="larg"><div className="entra"><h1>Quanto custa</h1><p className="guia">O valor fechado chega junto com a prévia grátis. Você só paga depois de ver e aprovar.</p><div className="acoes"><Elo className="botao" href="/criar">Quero minha prévia grátis</Elo></div></div></div></section>
    {MOSTRA_PRECO && <section className="sec"><div className="larg"><h2>A partir de</h2><table className="tabela"><thead><tr><th>Na base</th><th>Cabeção</th><th>Realista, 20 cm</th></tr></thead><tbody>{LINHAS.map(([n, a, b]) => <tr key={n}><th>{n}</th><td>{v('cabecao', a, b)}</td><td>{v('realista', a, b)}</td></tr>)}</tbody></table></div></section>}
    <section className="sec"><div className="larg"><h2 data-surge>O que muda o valor</h2><dl className="ficha">{[['O estilo', 'O realista é maior e tem o rosto pintado traço por traço.'], ['Quem vai na base', 'Uma pessoa, casal, família e os pets.'], ['O tamanho', 'O realista começa em 20 cm. Maior que isso, a gente orça.']].map(([t, d], i) => <div key={t} data-surge style={{ '--i': i } as React.CSSProperties}><dt>{t}</dt><dd>{d}</dd></div>)}</dl><p style={{ marginTop: '1rem' }}>O nome na base não muda o valor.</p></div></section><Fecho /></>;
}
