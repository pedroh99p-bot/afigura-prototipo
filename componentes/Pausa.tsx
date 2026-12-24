'use client';
import { useEffect, useState } from 'react';
/** Para e solta tudo que anda sozinho na página. */
export function Pausa() {
  const [p, setP] = useState(false);
  useEffect(() => { const f = () => setP(document.documentElement.classList.contains('parado')); addEventListener('pausa', f); f(); return () => removeEventListener('pausa', f); }, []);
  return <button className="pausa" aria-pressed={p} aria-label="Pausar o movimento" onClick={() => { document.documentElement.classList.toggle('parado'); dispatchEvent(new Event('pausa')); }}>
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" data-fora={p || undefined}><rect x="6" y="5" width="4.2" height="14" rx="1.4" /><rect x="13.8" y="5" width="4.2" height="14" rx="1.4" /></svg>
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" data-fora={!p || undefined}><path d="M8 5.200v13.600a1 1 0 0 0 1.500.86l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200Z" /></svg></button>;
}
