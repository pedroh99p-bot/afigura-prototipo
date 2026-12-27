'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { duvida, linkWhats } from '@/lib/loja.mjs';
import { PEDIDOS } from '@/lib/modelos';
import { sobreClaro, useVidro } from '@/lib/vidro';
import { abreAjuda } from './Ajudante';
import { Icone } from './Icone';
import { Whats } from './Icones';
import { Elo } from './Passagem';
import { Vidro } from './Vidro';

/** Barra de vidro no pé do celular. Entra depois da abertura e sai da frente do formulário de empresa. */
export function Dock({ numero }: { numero: string }) {
  const c = usePathname(), fora = c === '/criar' || c === '/pagar', barra = useRef<HTMLElement>(null), [vem, setVem] = useState(false), [claro, setClaro] = useState(false);
  useVidro(barra, fora);
  useEffect(() => {
    setVem(false); if (fora) return;
    const casa = !!document.querySelector('.abertura'), form = document.querySelector('.proposta');
    let f: [number, number] | null = null;
    return sobreClaro((ehClaro, y, h) => { setVem(y > h * (casa ? .95 : .3) && !(f && f[0] - y < h * .75 && f[1] - y > h * .3)); setClaro(ehClaro(h - 46)); }, () => { const b = form?.getBoundingClientRect(); f = b ? [b.top + scrollY, b.bottom + scrollY] : null; });
  }, [c]);
  if (fora) return null;
  return <nav className={`dock vidro ${vem ? 'vem' : ''} ${claro ? 'no-claro' : ''}`} ref={barra} inert={!vem} aria-label="Atalhos"><Vidro />
    <Elo href="/"><Icone n="casa" />Início</Elo><Elo href="/#modelos"><Icone n="toyart" />Modelos</Elo>
    <Elo href="/criar" className="dock-meio botao"><Icone n="modelo" />Montar</Elo>
    <button type="button" onClick={abreAjuda}><Icone n="duvida" />Dúvidas</button>
    <a href={linkWhats(numero, duvida(PEDIDOS[c] ?? [], 'botão fixo'))} target="_blank" rel="noopener"><span className="zap-i"><Whats /></span>WhatsApp</a>
  </nav>;
}
