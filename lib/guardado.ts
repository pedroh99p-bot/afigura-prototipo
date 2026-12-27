// O pouco que fica no aparelho do cliente: o boneco montado, o cupom e, só enquanto a aba está aberta, nome e WhatsApp.
import { useEffect, useState } from 'react';
const DIA = 86_400_000;
const le = <T,>(onde: () => Storage, k: string): T | null => { try { return JSON.parse(onde().getItem(k) ?? 'null') as T | null; } catch { return null; } };
const poe = (onde: () => Storage, k: string, v: unknown) => { try { if (v === null) onde().removeItem(k); else onde().setItem(k, JSON.stringify(v)); } catch { /* navegação privada */ } };
const fica = () => localStorage, aba = () => sessionStorage;

/** O boneco que a pessoa estava montando. Vale 7 dias. */
export const boneco = {
  le: () => { const g = le<{ url: string; hora: number }>(fica, 'afigura-boneco'); return g && typeof g.url === 'string' && g.url.startsWith('/criar?') && Date.now() - g.hora < 7 * DIA ? g.url : null; },
  guarda: (url: string) => poe(fica, 'afigura-boneco', { url, hora: Date.now() }),
  esquece: () => poe(fica, 'afigura-boneco', null),
};
export type Contato = { nome: string; fone: string };
export const contatoAqui = { le: () => { const c = le<Contato>(aba, 'afigura-contato'); return c && typeof c.nome === 'string' && typeof c.fone === 'string' ? c : null; }, guarda: (c: Contato) => poe(aba, 'afigura-contato', c) };

/** Os 10% do primeiro boneco: a pessoa pega e vale por 30 dias neste aparelho. Quem confere de verdade é o servidor, pelo CPF. */
export const cupom = {
  tem: () => (le<{ ate: number }>(fica, 'afigura-cupom')?.ate ?? 0) > Date.now(),
  pega: () => { poe(fica, 'afigura-cupom', { ate: Date.now() + 30 * DIA }); avisaCupom(); },
  larga: () => { poe(fica, 'afigura-cupom', null); poe(fica, 'afigura-cupom-visto', Date.now()); avisaCupom(); },
  fecha: () => poe(fica, 'afigura-cupom-visto', Date.now()),
  mostra: () => process.env.NEXT_PUBLIC_MEDE === '1' && !cupom.tem() && Date.now() - (le<number>(fica, 'afigura-cupom-visto') ?? 0) > 30 * DIA,
};
const avisaCupom = () => { document.documentElement.classList.toggle('tem10', cupom.tem()); dispatchEvent(new Event('cupom')); };
export function useCupom() {
  const [tem, setTem] = useState(false);
  useEffect(() => { const f = () => setTem(cupom.tem()); f(); addEventListener('cupom', f); return () => removeEventListener('cupom', f); }, []);
  return tem;
}
/** Recado curto no pé da tela. Com `href`, o recado é um link. */
export const recado = (texto: string, href?: string) => dispatchEvent(new CustomEvent('recado', { detail: { texto, href } }));
