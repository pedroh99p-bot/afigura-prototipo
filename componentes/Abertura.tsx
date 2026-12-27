'use client';
import { useEffect, useRef } from 'react';
import { naRolagem } from '@/lib/rolagem';
import { Montar } from './Montar';

const F = (n: string) => ({ src: `/img/ab-${n}-1080.webp`, srcSet: `/img/ab-${n}-600.webp 600w, /img/ab-${n}-720.webp 720w, /img/ab-${n}-1080.webp 1080w`, sizes: '(min-width: 900px) 60vw, 240px', width: 1080, height: 1350 });
/** A foto vira boneco. O dedo só escolhe a etapa: cada passagem corre sozinha, no tempo dela, e nunca trava no meio.
    As três imagens são recortadas: o fundo é do CSS e troca com o tema. Por isso a de trás some no mesmo compasso em que a da frente aparece.
    Quem anda é o <span>; a sombra fica na imagem parada dentro dele, desenhada uma vez só. */
export function Abertura({ preco }: { preco: string | null }) {
  const raiz = useRef<HTMLElement>(null);
  useEffect(() => {
    const r = raiz.current!; let etapa = 0, relogio: ReturnType<typeof setTimeout>;
    const poe = (n: number) => {
      if (n === etapa) return; const era = etapa; etapa = n;
      r.classList.remove('e0', 'e1', 'e2', 'anda-crua', 'anda-pinta'); r.classList.add(`e${n}`);
      if ((era === 0) !== (n === 0)) r.classList.add('anda-crua'); if ((era === 2) !== (n === 2)) r.classList.add('anda-pinta');
      clearTimeout(relogio); relogio = setTimeout(() => r.classList.remove('anda-crua', 'anda-pinta'), 700);
    };
    r.querySelectorAll('img').forEach((i) => { i.decode?.().catch(() => {}); });   // deixa as três prontas: a primeira passada não engasga
    const solta = naRolagem((y, h) => poe(y < h * .1 ? 0 : y < h * .45 ? 1 : 2)); return () => { clearTimeout(relogio); solta(); };
  }, []);
  return <section className="abertura e0" ref={raiz} aria-label="Da foto ao boneco"><div className="ab-tela">
    <i className="ab-sol" aria-hidden="true" />
    <div className="ab-falas"><div className="ab-titulos"><h1 className="f0">A sua foto vira boneco.</h1><p className="t f1" aria-hidden="true">Camada por camada.</p><p className="t f2" aria-hidden="true">Pintado<br />à mão.</p></div><p className="ab-sub">Você aprova antes de a gente imprimir.</p><Montar preco={preco} /></div>
    <div className="ab-palco">
      <i className="ab-sombra" aria-hidden="true" />
      <div className="ab-capa ab-antes"><div>
        <div className="ab-capa ab-foto"><span><img {...F('foto')} alt="Foto de um homem de camiseta verde, uma mulher de blusa laranja, a avó de casaco mostarda e o cachorro caramelo" fetchPriority="high" /></span></div>
        <div className="ab-capa ab-crua"><span><img {...F('crua')} alt="" fetchPriority="low" /></span></div></div></div>
      <div className="ab-capa ab-pinta"><span><img {...F('pintada')} alt="A mesma família em boneco Toy Art pintado à mão, na base preta escrita Nossa família" fetchPriority="low" /></span></div>
    </div>
    <span className="selo">Imagem ilustrativa</span>
  </div></section>;
}
