'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { contatoAqui, cupom, type Contato } from '@/lib/guardado';
import { visita } from '@/lib/medir';
import { CUPOM } from '@/lib/pagar.mjs';
import { calmo, naMedida, naRolagem } from '@/lib/rolagem';
import { Campos, contatoRuim } from './Campos';
import { Certo } from './Icones';
import { Elo } from './Passagem';

const SEM = ['/empresas', '/privacidade', '/trocas', '/criar', '/pagar'];
/** Abre o cupom de qualquer lugar: do menu, do pagamento. */
export const abreCupom = (c?: Partial<Contato>) => dispatchEvent(new CustomEvent('abre-cupom', { detail: c }));
/** O selo sai do cupom e pousa no menu. */
function voa(de: DOMRect) {
  requestAnimationFrame(() => requestAnimationFrame(() => {
    const chip = document.querySelector('.chip10'); if (!chip || calmo()) return;
    const p = chip.getBoundingClientRect(), s = document.createElement('i'), x = de.left + de.width / 2 - p.left - p.width / 2, y = de.top + de.height * .3 - p.top - p.height / 2;
    s.className = 'voa10'; s.textContent = `-${CUPOM}%`; s.setAttribute('aria-hidden', 'true'); s.style.cssText = `left:${p.left + p.width / 2}px;top:${p.top + p.height / 2}px`; document.body.append(s); chip.classList.add('espera');
    s.animate([{ transform: `translate(-50%,-50%) translate(${x}px,${y}px) scale(3)`, opacity: 1 }, { transform: `translate(-50%,-50%) translate(${x * .45}px,${y * .75}px) scale(2.1) rotate(-8deg)`, offset: .45 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 850, easing: 'cubic-bezier(.5,0,.2,1)' }).finished.finally(() => { s.remove(); chip.classList.remove('espera'); });
  }));
}

/** Os 10% do primeiro pedido. Só resgata quem coloca nome e WhatsApp. Aparece uma vez, quando a pessoa passa da abertura; quem fecha ou não quer fica com o cupom "disponível" no menu. */
export function Cupom() {
  const c = usePathname(), caixa = useRef<HTMLDialogElement>(null), [eu, setEu] = useState<Contato>({ nome: '', fone: '' }), [ruim, setRuim] = useState<Partial<Contato>>({}), [fase, setFase] = useState<'pede' | 'pegou' | 'tem'>('pede');
  const abre = (d?: Partial<Contato>) => { const x = caixa.current; if (!x || x.open) return; const a = contatoAqui.le(); setEu({ nome: d?.nome || a?.nome || '', fone: d?.fone || a?.fone || '' }); setRuim({}); setFase(cupom.tem() ? 'tem' : 'pede'); x.showModal(); x.focus(); };
  useEffect(() => { const f = (e: Event) => abre((e as CustomEvent<Partial<Contato>>).detail ?? undefined); addEventListener('abre-cupom', f); return () => removeEventListener('abre-cupom', f); }, []);
  // sozinho, só depois que a pessoa passou da primeira parte da página e parou de rolar: nunca corta o embalo do dedo
  useEffect(() => {
    if (caixa.current?.open) caixa.current.close(); if (SEM.includes(c) || !cupom.mostra()) return;
    const alvo = c === '/' ? document.getElementById('modelos') : null; let t: ReturnType<typeof setTimeout> | undefined, passa = 0;
    const soltaM = naMedida(() => { passa = alvo ? alvo.getBoundingClientRect().top + scrollY - innerHeight * .5 : innerHeight * .9; });
    const solta = naRolagem((y) => { clearTimeout(t); if (y >= passa) t = setTimeout(() => { if (!cupom.mostra()) solta(); else if (!document.querySelector('dialog[open]')) { solta(); abre(); } }, 650); });
    return () => { clearTimeout(t); solta(); soltaM(); };
  }, [c]);
  // com o teclado aberto, o cupom fica no meio do pedaço de tela que sobrou
  useEffect(() => {
    const v = window.visualViewport; if (!v) return;
    const f = () => { const x = caixa.current; if (!x?.open) return; const teclado = v.height < innerHeight * .8; x.classList.toggle('aperta', teclado); x.style.translate = teclado ? `0 ${Math.round(v.offsetTop + v.height / 2 - innerHeight / 2)}px` : ''; };
    v.addEventListener('resize', f); v.addEventListener('scroll', f); return () => { v.removeEventListener('resize', f); v.removeEventListener('scroll', f); };
  }, []);
  const fecha = () => caixa.current?.close();
  /** Não quis agora: o cupom encolhe na direção do menu, onde fica disponível. */
  const deixa = () => { const x = caixa.current; if (!x?.open || x.classList.contains('sai')) return; if (fase !== 'pede' || calmo()) return fecha(); x.classList.add('sai'); x.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(28vw,-40vh) scale(.12)', opacity: 0 }], { duration: 340, easing: 'cubic-bezier(.5,0,.8,.6)' }).finished.finally(() => { x.classList.remove('sai'); fecha(); }); };
  function resgata(e: FormEvent) {
    e.preventDefault(); const r = contatoRuim(eu); setRuim(r);
    if (Object.keys(r).length) return requestAnimationFrame(() => caixa.current?.querySelector<HTMLElement>('[aria-invalid=true]')?.focus());
    contatoAqui.guarda(eu); fetch('/api/contato', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...eu, onde: 'cupom', visita: visita() }) }).catch(() => {});
    (document.activeElement as HTMLElement | null)?.blur(); setFase('pegou');
    setTimeout(() => { const de = caixa.current?.getBoundingClientRect(); fecha(); cupom.pega(); if (de?.width) voa(de); }, 1500);
  }
  return <dialog className="resgate" tabIndex={-1} ref={caixa} aria-labelledby="resgate-t" onClose={() => { if (fase === 'pede') cupom.fecha(); if (fase === 'pegou') cupom.pega(); }} onCancel={(e) => { e.preventDefault(); deixa(); }} onClick={(e) => { if (e.target === caixa.current) deixa(); }}>
    <div className="resgate-c"><button type="button" className="resgate-x" aria-label="Fechar sem resgatar" onClick={deixa}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button>
      <div className="resgate-a"><p id="resgate-t"><strong className="t">{CUPOM}%</strong><span>no primeiro pedido</span></p><img src="/img/b-t-dandara.webp" alt="" width="230" height="400" loading="lazy" /></div>
      {fase === 'pede' ? <form className="resgate-b" noValidate onSubmit={resgata}>
          <p className="resgate-d">Coloque seu nome e WhatsApp para resgatar.</p>
          <Campos c={eu} ruim={ruim} muda={(x) => { setEu(x); setRuim({}); }} base="cp" />
          <button className="botao impresso">Resgatar {CUPOM}%</button>
          <button type="button" className="resgate-n" onClick={deixa}>Não quero agora</button>
          <p className="nota">A gente pode te chamar no WhatsApp. Um cupom por CPF. <a href="/privacidade" target="_blank">Privacidade</a></p></form>
        : <div className="resgate-b ok" role="status"><span className="selo-ok"><Certo /></span><p className="t">{fase === 'pegou' ? `É seu, ${eu.nome.trim().split(' ')[0]}!` : 'Os 10% são seus.'}</p><p>Já entrou no preço.</p>{fase === 'tem' && <Elo href="/criar" className="botao impresso" onClick={fecha}>Montar o meu</Elo>}</div>}
    </div></dialog>;
}
