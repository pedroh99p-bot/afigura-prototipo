import { MEDIDAS } from '@/lib/modelos';
import type { CSSProperties } from 'react';
import { Pausa } from './Pausa';

/** Fileira de bonequinhos que anda sem parar. Duas cópias iguais fecham a volta. */
export function Fileira({ turma, volta = false, s = 46 }: { turma: string[]; volta?: boolean; s?: number }) {
  const copia = (k: number) => <div key={k}>{turma.map((n) => { const [w, h] = MEDIDAS['t-' + n]; return <img key={n} src={`/img/m-${n}.webp`} alt="" width={w} height={h} loading="lazy" decoding="async" style={{ '--h': h / 820 } as CSSProperties} />; })}</div>;
  return <div className={`fileira anda ${volta ? 'volta' : ''}`} style={{ '--s': `${s}s` } as CSSProperties} aria-hidden="true">{[0, 1].map(copia)}</div>;
}

/** Faixa de texto que corre. Quem usa leitor de tela ouve a lista uma vez só. */
export function Faixa({ itens, cor, volta = false, s = 30 }: { itens: string[]; cor: string; volta?: boolean; s?: number }) {
  return <div className={`faixa ${cor}`}><p className="sr">{itens.join(', ')}.</p>
    <div className={`faixa-anda anda ${volta ? 'volta' : ''}`} style={{ '--s': `${s}s` } as CSSProperties} aria-hidden="true">{[0, 1].map((k) => <div key={k}>{[...itens, ...itens].map((t, i) => <span key={i} className="t">{t}<i /></span>)}</div>)}</div>
    <Pausa /></div>;
}
