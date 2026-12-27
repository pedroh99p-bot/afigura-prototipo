'use client';
import { useState } from 'react';
import { PRODUCAO } from '@/lib/loja.mjs';
import { Icone } from './Icone';

const D = [
  { p: 'Fica parecido?', i: 'rosto', foto: 'p-aprova', t: 'Você vê antes.', r: 'A prévia chega no WhatsApp. A gente só imprime depois que você aprova.' },
  { p: 'Chega inteiro?', i: 'caixa', foto: 'p-caixa', t: 'Vai em caixa própria.', r: 'Se quebrar no caminho, manda uma foto e a gente resolve.' },
  { p: 'Demora?', i: 'prazo', foto: 'p-impressao', t: `${PRODUCAO.normal}.`, r: 'É o tempo de modelar, imprimir e pintar. Depois vem a entrega.' },
  { p: 'E se eu desistir?', i: 'volta', foto: 'mao', t: '7 dias para devolver.', r: 'Contados do dia em que o boneco chega na sua casa.' },
];
/** As quatro dúvidas que seguram a compra, cada uma com a imagem que responde. */
export function Duvidas() {
  const [k, setK] = useState(0);
  const anda = (e: React.KeyboardEvent) => { const n = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!n) return; e.preventDefault(); const x = (k + n + D.length) % D.length; setK(x); document.getElementById(`aba-${x}`)?.focus(); };
  return <div className="duvidas"><div className="abas" role="tablist" aria-label="Dúvidas" onKeyDown={anda}>{D.map((d, i) => <button key={d.p} type="button" role="tab" id={`aba-${i}`} aria-controls={`resp-${i}`} aria-selected={i === k} tabIndex={i === k ? 0 : -1} onClick={() => setK(i)}><Icone n={d.i} />{d.p}</button>)}</div>
    {D.map((d, i) => <div key={d.p} className="resposta" role="tabpanel" id={`resp-${i}`} aria-labelledby={`aba-${i}`} hidden={i !== k}><img src={`/img/${d.foto}-480.webp`} srcSet={`/img/${d.foto}-480.webp 480w, /img/${d.foto}-900.webp 900w, /img/${d.foto}-1200.webp 1200w`} sizes="(min-width: 1100px) 1100px, 92vw" width="900" height="1200" alt="" loading="lazy" /><div><p className="t">{d.t}</p><p>{d.r}</p></div></div>)}</div>;
}
