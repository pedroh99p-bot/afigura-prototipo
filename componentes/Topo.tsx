'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Elo } from './Passagem';
import { Whats } from './Icones';
import { linkWhats, pedido } from '@/lib/loja.mjs';
import { PEDIDOS } from '@/lib/modelos';

const TODAS: [string, string][] = [['/boneco-toy-art-personalizado', 'Toy Art'], ['/boneco-caricatura-personalizado', 'Caricatura'], ['/boneco-realista-personalizado', 'Realista'], ['/boneco-pet-personalizado', 'Pet'], ['/boneco-casal-personalizado', 'Casal'], ['/boneco-familia-personalizado', 'Família'], ['/precos', 'Preços'], ['/como-funciona', 'Como é feito'], ['/perguntas', 'Perguntas']];
const MENU = TODAS.filter(([, n]) => !['Casal', 'Família', 'Perguntas'].includes(n));

export function Topo({ numero }: { numero: string }) {
  const c = usePathname(), whats = linkWhats(numero, pedido(PEDIDOS[c] ?? [], 'menu')), claro = c === '/criar', [aberto, abre] = useState(false), [cheio, setCheio] = useState(false), [some, setSome] = useState(false);
  useEffect(() => { abre(false); }, [c]);
  useEffect(() => {
    let antes = scrollY;
    const f = () => { const y = scrollY; const v = document.querySelector<HTMLElement>('.virada'); setCheio(y > (v ? v.offsetHeight - innerHeight * 1.1 : 40)); if (Math.abs(y - antes) > 8) { setSome(y > antes && y > 300); antes = y; } };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [c]);
  useEffect(() => {
    document.documentElement.style.overflow = aberto ? 'hidden' : '';
    const k = (e: KeyboardEvent) => { if (e.key === 'Escape') abre(false); };
    addEventListener('keydown', k); return () => { removeEventListener('keydown', k); document.documentElement.style.overflow = ''; };
  }, [aberto]);
  const escuro = !claro || aberto;
  return <>
    <header className={`topo ${escuro ? 'escuro-t' : 'claro'} ${cheio && !aberto ? 'cheio' : ''} ${some && !aberto ? 'some' : ''}`}>
      <div className="larg">
        <Elo href="/" className="logo" aria-label="a.figura, início"><img src="/marca/logo-sobre-escuro.svg" alt="" width="156" height="36" style={{ opacity: escuro ? 1 : 0 }} /><img src="/marca/logo-sobre-claro.svg" alt="" width="156" height="36" style={{ opacity: escuro ? 0 : 1 }} /></Elo>
        <nav aria-label="Principal">{MENU.map(([h, n]) => <Elo key={h} href={h} aria-current={c === h ? 'page' : undefined}>{n}</Elo>)}{!claro && <a href={whats} target="_blank" rel="noopener" className="botao">Pedir orçamento</a>}</nav>
        <button className="menu-b" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => abre(!aberto)}><i /><i /><i /></button>
      </div>
    </header>
    <div id="menu" className={`menu escuro ${aberto ? 'aberto' : ''}`} inert={!aberto}>
      <ul>{TODAS.map(([h, n], i) => <li key={h} style={{ '--i': i } as React.CSSProperties}><Elo href={h} className="t">{n}</Elo></li>)}</ul>
      <a href={whats} target="_blank" rel="noopener" className="botao"><Whats />Pedir orçamento no WhatsApp</a>
    </div>
  </>;
}

/** Botão sempre à vista no celular. Na página inicial ele entra depois da abertura, que já tem o botão. */
export function Barra({ numero }: { numero: string }) {
  const c = usePathname(), whats = linkWhats(numero, pedido(PEDIDOS[c] ?? [], 'botão fixo')), [sobe, setSobe] = useState(false);
  useEffect(() => {
    const f = () => { const v = document.querySelector<HTMLElement>('.virada'); setSobe(scrollY > (v ? v.offsetHeight - innerHeight * 1.15 : innerHeight * 0.45)); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [c]);
  if (c === '/criar') return null;
  return <div className={`barra ${sobe ? 'sobe' : ''}`} inert={!sobe}><a href={whats} target="_blank" rel="noopener" className="botao"><Whats />Pedir orçamento no WhatsApp</a><p>Manda a foto e a gente fecha o valor.</p></div>;
}
