'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { boneco, cupom, recado } from '@/lib/guardado';
import { escolha } from '@/lib/medir';
import { CUPOM } from '@/lib/pagar.mjs';
import { Elo } from './Passagem';

type Recado = { texto: string; href?: string };
const SEM_CUPOM = ['/criar', '/pagar', '/empresas', '/privacidade', '/trocas'];
/** O recado no pé da tela e o cartão dos 10%. O cartão espera a pessoa ver os modelos e só aparece uma vez a cada 30 dias. */
export function Avisos() {
  const c = usePathname(), era = useRef(c), [r, setR] = useState<Recado | null>(null), [vem, setVem] = useState(false), [card, setCard] = useState(false);
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const f = (e: Event) => { const d = (e as CustomEvent<Recado>).detail; setR(d); setVem(true); clearTimeout(t); t = setTimeout(() => setVem(false), d.href ? 9000 : 3800); };
    addEventListener('recado', f); return () => { clearTimeout(t); removeEventListener('recado', f); };
  }, []);
  useEffect(() => {
    const de = era.current; era.current = c; if (['/criar', '/pagar'].includes(c)) setVem(false);
    if (de !== '/criar' || c === '/criar' || c === '/pagar') return;
    const url = boneco.le(); if (!url) return; const t = setTimeout(() => recado('Seu boneco ficou guardado.', url), 900); return () => clearTimeout(t);
  }, [c]);
  useEffect(() => {
    setCard(false); if (SEM_CUPOM.includes(c) || !cupom.mostra()) return;
    let y = -1;   // mostrou e a pessoa seguiu rolando: sai da frente sozinho. O bilhete embaixo dos modelos continua lá.
    const f = () => { if (y >= 0) { if (Math.abs(scrollY - y) > innerHeight * .9) { removeEventListener('scroll', f); cupom.fecha(); setCard(false); } return; }
      const m = document.getElementById('modelos')?.getBoundingClientRect(); if (!escolha() || document.querySelector('.cookies') || !(m ? m.bottom < innerHeight * .4 : scrollY > innerHeight * 1.6)) return; if (!cupom.mostra()) return removeEventListener('scroll', f); y = scrollY; setCard(true); };
    addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [c]);
  const dentro = r && <><img src="/img/r-bia-toyart-480.webp" alt="" width="323" height="480" /><span>{r.texto}{r.href && <b> Continuar</b>}</span></>;
  return <>
    <div className={`recado ${vem ? 'vem' : ''}`} role="status" inert={!vem}>{r?.href ? <Elo href={r.href} onClick={() => setVem(false)}>{dentro}</Elo> : dentro}</div>
    <aside className={`cupom ${card ? 'vem' : ''}`} inert={!card} aria-label="Desconto do primeiro boneco">
      <button type="button" className="cupom-x" aria-label="Fechar" onClick={() => { cupom.fecha(); setCard(false); }}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      <div><img src="/img/m-dandara.webp" alt="" width="190" height="323" loading="lazy" /><p className="t">{CUPOM}% no seu primeiro boneco</p></div>
      <button type="button" className="botao" onClick={() => { cupom.pega(); setCard(false); recado('Pronto. O desconto já entrou no preço.'); }}>Quero meus {CUPOM}%</button>
      <small>Um por CPF, só no site. Vale por 30 dias, no boneco e não no frete.</small>
    </aside>
  </>;
}
