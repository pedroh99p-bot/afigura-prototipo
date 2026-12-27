'use client';
import { useEffect, useRef } from 'react';

/** O que falta para seguir, colado no botão: a pessoa vê de qualquer ponto da página. Pisca de novo a cada tentativa e, com o teclado aberto, sobe para cima dele. */
export function Falta({ textos, vez, leva }: { textos: (string | undefined)[]; vez: number; leva: () => void }) {
  const el = useRef<HTMLButtonElement>(null), t = textos.filter((x): x is string => !!x), tem = t.length > 0;
  useEffect(() => {
    const v = window.visualViewport; if (!tem || !v) return;
    const sobe = () => { const b = el.current; if (!b) return; b.style.translate = 'none'; const passou = b.getBoundingClientRect().bottom + 8 - (v.offsetTop + v.height); b.style.translate = passou > 1 ? `0 ${-passou}px` : 'none'; };
    sobe(); v.addEventListener('resize', sobe); v.addEventListener('scroll', sobe); return () => { v.removeEventListener('resize', sobe); v.removeEventListener('scroll', sobe); };
  }, [tem, vez]);
  return <div className="falta-l" role="alert">{tem && <button type="button" className="falta" ref={el} key={`${vez}-${t[0]}`} onClick={leva}><i aria-hidden="true">!</i><span>{t[0]}</span>{t.length > 1 && <b>+{t.length - 1}<span className="sr"> {t.length === 2 ? 'campo' : 'campos'}</span></b>}</button>}</div>;
}
