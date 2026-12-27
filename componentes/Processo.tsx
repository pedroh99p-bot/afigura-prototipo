'use client';
import { useEffect, useRef, useState } from 'react';
import { Icone } from './Icone';
import { Certo, Seta, Voltar } from './Icones';

const ETAPAS = [
  ['compra', 'Você compra no site', 'cartao', ''],
  ['conversa', 'Manda a foto no WhatsApp', 'conversa', ''],
  ['p-modelo', 'Vira modelo 3D', 'modelo', 'Tela de computador com o modelo 3D cinza da boneca'],
  ['p-aprova', 'Você aprova', 'aprova', 'Prévia colorida da boneca na tela de um celular'],
  ['p-impressao', 'A gente imprime', 'impressora', 'Impressora 3D imprimindo a boneca em plástico creme'],
  ['p-pintura', 'Pinta à mão', 'pincel', 'Mão pintando a jaqueta da boneca com pincel fino'],
  ['p-caixa', 'Vai na caixinha', 'caixa', 'Boneca pronta sendo colocada na caixa da a.figura'],
];
/** Da foto até a caixa: carrossel que anda com o dedo ou com as setas, nunca sozinho. */
export function Processo({ titulo }: { titulo?: string }) {
  const fila = useRef<HTMLOListElement>(null), [i, setI] = useState(0), [fim, setFim] = useState(false);
  useEffect(() => {
    const el = fila.current!, f = () => { const c = [...el.children] as HTMLElement[]; setFim(el.scrollLeft + el.clientWidth >= el.scrollWidth - 8); setI(c.reduce((m, x, k) => (Math.abs(x.offsetLeft - c[0].offsetLeft - el.scrollLeft) < Math.abs(c[m].offsetLeft - c[0].offsetLeft - el.scrollLeft) ? k : m), 0)); };
    f(); el.addEventListener('scroll', f, { passive: true }); return () => el.removeEventListener('scroll', f);
  }, []);
  const vai = (d: number) => { const el = fila.current!, c = el.children as HTMLCollectionOf<HTMLElement>; el.scrollBy({ left: d * (c[1].offsetLeft - c[0].offsetLeft), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };
  return <div className="processo">
    <div className="larg processo-topo"><div data-surge><h2>{titulo ?? <>Da sua foto <span className="pincel">até a caixa</span></>}</h2></div>
      <div className="setas"><button aria-label="Etapa anterior" disabled={i === 0} onClick={() => vai(-1)}><Voltar /></button><button aria-label="Próxima etapa" disabled={fim} onClick={() => vai(1)}><Seta /></button></div></div>
    <ol className="etapas" ref={fila} tabIndex={0} aria-label="Etapas, da foto até a caixa">{ETAPAS.map(([img, t, icone, alt]) => <li key={t}>
      {alt ? <img src={`/img/${img}-480.webp`} srcSet={`/img/${img}-480.webp 480w, /img/${img}-900.webp 900w`} sizes="(min-width: 760px) 340px, 78vw" width="480" height="640" alt={alt} loading="lazy" />
        : img === 'compra' ? <div className="conversa compra"><img src="/img/r-bia-toyart-480.webp" width="480" height="720" alt="Boneca Toy Art da Bia, escolhida no site" loading="lazy" /><p><Certo />Pagamento confirmado</p></div>
        : <div className="conversa"><p>Olha a foto!</p><img src="/img/bia-foto-480.webp" width="480" height="640" alt="Foto da Bia, de cabelo cacheado e jaqueta mostarda, enviada na conversa" loading="lazy" /></div>}
      <div><b><Icone n={icone} /></b><h3>{t}</h3></div></li>)}</ol>
    <div className="larg pontos" aria-hidden="true">{ETAPAS.map((_, k) => <i key={k} className={k <= i || fim ? 'on' : ''} />)}</div>
  </div>;
}
