import type { CSSProperties } from 'react';
import { Icone } from './Icone';
import { Pausa } from './Pausa';

/** Faixa de texto que corre. Quem usa leitor de tela ouve a lista uma vez só. */
export function Faixa({ itens, cor, volta = false, s = 30 }: { itens: [string, string][]; cor: string; volta?: boolean; s?: number }) {
  return <div className={`faixa ${cor}`}><p className="sr">{itens.map(([t]) => t).join(', ')}.</p>
    <div className={`faixa-anda anda ${volta ? 'volta' : ''}`} style={{ '--s': `${s}s` } as CSSProperties} aria-hidden="true">{[0, 1].map((k) => <div key={k}>{[...itens, ...itens].map(([t, n], i) => <span key={i} className="t"><Icone n={n} />{t}</span>)}</div>)}</div>
    <Pausa /></div>;
}
