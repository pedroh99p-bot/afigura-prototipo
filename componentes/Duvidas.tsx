'use client';
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { PRODUCAO } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { Mais } from './Icones';

const D = [
  { p: 'Fica parecido?', i: 'rosto', foto: 'p-aprova', t: 'Você vê antes.', r: 'A prévia chega no WhatsApp. A gente só imprime depois que você aprova.' },
  { p: 'Chega inteiro?', i: 'caixa', foto: 'p-caixa', t: 'Vai em caixa própria.', r: 'Se quebrar no caminho, manda uma foto e a gente resolve.' },
  { p: 'Demora?', i: 'prazo', foto: 'p-impressao', t: `${PRODUCAO.normal}.`, r: 'É o tempo de modelar, imprimir e pintar. Depois vem a entrega.' },
  { p: 'E se eu desistir?', i: 'volta', foto: 'mao', t: '7 dias para devolver.', r: 'Contados do dia em que o boneco chega na sua casa.' },
];
/** As quatro dúvidas que seguram a compra, uma embaixo da outra. As fechadas acendem em sequência até a pessoa tocar em uma. */
export function Duvidas() {
  const [k, setK] = useState(0), [tocou, setTocou] = useState(false), [viu, setViu] = useState(false), el = useRef<HTMLDivElement>(null), foto = D[k < 0 ? 0 : k].foto;
  useEffect(() => { const io = new IntersectionObserver(([e]) => setViu(e.isIntersecting), { rootMargin: '0px 0px -25% 0px' }); io.observe(el.current!); return () => io.disconnect(); }, []);
  return <div className={`duvidas ${viu && !tocou ? 'chama' : ''}`} ref={el}>
    <div className="duv-l">{D.map((d, i) => <div key={d.p} className={`duv ${i === k ? 'aberta' : ''}`} style={{ '--i': i } as CSSProperties}>
      <h3><button type="button" aria-expanded={i === k} aria-controls={`duv-${i}`} onClick={() => { setTocou(true); setK(i === k ? -1 : i); }}><Icone n={d.i} />{d.p}<i aria-hidden="true"><Mais /></i></button></h3>
      <div className="duv-r" id={`duv-${i}`} inert={i !== k}><div><img src={`/img/${d.foto}-280.webp`} width="96" height="96" alt="" loading="lazy" /><p><b className="t">{d.t}</b>{d.r}</p></div></div></div>)}</div>
    <img className="duv-f" key={foto} src={`/img/${foto}-900.webp`} width="900" height="1200" alt="" loading="lazy" /></div>;
}
