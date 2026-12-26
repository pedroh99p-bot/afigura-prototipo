'use client';
import { useState } from 'react';
import { desde } from '@/lib/modelos';
import { Icone } from './Icone';
import { Montar } from './Montar';
import { Preco } from './Preco';
import { Figura } from './Figura';

const OPCOES = [
  { n: 'Só eu', i: 'pessoa', n1: 1, n2: 0, foto: 'bia-foto', fig: 'bia-toyart', alt: 'Bia virou boneca Toy Art, em base preta com o nome dela' },
  { n: 'Casal', i: 'casal', n1: 2, n2: 0, foto: 'casal-foto', fig: 'casal', alt: 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo' },
  { n: 'Família', i: 'familia', n1: 3, n2: 0, foto: 'familia-foto', fig: '', alt: 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro, na base preta Nossa família' },
  { n: 'Meu pet', i: 'pet', n1: 0, n2: 1, foto: 'pipoca-foto', fig: 'pipoca', alt: 'Cachorro caramelo em Toy Art, em base preta com o nome Pipoca' },
];
/** Escolhe quem vai e vê a foto ao lado do boneco. */
export function Turma({ precos }: { precos: boolean }) {
  const [i, setI] = useState(1), o = OPCOES[i];
  return <div className="turma larg">
    <div className="turma-txt" data-surge><h2>Você, o casal ou <span className="pincel">a turma toda.</span></h2>
      <div className="fichas" role="group" aria-label="Quem vai virar boneco">{OPCOES.map((x, k) => <button key={x.n} aria-pressed={k === i} onClick={() => setI(k)}><Icone n={x.i} />{x.n}</button>)}</div>
      {precos && <Preco valor={desde('toyart', o.n1, o.n2)!} nota={o.n1 === 3 ? 'Três pessoas em Toy Art' : 'Em Toy Art'} />}
      <div className="acoes"><Montar href={`/criar?pessoas=${o.n1}&pets=${o.n2}`} icone={o.i}>Montar assim</Montar></div></div>
    <div className="turma-palco" key={i} role="group" aria-label={`Foto e boneco: ${o.n}`}>
      <figure className="turma-foto"><img src={`/img/${o.foto}-480.webp`} srcSet={`/img/${o.foto}-480.webp 480w, /img/${o.foto}-900.webp 900w`} sizes="(min-width: 900px) 330px, 52vw" width="480" height="640" alt="A foto que veio pelo WhatsApp" loading="lazy" /><figcaption>A foto</figcaption></figure>
      {o.fig ? <Figura nome={o.fig} alt={o.alt} classe={`turma-fig ${o.fig}`} sizes="(min-width: 900px) 440px, 62vw" /> : <figure className="turma-foto turma-peca"><img src="/img/familia-pintada-900.webp" width="900" height="1200" alt={o.alt} loading="lazy" /></figure>}
      <p className="selo">Imagem ilustrativa</p>
    </div>
  </div>;
}
