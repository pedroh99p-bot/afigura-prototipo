'use client';
import { useEffect, useRef } from 'react';
import { Montar } from './Montar';

const F = (n: string) => ({ src: `/img/a-${n}-1080.webp`, srcSet: `/img/a-${n}-720.webp 720w, /img/a-${n}-1080.webp 1080w`, sizes: '(min-width: 900px) 60vw, 100vw', width: 1080, height: 1350 });
/** A foto vira boneco. O dedo só escolhe a etapa: cada passagem corre sozinha, no tempo dela, e nunca trava no meio. */
export function Abertura({ preco }: { preco: string | null }) {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const r = raiz.current!; let etapa = 0, relogio: ReturnType<typeof setTimeout>;
    const poe = (n: number) => {
      if (n === etapa) return; const era = etapa; etapa = n;
      r.classList.remove('e0', 'e1', 'e2', 'anda-crua', 'anda-pinta'); r.classList.add(`e${n}`);
      if ((era === 0) !== (n === 0)) r.classList.add('anda-crua'); if ((era === 2) !== (n === 2)) r.classList.add('anda-pinta');
      clearTimeout(relogio); relogio = setTimeout(() => r.classList.remove('anda-crua', 'anda-pinta'), 620);
    };
    const rola = () => { const s = scrollY / innerHeight; poe(s < .1 ? 0 : s < .5 ? 1 : 2); };
    r.querySelectorAll('img').forEach((i) => { i.decode?.().catch(() => {}); });   // deixa as três prontas: a primeira passada não engasga
    rola(); addEventListener('scroll', rola, { passive: true }); return () => { clearTimeout(relogio); removeEventListener('scroll', rola); };
  }, []);
  return <section className="abertura e0" ref={raiz} aria-label="Da foto ao boneco"><div className="ab-tela">
    <div className="ab-falas"><div className="ab-titulos"><h1 className="f0">A sua foto vira boneco.</h1><p className="t f1" aria-hidden="true">Camada por camada.</p><p className="t f2" aria-hidden="true">Pintado<br />à mão.</p></div><p className="ab-sub">Você aprova antes de a gente imprimir.</p><Montar preco={preco} /></div>
    <div className="ab-palco"><img {...F('foto')} fetchPriority="high" alt="Foto de um casal com a avó e um cachorro caramelo. Ao rolar a página, a família vira boneco impresso em 3D e pintado à mão, em uma base preta com o nome Nossa família." />
      <div className="ab-capa ab-crua" aria-hidden="true"><img {...F('crua')} fetchPriority="low" alt="" /></div><div className="ab-capa ab-pinta" aria-hidden="true"><img {...F('pintada')} fetchPriority="low" alt="" /></div></div>
    <span className="selo">Imagem ilustrativa</span>
  </div></section>;
}
