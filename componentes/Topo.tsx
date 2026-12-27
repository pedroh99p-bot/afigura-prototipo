'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { duvida, linkWhats } from '@/lib/loja.mjs';
import { CUPOM } from '@/lib/pagar.mjs';
import { useCupom, useOfertaCupom } from '@/lib/guardado';
import { PEDIDOS } from '@/lib/modelos';
import { sobreClaro, useVidro } from '@/lib/vidro';
import { abreAjuda } from './Ajudante';
import { abreCupom } from './Cupom';
import { Whats } from './Icones';
import { Elo } from './Passagem';
import { Vidro } from './Vidro';

export const PAGINAS: Record<string, string> = { '/': 'Início', '/boneco-toy-art-personalizado': 'Toy Art', '/boneco-caricatura-personalizado': 'Caricatura', '/boneco-realista-personalizado': 'Realista', '/boneco-pet-personalizado': 'Pet', '/boneco-casal-personalizado': 'Casal', '/boneco-familia-personalizado': 'Família', '/topo-de-bolo-personalizado': 'Topo de bolo', '/boneco-formatura-personalizado': 'Formatura', '/presente-personalizado-com-foto': 'Presentes', '/presente-para-namorado': 'Namorados', '/presente-para-mae': 'Para a mãe', '/presente-para-pai': 'Para o pai', '/presente-de-casamento': 'Casamento e bodas', '/homenagem-pet': 'Homenagem ao pet', '/guia-boneco-personalizado': 'Guia de compra', '/empresas': 'Empresas', '/precos': 'Preços', '/como-funciona': 'Como é feito', '/perguntas': 'Perguntas', '/trocas': 'Trocas', '/privacidade': 'Privacidade', '/criar': 'Seu boneco' };
export const Chevron = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7" /></svg>;
export const Logo = () => <Elo href="/" className="logo" aria-label="a.figura, início"><img className="lo-e" src="/marca/logo-sobre-escuro.svg" alt="" width="156" height="36" /><img className="lo-c" src="/marca/logo-sobre-claro.svg" alt="" width="156" height="36" /></Elo>;

/** A barra do navegador acompanha a cor do alto da página. */
const pintaBarra = () => { const m = document.querySelector('meta[name=theme-color]'); if (m) m.setAttribute('content', document.documentElement.dataset.tema === 'escuro' ? '#4D2F1C' : '#F6E3BF'); };
/** Claro ou escuro: segue o aparelho até a pessoa escolher. */
export function Tema() {
  useEffect(() => { pintaBarra(); const m = matchMedia('(prefers-color-scheme: dark)'), f = () => { try { if (localStorage.getItem('afigura-tema')) return; } catch { /* segue o aparelho */ } document.documentElement.dataset.tema = m.matches ? 'escuro' : 'claro'; pintaBarra(); }; m.addEventListener('change', f); return () => m.removeEventListener('change', f); }, []);
  const troca = () => { const r = document.documentElement, novo = r.dataset.tema === 'escuro' ? 'claro' : 'escuro'; r.dataset.tema = novo; pintaBarra(); try { localStorage.setItem('afigura-tema', novo); } catch { /* vale só agora */ } };
  return <button type="button" className="redondo tema" aria-label="Trocar entre tema claro e escuro" onClick={troca}><svg viewBox="0 0 24 24" aria-hidden="true"><path className="lua" d="M20 14.500A8.500 8.500 0 0 1 9.500 4a8.500 8.500 0 1 0 10.500 10.500z" /><path className="sol" d="M12 7.500a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM12 2v2M12 20v2M2 12h2M20 12h2M4.900 4.900l1.500 1.500M17.600 17.600l1.500 1.500M4.900 19.100l1.500-1.500M17.600 6.400l1.500-1.500" /></svg></button>;
}

const pilha: string[] = [];   // por onde a pessoa passou, para o botão de voltar dizer aonde leva
const NAV: [string, string][] = [['/#modelos', 'Modelos'], ['/#tamanho', 'Tamanho'], ['/empresas', 'Empresas']];
export function Topo({ numero }: { numero: string }) {
  const c = usePathname(), proprio = c === '/criar' || c === '/pagar', barra = useRef<HTMLElement>(null), [antes, setAntes] = useState('');
  useEffect(() => { if (pilha.at(-2) === c) pilha.pop(); else if (pilha.at(-1) !== c) pilha.push(c); setAntes(pilha.at(-2) ?? ''); }, [c]);
  const tem = useCupom(), oferta = useOfertaCupom(); useVidro(barra, proprio);
  useEffect(() => { if (proprio) return; let luz = ''; return sobreClaro((claro, y) => { const b = barra.current; if (!b) return; b.classList.toggle('no-claro', claro(40)); const n = (50 + 38 * Math.sin(y / 420)).toFixed(0); if (n !== luz && b.dataset.lente !== undefined) b.style.setProperty('--luz', luz = n); }); }, [c]);   // o brilho passeia só onde há lente: no iPhone, redesenhar o aro a cada quadro pesa na rolagem
  if (proprio) return null;   // montador e pagamento têm o cabeçalho deles, com Voltar e Sair
  const daqui = antes && antes !== '/criar' ? antes : '/';
  return <header className={`topo vidro no-claro ${c === '/' ? '' : 'interna'}`} ref={barra}><Vidro />
    {c !== '/' && <Elo href={daqui} className="volta" aria-label={`Voltar para ${PAGINAS[daqui] ?? 'Início'}`} onClick={(e) => { if (antes === daqui) { e.preventDefault(); history.back(); } }}><Chevron /><span>{PAGINAS[daqui] ?? 'Início'}</span></Elo>}
    <Logo />
    <nav aria-label="Principal">{NAV.map(([h, n]) => <Elo key={h} href={h} aria-current={c === h ? 'page' : undefined}>{n}</Elo>)}<button type="button" onClick={abreAjuda}>Dúvidas</button><a className="redondo zap-r" href={linkWhats(numero, duvida(PEDIDOS[c] ?? [], 'topo'))} target="_blank" rel="noopener" aria-label="WhatsApp"><Whats /></a><Elo href="/criar" className="botao">Montar o meu</Elo></nav>
    <span className="topo-d">{(tem || oferta) && <button type="button" key={String(tem)} className={`chip10 ${tem ? '' : 'oferta'}`} aria-label={tem ? `Seus ${CUPOM}% estão ativos` : `Cupom de ${CUPOM}% disponível: resgatar`} onClick={() => abreCupom()}>{tem ? <span>-{CUPOM}%</span> : <span><small>disponível</small>{CUPOM}% OFF</span>}</button>}<Tema /></span>
  </header>;
}
