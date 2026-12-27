import type { CSSProperties, ReactNode } from 'react';
import { Icone } from './Icone';
import { Pausa } from './Pausa';

/** Faixa de texto que corre. Quem usa leitor de tela ouve a lista uma vez só. */
export function Faixa({ itens, cor, volta = false, s = 30, children }: { itens: [string, string][]; cor: string; volta?: boolean; s?: number; children?: ReactNode }) {
  return <div className={`faixa ${cor}`}><p className="sr">{itens.map(([t]) => t).join(', ')}.</p>
    <div className="faixa-corre"><div className={`faixa-anda anda ${volta ? 'ao-contrario' : ''}`} style={{ '--s': `${s}s` } as CSSProperties} aria-hidden="true">{[0, 1].map((k) => <div key={k}>{[...itens, ...itens].map(([t, n], i) => <span key={i} className="t"><Icone n={n} />{t}</span>)}</div>)}</div></div>
    <Pausa />{children}</div>;
}
