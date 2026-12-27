import { comCupom, CUPOM, dinheiro } from '@/lib/pagar.mjs';
import { ALTURAS, MODELOS, precoDe } from '@/lib/modelos';
import { Figura } from './Figura';
import { Elo } from './Passagem';

const TRACO: Record<string, string> = { toyart: 'Cabeção e olho redondo.', caricatura: 'Exagera o sorriso e o jeito.', realista: 'Proporção de verdade.', pet: 'Com a coleira e o nome dele.' };
/** Os quatro modelos. Em cada um, o rosto da foto, o tamanho e o preço. `escolhido`: o mais vendido de verdade, que vem do painel. */
export const Modelos = ({ precos, parcelas = 1, escolhido = '' }: { precos: boolean; parcelas?: number; escolhido?: string }) => <div className="grade">{MODELOS.map((m, i) => {
  const pet = m.id === 'pet', v = precos ? pet ? precoDe('toyart', 0, 1) : precoDe(m.id) : null, fita = escolhido ? (m.id === escolhido ? 'O mais escolhido' : '') : m.id === 'toyart' ? 'Comece por este' : '';
  return <article key={m.id} className={`card ${m.cor} c-${m.id}`} data-entra style={{ '--i': i } as React.CSSProperties}>
    {fita && <span className="fita">{fita}</span>}
    <Elo href={m.href} className="vitrine" tabIndex={-1} aria-hidden="true"><Figura nome={m.figura} alt="" sizes="(min-width: 900px) 260px, 40vw" classe="fig" /><img className="rosto-f" src={`/img/${m.foto}-480.webp`} alt="" width="480" height="600" loading="lazy" decoding="async" /><span className="cm">{ALTURAS[m.id]}</span></Elo>
    <div className="info"><h3><Elo href={m.href}>{m.nome}</Elo></h3><p className="traco">{TRACO[m.id]}</p>
      {v !== null && <><span className="de">a partir de</span><span className="valor t"><small>R$</small>{v}</span><span className="com10">{dinheiro(comCupom(v))} com seus {CUPOM}%</span>{parcelas > 1 && <span className="vezes">{parcelas}x de {dinheiro(Math.round(v / parcelas * 100) / 100)}<br />sem juros</span>}</>}
      <Elo className="botao" href={pet ? '/criar?pessoas=0&pets=1' : `/criar?estilo=${m.id}`} aria-label={`Montar: ${m.nome}`}>Montar</Elo></div>
  </article>; })}</div>;
