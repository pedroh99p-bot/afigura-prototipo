'use client';
import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import type { Escolha } from '@/lib/loja.mjs';
import { MEDIDAS as MED } from '@/lib/modelos';

type Nome = string;
const TURMA: Record<Escolha['estilo'], Nome[][]> = {
  toyart: [[], ['t-lu'], ['t-caua', 't-dandara'], ['t-rafa', 't-menino', 't-dandara'], ['t-ze', 't-lu', 't-menino', 't-caua']],
  caricatura: [[], ['davi'], ['davi', 'bia'], ['davi', 'leo', 'bia'], ['davi', 'leo', 'bia', 'vo']],
  realista: [[], ['marina'], ['marina', 'caio'], ['marina', 'caio', 'theo'], ['dalva', 'caio', 'marina', 'theo']],
};
const VIVOS = { cachorro: ['pipoca', 'nina'], gato: ['mel'], outro: ['outro'] };
const PETS: Record<Escolha['estilo'], Record<string, Nome[]>> = { toyart: { cachorro: ['t-caramelo', 't-poodle', 't-shih'], gato: ['t-laranja', 't-preto'], outro: ['outro'] }, caricatura: VIVOS, realista: VIVOS };
/** `~` marca o segundo do mesmo desenho: vai espelhado. */
const puro = (n: Nome) => n.split('~')[0], med = (n: Nome) => MED[puro(n)];
function bichos({ estilo, pets, bicho }: Escolha) {
  const pedidos = (bicho || (pets > 1 ? 'cachorro,gato' : 'cachorro')).split(','), vez: Record<string, number> = {};
  return Array.from({ length: pets }, (_, i) => { const p = pedidos[i % pedidos.length], t = p === 'cachorro' || p === 'gato' ? p : 'outro', l = PETS[estilo][t], n = vez[t] ?? 0; vez[t] = n + 1; return l[n % l.length] + '~'.repeat(Math.floor(n / l.length)); });
}
const ESPACO = { toyart: 0.5, caricatura: 0.42, realista: 0.47 }, CRIANCA = ['leo', 't-menino'];
const BASE = { alto: 253, topo: 146 };   // recorte da base preta: altura e altura do tampo

type Peca = { x: number; y: number; w: number; h: number; z: number };

/** Coloca cada boneco na base. Adultos atrás; criança e pets na frente. */
export function arruma(escolha: Escolha) {
  const { estilo, pessoas, nome } = escolha;
  const lugar = new Map<Nome, Peca>(), gente = TURMA[estilo][pessoas], so = pessoas === 0, ep = so ? 1.25 : estilo === 'realista' ? 0.62 : estilo === 'toyart' ? 0.9 : 0.78;
  let x = 0; const meio: number[] = [];
  gente.forEach((n, i) => {
    const [w, h] = MED[n]; if (i) x += (MED[gente[i - 1]][0] + w) * ESPACO[estilo];
    meio.push(x); lugar.set(n, { x, y: CRIANCA.includes(n) ? 34 : 0, w, h, z: CRIANCA.includes(n) ? 2 : 1 });
  });
  const fim = x, u = gente.length - 1;
  bichos(escolha).forEach((n, i) => {
    const w = med(n)[0] * ep, h = med(n)[1] * ep;
    const px = so ? i * (estilo === 'toyart' ? 470 : 330) : i === 0 ? fim + MED[gente[u]][0] * 0.42 + w * 0.32 : i === 1 ? -MED[gente[0]][0] * 0.42 - w * 0.32 : u > 0 ? (meio[u] + meio[u - 1]) / 2 : fim + MED[gente[u]][0] * 0.42 + w * 1.2;
    lugar.set(n, { x: px, y: so ? 14 : 48, w, h, z: 3 });
  });
  const ps = [...lugar.values()], esq = Math.min(...ps.map((p) => p.x - p.w / 2)), dir = Math.max(...ps.map((p) => p.x + p.w / 2)), c = (esq + dir) / 2;
  ps.forEach((p) => { p.x -= c; });
  const letras = [...nome.trim()].reduce((n, c) => n + (c !== c.toLowerCase() ? 1.28 : 1), 0),   // maiúscula ocupa mais
     base = Math.max(620, dir - esq + 150, letras > 11 ? letras * 31 + 190 : 0);
  return { lugar, base, alto: Math.max(...ps.map((p) => p.h - p.y)), corpo: Math.min(74, (base - 170) / (Math.max(letras, 1) * 0.66)) };
}

