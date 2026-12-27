'use client';
import { useState } from 'react';
import { lerBicho } from '@/lib/loja.mjs';
import { Certo } from './Icones';

const TIPOS = [['cachorro', 'Cachorro', 'm-caramelo'], ['gato', 'Gato', 'm-laranja'], ['outro', 'Outro', 'b-outro']] as const;
/** Cachorro, gato ou outro. Com mais de um pet dá para marcar mais de um tipo. */
export function Bichos({ bicho, pets, muda }: { bicho: string; pets: number; muda: (b: string) => void }) {
  const lista = bicho.split(',').filter(Boolean), [outro, setOutro] = useState<string | null>(() => { const x = lista.find((b) => b !== 'cachorro' && b !== 'gato'); return x ? (x === 'outro' ? '' : x) : null; });
  const marcados = [...lista.filter((b) => b === 'cachorro' || b === 'gato'), ...(outro !== null ? ['outro'] : [])];
  const diz = (m: string[], texto: string) => muda(lerBicho(m.map((x) => (x === 'outro' ? lerBicho(texto, 1).split(',')[0] || 'outro' : x)).join(','), pets));
  const toca = (t: string) => {
    let m = marcados.includes(t) ? marcados.filter((x) => x !== t) : pets === 1 ? [t] : [...marcados, t].slice(-pets); if (!m.length) m = [t];
    const texto = m.includes('outro') ? outro ?? '' : null; setOutro(texto); diz(m, texto ?? ''); if (t === 'outro' && texto !== null) requestAnimationFrame(() => document.getElementById('bicho-qual')?.focus({ preventScroll: true }));
  };
  return <div className="bichos"><div className="bichos-l" role="group" aria-label={pets > 1 ? 'Quais bichos' : 'Qual bicho'}>{TIPOS.map(([id, n, f]) => <button key={id} type="button" aria-pressed={marcados.includes(id)} onClick={() => toca(id)}><img src={`/img/${f}.webp`} alt="" width="44" height="52" />{n}<i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>
    {outro !== null && <label className="campo"><span className="sr">Qual bicho é?</span><input id="bicho-qual" value={outro} maxLength={20} placeholder="Qual? Ex.: coelho" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(x) => { const v = x.target.value.replace(/,/g, ''); setOutro(v); diz(marcados, v); }} /></label>}</div>;
}
