'use client';
import { useEffect, useRef } from 'react';
import { Elo } from './Passagem';
import { Desce, Seta } from './Icones';
import type { Pintura } from '@/lib/pintura';

const F = (n: string, w: number) => `/img/familia-${n}-${w}.webp`;

/** Abertura: a foto da família é impressa camada por camada e depois pintada, no ritmo da rolagem. */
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
        const e = { v: 0 }, cenas = gsap.utils.toArray<HTMLElement>('.cena');
        const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: r, start: 'top top', end: 'bottom bottom', scrub: 0.45 }, onUpdate: () => pint!.etapa(e.v) });
        const sai = (i: number, t: number) => tl.to(cenas[i], { autoAlpha: 0, y: -46, duration: 0.05, ease: 'power2.in' }, t);
        const vem = (i: number, t: number) => tl.fromTo(cenas[i], { autoAlpha: 0, y: 54 }, { autoAlpha: 1, y: 0, duration: 0.07, ease: 'power3.out' }, t);
        tl.to('.desce', { autoAlpha: 0, duration: 0.04 }, 0.02);
        sai(0, 0.07); tl.to(e, { v: 1, duration: 0.36 }, 0.08); vem(1, 0.14);
        sai(1, 0.45); tl.to(e, { v: 2, duration: 0.38 }, 0.5); vem(2, 0.52);
        sai(2, 0.84); vem(3, 0.89);
        const cel = innerWidth < 900;      // no celular a foto sobe para o nome na base não ficar atrás da barra
        if (cel) tl.fromTo('.virada-foto', { y: 0, scale: 1, transformOrigin: '50% 100%' }, { y: -112, scale: innerHeight > 740 ? 1.07 : 1, duration: 0.14, ease: 'power1.inOut' }, 0.03);
        else tl.fromTo('.virada-foto', { scale: 1 }, { scale: 1.045, transformOrigin: '50% 100%', duration: 1 }, 0);
        tl.fromTo('.trilho i', { scaleY: 0 }, { scaleY: 1, duration: 1 }, 0);
        tl.to({}, { duration: 0.02 }, 0.98);
      }, r);
      desfaz = () => ctx.revert();
    })().catch(simples);
    return () => { vivo = false; desfaz(); pint?.desmontar(); document.documentElement.classList.remove('sem-virada'); };
  }, []);
  return <section className="virada escuro" ref={raiz} aria-label="Da foto ao boneco">
    <div className="virada-tela">
      <div className="virada-foto">
        <img src={F('foto', 900)} srcSet={`${F('foto', 600)} 600w, ${F('foto', 900)} 900w, ${F('foto', 1200)} 1200w`} sizes="(min-width: 900px) 54vw, 120vw" width="1200" height="1600" fetchPriority="high" alt="Foto de um homem de barba, uma mulher de cabelo comprido, uma avó de óculos e um cachorro caramelo. Ao rolar a página, a família vira boneco cabeção pintado à mão, em uma base de madeira com o nome Nossa família." />
        <canvas ref={tela} aria-hidden="true" />
      </div>
      <div className="cena entra"><h1>A sua foto <span className="pincel veio">vira boneco.</span></h1><p>Manda a foto no WhatsApp e recebe uma <strong>prévia grátis</strong>. Você só decide depois de ver.</p><div className="acoes"><Elo href="/criar" className="botao">Quero minha prévia grátis <Seta /></Elo><a className="liga so-larga" href={whats} target="_blank" rel="noopener">Só quero mandar a foto</a></div></div>
      <div className="cena"><h2>Gostou?<br />A gente faz.</h2><p>Camada por camada, do jeito da foto.</p></div>
      <div className="cena"><h2>Depois vem a tinta.</h2><p>Cabelo, óculos, roupa e sorriso. Tudo pintado à mão.</p></div>
      <div className="cena"><h2>Pronto.<br />Virou boneco.</h2><p>Com o nome que você escolher na base.</p><div className="acoes so-larga"><Elo href="/criar" className="botao">Quero minha prévia grátis <Seta /></Elo></div></div>
      <div className="desce" aria-hidden="true">Desce para ver <Desce /></div>
      <p className="selo">Imagem ilustrativa</p><div className="trilho" aria-hidden="true"><i /></div>
    </div>
  </section>;
}
