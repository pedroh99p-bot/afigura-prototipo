import type { CSSProperties } from 'react';
import { comCupom, dinheiro } from '@/lib/pagar.mjs';
import { ALTURAS, MODELOS, precoDe, reais } from '@/lib/modelos';
import { Figura } from './Figura';
import { Seta } from './Icones';
import { Elo } from './Passagem';

/** Os quatro modelos: a foto, o boneco, o tamanho e um preço só. O cartão inteiro leva para o montador.
 *  `escolhido`: o mais vendido de verdade, que vem do painel; sem vendas para contar, a etiqueta é a preferência da loja. */
export const Modelos = ({ precos, escolhido = '' }: { precos: boolean; escolhido?: string }) => <div className="grade">{MODELOS.map((m, i) => {
  const pet = m.id === 'pet', v = precos ? pet ? precoDe('toyart', 0, 1) : precoDe(m.id) : null, fita = escolhido ? (m.id === escolhido ? 'O mais escolhido' : '') : m.id === 'toyart' ? 'Favorito da casa' : '';
  return <article key={m.id} className={`card ${m.cor} c-${m.id}`} data-entra style={{ '--i': i } as CSSProperties}>
    {fita && <p className="fita"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z" /></svg>{fita}</p>}
    <Elo href={pet ? '/criar?pessoas=0&pets=1' : `/criar?estilo=${m.id}`} className="card-l">
      <img className="rosto-f" src={`/img/${m.foto}-216.webp`} srcSet={`/img/${m.foto}-120.webp 120w, /img/${m.foto}-216.webp 216w`} sizes="60px" alt="" width="60" height="60" loading="lazy" /><span className="cm">{ALTURAS[m.id]}</span>
      <span className="vitrine"><Figura nome={m.figura} alt="" sizes="(min-width: 1100px) 230px, (min-width: 760px) 20vw" alto={150} classe="fig" /></span>
      <span className="card-p"><h3>{m.nome}</h3>
        {v !== null && <span className="card-v"><small>desde <s className="com10">{reais(v)}</s></small><b className="t sem10">{reais(v)}</b><b className="t com10">{dinheiro(comCupom(v))}</b></span>}
        <i className="ir" aria-hidden="true"><Seta /></i></span></Elo>
  </article>; })}</div>;
