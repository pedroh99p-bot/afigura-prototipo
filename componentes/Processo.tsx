'use client';
import { useEffect, useRef, useState } from 'react';
import { Seta, Voltar } from './Icones';

const ETAPAS = [
  ['', 'Você manda a foto', 'Pelo WhatsApp, a qualquer hora. Uma foto nítida, de frente, já resolve.', ''],
  ['p-modelo', 'A gente modela em 3D', 'Cabelo, roupa e acessório, tudo a partir da sua foto.', 'Tela de computador com o modelo 3D cinza da boneca'],
  ['p-aprova', 'Você aprova', 'A prévia chega no WhatsApp. Quer mudar algo? É só falar.', 'Prévia colorida da boneca na tela de um celular'],
  ['p-impressao', 'A peça é impressa', 'Impressão 3D em PLA ou PETG de alta qualidade, camada por camada.', 'Impressora 3D imprimindo a boneca em plástico creme'],
  ['p-pintura', 'Pintamos à mão', 'A peça é lixada, preparada e pintada parte por parte.', 'Mão pintando a jaqueta da boneca com pincel fino'],
  ['p-caixa', 'Vai para a caixinha', 'Bem protegida e pronta para dar de presente.', 'Boneca pronta sendo colocada na caixa da a.figura'],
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
    <div className="larg processo-topo"><div data-surge><h2>{titulo ?? <>Da sua foto <span className="pincel">até a caixa</span></>}</h2><p className="guia">Você manda a foto e aprova. O resto é com a gente.</p></div>
      <div className="setas"><button aria-label="Etapa anterior" disabled={i === 0} onClick={() => vai(-1)}><Voltar /></button><button aria-label="Próxima etapa" disabled={fim} onClick={() => vai(1)}><Seta /></button></div></div>
    <ol className="etapas" ref={fila} tabIndex={0} aria-label="Etapas, da foto até a caixa">{ETAPAS.map(([img, t, d, alt], k) => <li key={t}>
      {img ? <img src={`/img/${img}-480.webp`} srcSet={`/img/${img}-480.webp 480w, /img/${img}-900.webp 900w`} sizes="(min-width: 760px) 340px, 78vw" width="480" height="640" alt={alt} loading="lazy" />
        : <div className="conversa"><p>Oi! Quero um orçamento.</p><img src="/img/bia-foto-480.webp" width="480" height="640" alt="Foto da Bia, de cabelo cacheado e jaqueta mostarda, enviada na conversa" loading="lazy" /></div>}
      <div><b className="t" aria-hidden="true">{k + 1}</b><h3>{t}</h3><p>{d}</p></div></li>)}</ol>
    <div className="larg pontos" aria-hidden="true">{ETAPAS.map((_, k) => <i key={k} className={k <= i || fim ? 'on' : ''} />)}</div>
  </div>;
}
