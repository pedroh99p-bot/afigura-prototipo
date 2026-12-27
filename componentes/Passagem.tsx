'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { createContext, useCallback, useContext, useEffect, useRef, type ComponentProps, type MouseEvent, type ReactNode } from 'react';
import { leva } from '@/lib/medir';

const Ctx = createContext<(href: string, y: number) => void>(() => {});
/** O pagamento é sempre uma página nova, inteira: assim nada do Google ou do Meta que rodava no site continua rodando onde se digita o cartão. */
const inteira = (href: string, aqui: string) => aqui !== href.split(/[?#]/)[0] && [aqui, href.split(/[?#]/)[0]].includes('/pagar');
const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Troca de página: seis pinceladas cobrem a tela a partir de onde o dedo tocou e saem pelo outro lado. */
export function Passagem({ children }: { children: ReactNode }) {
  const router = useRouter(), caminho = usePathname(), tela = useRef<HTMLDivElement>(null), chegou = useRef<(() => void) | null>(null), ocupado = useRef(false);

  useEffect(() => { chegou.current?.(); chegou.current = null; }, [caminho]);

  const ir = useCallback(async (href: string, y: number) => {
    if (ocupado.current) return;
    const nova = inteira(href, location.pathname);
    if (calmo() || !tela.current) { if (nova) location.assign(leva(href)); else router.push(href); return; }
    ocupado.current = true;
    const el = tela.current, faixas = [...el.querySelectorAll('i')], logo = el.querySelector('b')!;
    const toque = (y / innerHeight) * 6 - 0.5, atraso = (i: number) => Math.abs(i - toque) * 42;
    const roda = (de: string, para: string, curva: string, ms: number) => Promise.all(faixas.map((f, i) =>
      f.animate([{ transform: `translate3d(${de},0,0)` }, { transform: `translate3d(${para},0,0)` }], { duration: ms, delay: atraso(i), easing: curva, fill: 'both' }).finished));
    el.style.visibility = 'visible';
    if (!nova) router.prefetch(href);
    logo.animate([{ opacity: 0, transform: 'translateY(16px) scale(.8)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: 180, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'both' });
    await roda('-170vw', '0vw', 'cubic-bezier(.5,0,.1,1)', 380);
    if (nova) { location.assign(leva(href)); return; }   // a cortina fica fechada até a outra página abrir
    const pronto = new Promise<void>((r) => { chegou.current = r; setTimeout(r, 5000); });
    router.push(href);
    await pronto;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    logo.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateX(60px)' }], { duration: 200, fill: 'both' });
    await roda('0vw', '175vw', 'cubic-bezier(.6,0,.2,1)', 440);
    el.style.visibility = 'hidden'; el.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    ocupado.current = false;
  }, [router]);

  // voltou pelo botão do celular e a página estava guardada: abre a cortina
  useEffect(() => { const f = (e: PageTransitionEvent) => { if (!e.persisted || !tela.current) return; tela.current.style.visibility = 'hidden'; tela.current.getAnimations({ subtree: true }).forEach((a) => a.cancel()); ocupado.current = false; }; addEventListener('pageshow', f); return () => removeEventListener('pageshow', f); }, []);

  // o que aparece ao rolar, em qualquer página
  useEffect(() => {
    const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('veio'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -9% 0px' });
    document.querySelectorAll('[data-surge]:not(.veio), [data-entra]:not(.veio)').forEach((e) => io.observe(e));
    // letreiro fora da tela fica parado: não gasta bateria nem trava a rolagem
    const anda = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('na-tela', e.isIntersecting)), { rootMargin: '80px' });
    document.querySelectorAll('.anda').forEach((e) => anda.observe(e));
    return () => { io.disconnect(); anda.disconnect(); };
  }, [caminho]);

  return <Ctx.Provider value={ir}>{children}
    <div className="cortina" ref={tela} aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}<b><img src="/marca/simbolo-sobre-escuro.svg" alt="" width="74" height="97" /></b></div>
  </Ctx.Provider>;
}

export function Elo({ href, onClick, ...r }: Omit<ComponentProps<typeof Link>, 'href'> & { href: string }) {
  const ir = useContext(Ctx), caminho = usePathname();
  return <Link href={href} {...r} onClick={(e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    const [ate, alvo] = href.split('#');
    if (ate.split('?')[0] === caminho) { const el = alvo && document.getElementById(alvo); if (el) el.scrollIntoView({ behavior: calmo() ? 'auto' : 'smooth' }); else scrollTo({ top: 0, behavior: calmo() ? 'auto' : 'smooth' }); return; }
    const b = e.currentTarget.getBoundingClientRect();
    ir(href, e.clientY || b.top + b.height / 2);
  }} />;
}
