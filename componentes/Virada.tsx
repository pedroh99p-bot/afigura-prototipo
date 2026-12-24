'use client';
import { useEffect, useRef } from 'react';
import { Desce, Whats } from './Icones';
import type { Pintura } from '@/lib/pintura';

const F = (n: string, w: number) => `/img/familia-${n}-${w}.webp`;

/** Abertura: a foto da família é impressa camada por camada e depois pintada, no ritmo da rolagem. A folha seguinte sobe por cima. */
export function Virada({ whats }: { whats: string }) {
  const raiz = useRef<HTMLElement>(null), tela = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const r = raiz.current!, c = tela.current!;
    let vivo = true, pint: Pintura | null = null, desfaz = () => {};
    const simples = () => document.documentElement.classList.add('sem-virada');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { simples(); return () => document.documentElement.classList.remove('sem-virada'); }
    // a foto já está na tela; o motor só carrega quando a página sossega ou no primeiro gesto
    const sossega = new Promise<void>((ok) => {
      const vai = () => { gestos.forEach((g) => removeEventListener(g, vai)); clearTimeout(espera); ok(); }, gestos = ['scroll', 'pointerdown', 'pointermove', 'touchstart', 'keydown'], espera = setTimeout(vai, 2200);
      gestos.forEach((g) => addEventListener(g, vai, { passive: true, once: true })); if (scrollY > 0) vai();
    });
    (async () => {
      await sossega;
      const [{ gsap }, { ScrollTrigger }, { criarPintura }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('@/lib/pintura')]);
      const w = c.clientHeight * devicePixelRatio > 1300 ? 1200 : 900;
      if (!vivo) return;
      pint = await criarPintura(c, [F('foto', w), F('impressa', w), F('pintada', w)], () => ({ x: 0.5, y: 1 }));
      if (!vivo) { pint?.desmontar(); return; }
      if (!pint) { simples(); return; }
      c.classList.add('pronto');
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
      const ctx = gsap.context(() => {
        const e = { v: 0 }, cenas = gsap.utils.toArray<HTMLElement>('.cena'), folha = document.querySelector('.folha');
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: r, start: 'top top', end: () => `+=${r.offsetHeight - 2 * r.firstElementChild!.clientHeight}`, scrub: 0.45 }, onUpdate: () => pint!.etapa(e.v) });
        const sai = (i: number, t: number) => tl.to(cenas[i], { autoAlpha: 0, y: -46, duration: 0.07, ease: 'power2.in' }, t);
        const vem = (i: number, t: number) => tl.fromTo(cenas[i], { autoAlpha: 0, y: 54 }, { autoAlpha: 1, y: 0, duration: 0.1, ease: 'power3.out' }, t);
        tl.to('.desce', { autoAlpha: 0, duration: 0.05 }, 0.02);
        sai(0, 0.1); tl.to(e, { v: 1, duration: 0.4 }, 0.06); vem(1, 0.19);
        sai(1, 0.49); tl.to(e, { v: 2, duration: 0.42 }, 0.5); vem(2, 0.57);
        tl.to({}, { duration: 0.08 }, 0.92);
        // a página seguinte sobe por cima da cena, que recua e escurece: sem corte
        if (folha) gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: folha, start: 'top bottom', end: 'top top', scrub: true } })
          .fromTo(cenas[2], { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.08, immediateRender: false }, 0).to('.virada-foto', { scale: 0.93, yPercent: matchMedia('(min-width: 900px)').matches ? -12 : -42, transformOrigin: '50% 60%' }, 0).to('.virada-veu', { opacity: 0.62, duration: 0.4 }, 0);
      }, r);
      desfaz = () => ctx.revert();
    })().catch(simples);
    return () => { vivo = false; desfaz(); pint?.desmontar(); document.documentElement.classList.remove('sem-virada'); };
  }, []);
  return <section className="virada escuro" ref={raiz} aria-label="Da foto ao boneco">
    <div className="virada-tela">
      <div className="virada-foto">
        <img src={F('foto', 900)} srcSet={`${F('foto', 600)} 600w, ${F('foto', 900)} 900w, ${F('foto', 1200)} 1200w`} sizes="(min-width: 900px) 54vw, 120vw" width="1200" height="1600" fetchPriority="high" alt="Foto de um homem de barba, uma mulher de cabelo comprido, uma avó de óculos e um cachorro caramelo. Ao rolar a página, a família vira boneco Toy Art impresso em 3D e pintado à mão, em uma base preta com o nome Nossa família." />
        <canvas ref={tela} aria-hidden="true" />
      </div>
      <div className="virada-veu" aria-hidden="true" />
      <div className="cena entra"><h1>A sua foto <span className="pincel veio">vira boneco.</span></h1><p>Impresso em 3D e pintado à mão. Você só paga depois de aprovar a prévia.</p><div className="acoes"><a className="botao" href={whats} target="_blank" rel="noopener"><Whats />Pedir orçamento no WhatsApp</a><a className="liga" href="#modelos" onClick={(ev) => { ev.preventDefault(); document.getElementById('modelos')?.scrollIntoView(); }}>Ver modelos e preços</a><div className="previa" aria-hidden="true"><img src={F('pintada', 480)} alt="" width="480" height="640" /></div></div></div>
      <div className="cena"><h2>Sai da impressora, camada por camada.</h2><p>Impressão 3D em plástico de alta qualidade.</p></div>
      <div className="cena"><h2>Ganha cor na mão, no pincel.</h2><p>E o nome de vocês em relevo na base.</p><div className="acoes"><a className="botao" href={whats} target="_blank" rel="noopener"><Whats />Pedir orçamento no WhatsApp</a></div></div>
      <div className="desce" aria-hidden="true">Desce para ver <Desce /></div>
      <p className="selo">Imagem ilustrativa</p>
    </div>
  </section>;
}
