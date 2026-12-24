'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { Elo } from './Passagem';

export const MENU: [string, string][] = [['/boneco-cabecao-personalizado', 'Cabeção'], ['/boneco-realista-personalizado', 'Realista'], ['/como-funciona', 'Como funciona'], ['/perguntas', 'Perguntas']];
const TODAS: [string, string][] = [['/boneco-cabecao-personalizado', 'Cabeção'], ['/boneco-realista-personalizado', 'Realista'], ['/boneco-casal-personalizado', 'Casal'], ['/boneco-familia-personalizado', 'Família'], ['/boneco-pet-personalizado', 'Pet'], ['/como-funciona', 'Como funciona'], ['/perguntas', 'Perguntas']];

export function Topo() {
  const c = usePathname(), claro = c === '/criar', [aberto, abre] = useState(false), [cheio, setCheio] = useState(false), [some, setSome] = useState(false);
  useEffect(() => { abre(false); }, [c]);
  useEffect(() => {
    let antes = scrollY;
    const f = () => { const y = scrollY; setCheio(y > (c === '/' ? innerHeight * 3.6 : 40)); if (Math.abs(y - antes) > 8) { setSome(y > antes && y > 300); antes = y; } };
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
        <nav aria-label="Principal">{MENU.map(([h, n]) => <Elo key={h} href={h} aria-current={c === h ? 'page' : undefined}>{n}</Elo>)}{!claro && <Elo href="/criar" className="botao">Prévia grátis</Elo>}</nav>
        <button className="menu-b" aria-expanded={aberto} aria-controls="menu" aria-label={aberto ? 'Fechar menu' : 'Abrir menu'} onClick={() => abre(!aberto)}><i /><i /><i /></button>
      </div>
    </header>
    <div id="menu" className={`menu escuro ${aberto ? 'aberto' : ''}`} inert={!aberto}>
      <ul>{TODAS.map(([h, n], i) => <li key={h} style={{ '--i': i } as React.CSSProperties}><Elo href={h} className="t">{n}</Elo></li>)}</ul>
      <Elo href="/criar" className="botao">Quero minha prévia grátis</Elo>
    </div>
  </>;
}

/** Botão sempre à vista no celular. Na página inicial ele entra depois da abertura, que já tem o botão. */
export function Barra() {
  const c = usePathname(), [sobe, setSobe] = useState(false);
  useEffect(() => {
    const f = () => { const fim = document.documentElement.scrollHeight - innerHeight - scrollY < 40; setSobe(scrollY > innerHeight * 0.45 && !fim || (c !== '/' && scrollY > innerHeight * 0.45)); };
    f(); addEventListener('scroll', f, { passive: true }); return () => removeEventListener('scroll', f);
  }, [c]);
  useEffect(() => { document.querySelector('.virada')?.classList.toggle('barrada', sobe); }, [sobe, c]);
  if (c === '/criar') return null;
  return <div className={`barra ${sobe ? 'sobe' : ''}`} inert={!sobe}><Elo href="/criar" className="botao">Quero minha prévia grátis</Elo><p>Você só decide depois de ver.</p></div>;
}
