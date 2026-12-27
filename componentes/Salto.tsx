'use client';
import { useEffect, useRef } from 'react';
import { MEDIDAS } from '@/lib/modelos';
const TURMA = ['dandara', 'caramelo', 'rafa', 'noiva', 'noivo', 'laranja', 'vovo', 'ze', 'formanda', 'poodle', 'caua', 'lu', 'preto', 'menino'];
/** A turma em fila antes do rodapé: dá um pulinho em onda quando aparece e outro a cada toque. */
export function Salto() {
  const fila = useRef<HTMLDivElement>(null);
  const pula = (b: Element, atraso = 0) => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; b.firstElementChild!.animate([{ transform: 'none' }, { transform: 'scale(1.08,.86)', offset: .18 }, { transform: 'translateY(-26px) rotate(5deg)', offset: .48 }, { transform: 'scale(1,.94)', offset: .78 }, { transform: 'none' }], { duration: 750, delay: atraso, easing: 'cubic-bezier(.3,.7,.4,1)' }); };
  useEffect(() => { const f = fila.current!, o = new IntersectionObserver(([e]) => { if (!e.isIntersecting) return; o.disconnect(); [...f.children].forEach((b, i) => pula(b, i * 70)); }, { rootMargin: '0px 0px -8% 0px' }); o.observe(f); return () => o.disconnect(); }, []);
  return <div className="salto" ref={fila} aria-hidden="true">{TURMA.map((n) => <span key={n} onPointerDown={(e) => pula(e.currentTarget)}><img src={`/img/m-${n}.webp`} alt="" width={MEDIDAS['t-' + n][0]} height={MEDIDAS['t-' + n][1]} loading="lazy" decoding="async" /></span>)}</div>;
}
