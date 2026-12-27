'use client';
import { useRef } from 'react';
import { useVidro } from '@/lib/vidro';
import { BotaoAjuda } from './Ajudante';
import { Elo } from './Passagem';
import { Chevron, Logo } from './Topo';
import { Vidro } from './Vidro';

/** Cabeçalho do montador e do pagamento: Voltar sempre no mesmo canto, dizendo aonde leva, e Sair no outro. */
export function Cabeca({ para, volta }: { para: string; volta: string | (() => void) }) {
  const v = useRef<HTMLSpanElement>(null), s = useRef<HTMLSpanElement>(null); useVidro(v); useVidro(s);
  const dentro = <><Chevron /><span>{para}</span></>, nome = `Voltar para ${para}`;
  return <header className="cabeca">
    <span className="vidro no-claro" ref={v}><Vidro />{typeof volta === 'string' ? <Elo href={volta} aria-label={nome}>{dentro}</Elo> : <button type="button" aria-label={nome} onClick={volta}>{dentro}</button>}</span>
    <Logo />
    <span className="cabeca-d"><BotaoAjuda curto /><span className="vidro no-claro" ref={s}><Vidro /><Elo href="/">Sair</Elo></span></span>
  </header>;
}
