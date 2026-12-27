'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { boneco, recado } from '@/lib/guardado';
import { Elo } from './Passagem';

type Recado = { texto: string; href?: string };
/** O recado curto no pé da tela. */
export function Avisos() {
  const c = usePathname(), era = useRef(c), [r, setR] = useState<Recado | null>(null), [vem, setVem] = useState(false);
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
  const dentro = r && <><img src="/img/r-bia-toyart-480.webp" alt="" width="323" height="480" /><span>{r.texto}{r.href && <b> Continuar</b>}</span></>;
  return <div className={`recado ${vem ? 'vem' : ''}`} role="status" inert={!vem}>{r?.href ? <Elo href={r.href} onClick={() => setVem(false)}>{dentro}</Elo> : dentro}</div>;
}
