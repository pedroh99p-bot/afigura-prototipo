'use client';
import { useState } from 'react';
import { linkWhats, pedido } from '@/lib/loja.mjs';
import { desde } from '@/lib/modelos';
import { Elo } from './Passagem';
import { Preco } from './Preco';
import { Figura } from './Figura';
import { Whats } from './Icones';

const OPCOES = [
  { n: 'Só eu', q: '1 pessoa', n1: 1, n2: 0, nota: 'Uma pessoa em Toy Art.', foto: 'bia-foto', fig: 'bia-toyart', alt: 'Bia virou boneca Toy Art, em base preta com o nome dela' },
  { n: 'Casal', q: 'casal', n1: 2, n2: 0, nota: 'Os dois em Toy Art, na mesma base.', foto: 'casal-foto', fig: 'casal', alt: 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo' },
  { n: 'Família', q: 'família', n1: 3, n2: 0, nota: 'Três pessoas em Toy Art. Cada pet junto, mais R$ 80.', foto: 'familia-foto', fig: '', alt: 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro, na base preta Nossa família' },
  { n: 'Meu pet', q: 'meu pet', n1: 0, n2: 1, nota: 'Um pet em Toy Art.', foto: 'pipoca-foto', fig: 'pipoca', alt: 'Cachorro caramelo em Toy Art, em base preta com o nome Pipoca' },
];
/** Escolhe quem vai e vê a foto ao lado do boneco. */
export function Turma({ numero, precos }: { numero: string; precos: boolean }) {
  const [i, setI] = useState(1), o = OPCOES[i];
  return <div className="turma larg">
    <div className="turma-txt" data-surge><h2>Você, o casal ou <span className="pincel">a turma toda.</span></h2><p className="guia">Todo mundo junto na mesma base. Não tem foto com todos? Manda uma de cada.</p>
      <div className="fichas" role="group" aria-label="Quem vai virar boneco">{OPCOES.map((x, k) => <button key={x.n} aria-pressed={k === i} onClick={() => setI(k)}>{x.n}</button>)}</div>
      {precos && <Preco valor={desde('toyart', o.n1, o.n2)!} nota={o.nota} />}
      <div className="acoes"><a className="botao" href={linkWhats(numero, pedido([`Quem vai: ${o.q}`], 'quem vai'))} target="_blank" rel="noopener"><Whats />Pedir orçamento</a><Elo className="liga" href={`/criar?pessoas=${o.n1}&pets=${o.n2}`}>Montar na tela</Elo></div></div>
    <div className="turma-palco" key={i} role="group" aria-label={`Foto e boneco: ${o.n}`}>
      <figure className="turma-foto"><img src={`/img/${o.foto}-480.webp`} srcSet={`/img/${o.foto}-480.webp 480w, /img/${o.foto}-900.webp 900w`} sizes="(min-width: 900px) 330px, 52vw" width="480" height="640" alt="A foto que veio pelo WhatsApp" loading="lazy" /><figcaption>A foto</figcaption></figure>
      {o.fig ? <Figura nome={o.fig} alt={o.alt} classe={`turma-fig ${o.fig}`} sizes="(min-width: 900px) 440px, 62vw" /> : <figure className="turma-foto turma-peca"><img src="/img/familia-pintada-900.webp" width="900" height="1200" alt={o.alt} loading="lazy" /></figure>}
      <p className="selo">Imagem ilustrativa</p>
    </div>
  </div>;
}
