'use client';
import { useEffect, useRef, type CSSProperties } from 'react';
import { MEDIDAS } from '@/lib/modelos';

/** De trás para a frente. Quem tem * só entra na tela larga. */
const FILAS = [
  ['mel*', 'e-0*', 'vovo', 'davi', 'shih', 'bia', 'ze', 'preto', 'e-2*', 'nina*'],
  ['vo*', 'poodle', 'noiva', 'noivo', 'laranja', 'formanda', 'caua', 'e-1*'],
  ['pipoca*', 'menino', 'dandara', 'caramelo', 'rafa', 'lu', 'leo*'],
];
const ONDAS = ['M0 40C120 8 260 2 400 22S660 66 820 46 1080 4 1220 16 1380 48 1440 40V100H0Z', 'M0 18C140 44 260 62 420 48S700 4 860 10 1120 58 1260 54 1390 26 1440 18V100H0Z', 'M0 52C160 20 300 8 470 20S760 58 900 48 1150 6 1290 14 1410 44 1440 52V100H0Z'];
const FIOS = ONDAS.map((d) => d.replace('V100H0Z', ''));
const medida = (n: string) => n.startsWith('e-') ? MEDIDAS[n].map((x) => x * 1.44) : MEDIDAS['t-' + n];   // a turma de uniforme foi salva em outra escala
/** Entre a abertura e os modelos: três morros sobem um na frente do outro e a turma inteira brota de trás deles. */
export function Chegada() {
  const raiz = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const r = raiz.current!, casa = document.querySelector<HTMLElement>('.abertura'); let pedido = 0;
    const poe = () => {
      pedido = 0; const b = r.getBoundingClientRect(), p = Math.max(0, Math.min(1, (innerHeight - b.top) / (b.height * 1.1)));
      r.style.setProperty('--p', p.toFixed(3)); casa?.style.setProperty('--vai', p.toFixed(3));
      [.2, .42, .62].forEach((x, i) => r.children[i].classList.toggle('brota', p > x || (p > 0 && r.children[i].classList.contains('brota'))));   // só recolhe quando a pessoa volta para a abertura
    };
    const rola = () => { pedido ||= requestAnimationFrame(poe); };
    poe(); addEventListener('scroll', rola, { passive: true }); addEventListener('resize', rola); return () => { cancelAnimationFrame(pedido); removeEventListener('scroll', rola); removeEventListener('resize', rola); };
  }, []);
  return <div className="chegada" ref={raiz} aria-hidden="true">{FILAS.map((f, k) => <div key={k} className={`camada m${k}`}>
    <div className="gente">{f.map((n, i) => { const so = n.endsWith('*'), x = n.replace('*', ''), [w, h] = medida(x); return <span key={x} className={so ? 'larga' : ''} style={{ '--h': h / 820, '--i': Math.abs(i - (f.length - 1) / 2), '--g': i % 2 ? '7deg' : '-7deg' } as CSSProperties}><img src={x.startsWith('e-') ? `/img/${x}.webp` : `/img/m-${x}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" /></span>; })}</div>
    <div className="morro"><svg viewBox="0 0 1440 100" preserveAspectRatio="none"><path d={ONDAS[k]} />{[13, 25].map((y) => <path key={y} className="fio" d={FIOS[k]} transform={`translate(0 ${y})`} />)}</svg></div>
  </div>)}</div>;
}
