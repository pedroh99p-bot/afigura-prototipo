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

/** Os 10% do primeiro pedido. Só entra quando a pessoa resgata, com nome e WhatsApp; vale 30 dias neste aparelho. Quem confere de verdade é o servidor, pelo CPF. */
export const cupom = {
  tem: () => (le<{ ate: number }>(fica, 'afigura-10')?.ate ?? 0) > Date.now(),
  pega: () => { poe(fica, 'afigura-10', { ate: Date.now() + 30 * DIA }); avisaCupom(); },
  /** Já foi usado: não oferece mais. */
  larga: () => { poe(fica, 'afigura-10', null); poe(fica, 'afigura-10-visto', 'usado'); avisaCupom(); },
  fecha: () => { poe(fica, 'afigura-10-visto', Date.now()); avisaCupom(); },
  pode: () => process.env.NEXT_PUBLIC_MEDE === '1' && !cupom.tem() && le(fica, 'afigura-10-visto') !== 'usado',
  /** Aparecer sozinho: uma vez por semana, no máximo. */
  mostra: () => cupom.pode() && Date.now() - (Number(le(fica, 'afigura-10-visto')) || 0) > 7 * DIA,
};
const avisaCupom = () => { document.documentElement.classList.toggle('tem10', cupom.tem()); dispatchEvent(new Event('cupom')); };
const usa = (olha: () => boolean) => function useOlha() { const [v, setV] = useState(false); useEffect(() => { const f = () => setV(olha()); f(); addEventListener('cupom', f); return () => removeEventListener('cupom', f); }, []); return v; };
export const useCupom = usa(() => cupom.tem()), usePodeCupom = usa(() => cupom.pode());
/** Fechou sem resgatar: a oferta fica no menu. */
export const useOfertaCupom = usa(() => cupom.pode() && !cupom.mostra());
/** Recado curto no pé da tela. Com `href`, o recado é um link. */
export const recado = (texto: string, href?: string) => dispatchEvent(new CustomEvent('recado', { detail: { texto, href } }));
