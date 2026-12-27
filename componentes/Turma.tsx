'use client';
import { useState } from 'react';
import { desde } from '@/lib/modelos';
import { Icone } from './Icone';
import { Seta } from './Icones';
import { Montar } from './Montar';
import { Figura } from './Figura';

const OPCOES = [
  { n: 'Só eu', i: 'pessoa', cor: 'mostarda', n1: 1, n2: 0, foto: 'bia-foto', fig: 'bia-toyart', alt: 'Bia virou boneca Toy Art, em base preta com o nome dela' },
  { n: 'Casal', i: 'casal', cor: 'barro', n1: 2, n2: 0, foto: 'casal-foto', fig: 'casal', alt: 'Casal de mãos dadas em Toy Art, em base preta com os nomes Lia e Theo' },
  { n: 'Família', i: 'familia', cor: 'mel', n1: 3, n2: 0, foto: 'familia-foto', fig: '', alt: 'Família em Toy Art: homem de barba, mulher, avó de óculos e cachorro' },
  { n: 'Meu pet', i: 'pet', cor: 'mostarda', n1: 0, n2: 1, foto: 'pipoca-foto', fig: 'pipoca', alt: 'Cachorro caramelo em Toy Art, em base preta com o nome Pipoca' },
];
/** A imagem em cima e as quatro opções logo abaixo: toca e a foto e o boneco trocam na hora. */
export function Turma({ precos }: { precos: boolean }) {
  const [i, setI] = useState(1), o = OPCOES[i];
  return <div className="larg"><h2 data-surge>Você, o casal ou <span className="pincel">a turma toda.</span></h2>
    <div className="turma" data-surge>
      <div className={`turma-palco ${o.cor}`} role="group" aria-label={`Foto e boneco: ${o.n}`}>
        <div className="turma-troca" key={i}>
          <figure className="turma-foto"><img src={`/img/${o.foto}-480.webp`} srcSet={`/img/${o.foto}-240.webp 240w, /img/${o.foto}-480.webp 480w, /img/${o.foto}-900.webp 900w`} sizes="(min-width: 900px) 248px, (min-width: 600px) 206px, 31vw" width="480" height="640" alt="Foto de exemplo" loading="lazy" /></figure>
          <i className="turma-seta" aria-hidden="true"><Seta /></i>
          {o.fig ? <Figura nome={o.fig} alt={o.alt} classe={`turma-fig ${o.fig}`} sizes="(min-width: 900px) 420px, 52vw" /> : <img className="turma-fig familia" src="/img/turma-familia.webp" width="702" height="618" alt={o.alt} loading="lazy" decoding="async" />}
        </div>
        <p className="selo">Imagem ilustrativa</p>
      </div>
      <div className="turma-op" role="group" aria-label="Quem vai virar boneco">{OPCOES.map((x, k) => <button key={x.n} type="button" aria-pressed={k === i} onClick={() => setI(k)}><Icone n={x.i} />{x.n}</button>)}</div>
      <div className="turma-pe">{precos && <p><small>{o.n} em Toy Art, desde</small><b className="t" key={i}>{desde('toyart', o.n1, o.n2)}</b></p>}<Montar href={`/criar?pessoas=${o.n1}&pets=${o.n2}`} icone={o.i}>Montar assim</Montar></div>
    </div>
  </div>;
}
