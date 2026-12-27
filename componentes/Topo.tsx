'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Elo } from './Passagem';
import { Icone } from './Icone';
import { Montar } from './Montar';

const TODAS: [string, string, string][] = [['/boneco-toy-art-personalizado', 'Toy Art', 'toyart'], ['/boneco-caricatura-personalizado', 'Caricatura', 'caricatura'], ['/boneco-realista-personalizado', 'Realista', 'realista'], ['/boneco-pet-personalizado', 'Pet', 'pet'], ['/boneco-casal-personalizado', 'Casal', 'casal'], ['/boneco-familia-personalizado', 'Família', 'familia'], ['/empresas', 'Empresas', 'empresa'], ['/precos', 'Preços', 'preco'], ['/como-funciona', 'Como é feito', 'impressora'], ['/perguntas', 'Perguntas', 'duvida']];
const MENU = TODAS.filter(([, n]) => ['Toy Art', 'Caricatura', 'Realista', 'Pet', 'Empresas', 'Preços'].includes(n));

export function Topo() {
  const c = usePathname(), claro = c === '/criar' || c === '/pagar', [aberto, abre] = useState(false), [cheio, setCheio] = useState(false), [some, setSome] = useState(false);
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
        <nav aria-label="Principal">{MENU.map(([h, n]) => <Elo key={h} href={h} aria-current={c === h ? 'page' : undefined}>{n}</Elo>)}{!claro && <Elo href="/criar" className="botao">Montar o meu</Elo>}</nav>
        <button className="menu-b" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => abre(!aberto)}><i /><i /><i /></button>
      </div>
    </header>
    <div id="menu" className={`menu escuro ${aberto ? 'aberto' : ''}`} inert={!aberto}>
      <ul>{TODAS.map(([h, n, i], k) => <li key={h} style={{ '--i': k } as React.CSSProperties}><Elo href={h} aria-current={c === h ? 'page' : undefined}><Icone n={i} /><span className="t">{n}</span></Elo></li>)}</ul>
      <Montar />
    </div>
  </>;
}