export function Palco({ escolha, festa, rotulo }: { escolha: Escolha; festa: number; rotulo: string }) {
  const caixa = useRef<HTMLDivElement>(null), [tam, setTam] = useState<[number, number]>([0, 0]), usados = useRef(new Map<Nome, Peca>()), [, limpa] = useState(0);
  const { lugar, base, alto, corpo } = useMemo(() => arruma(escolha), [escolha]);
  lugar.forEach((p, n) => usados.current.set(n, p));      // quem sai continua na tela até a animação acabar
  // ...e depois é tirado, para não pesar
  useEffect(() => { const t = setTimeout(() => { let foi = false; usados.current.forEach((_, n) => { if (!lugar.has(n)) foi = usados.current.delete(n) || foi; }); if (foi) limpa((x) => x + 1); }, 320); return () => clearTimeout(t); }, [lugar]);

  useEffect(() => {
    const el = caixa.current!, mede = () => setTam([el.clientWidth, el.clientHeight]);
    mede(); const ro = new ResizeObserver(mede); ro.observe(el);
    const mexe = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; const r = el.getBoundingClientRect(); el.style.setProperty('--mx', String(((e.clientX - r.left) / r.width - 0.5).toFixed(3))); };
    const volta = () => el.style.setProperty('--mx', '0');
    el.addEventListener('pointermove', mexe); el.addEventListener('pointerleave', volta);
    return () => { ro.disconnect(); el.removeEventListener('pointermove', mexe); el.removeEventListener('pointerleave', volta); };
  }, []);

  const pula = (el: Element, atraso = 0) => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    el.animate([{ transform: 'none' }, { transform: 'scale(1.05,.93)', offset: 0.16 }, { transform: 'translateY(-15%) scale(.97,1.04) rotate(-2deg)', offset: 0.46 }, { transform: 'scale(1.06,.92)', offset: 0.74 }, { transform: 'scale(.99,1.02)', offset: 0.88 }, { transform: 'none' }], { duration: 640, delay: atraso, easing: 'ease-in-out' });
  };
  useEffect(() => { if (festa) caixa.current!.querySelectorAll('.boneco:not(.fora) > span').forEach((e, i) => pula(e, i * 90)); }, [festa]);

  const cena = alto + BASE.topo * 0.62 + (BASE.alto - BASE.topo) + 60, escala = tam[0] ? Math.min((tam[0] * 0.9) / base, (tam[1] - 46) / cena) : 0;
  return <div className="criar-palco" ref={caixa} role="img" aria-label={rotulo}>
    {escala > 0 && <div className="cena-b" style={{ transform: `translateY(${-Math.max(42, (tam[1] - cena * escala) * 0.42)}px) scale(${escala})` }}>
      <div className="base-b" style={{ width: base }}><i /><b className="t" style={{ fontSize: corpo }}>{escolha.nome.trim()}</b></div>
      {[...usados.current].map(([n, p]) => {
        const fica = lugar.has(n), src = `url(/img/b-${puro(n)}.webp)`;
        return <div key={n} className={`boneco ${fica ? '' : 'fora'}`} style={{ width: p.w, height: p.h, zIndex: p.z + 2, transform: `translate3d(${p.x - p.w / 2}px, ${p.y}px, 0)`, '--img': src, '--fundo': p.z } as CSSProperties} onClick={(e) => { pula(e.currentTarget.firstElementChild!); }}>
          <span style={n.endsWith('~') ? { scale: '-1 1' } : undefined}><i /></span>
        </div>;
      })}
    </div>}
  </div>;
}
