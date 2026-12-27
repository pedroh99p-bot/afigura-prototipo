'use client';
import { useEffect, useState } from 'react';
import { cupom, useCupom } from '@/lib/guardado';
import { CUPOM } from '@/lib/pagar.mjs';
import { Icone } from './Icone';

const SEM = ['/empresas', '/privacidade', '/trocas'];
const VIU = 'afigura-fita', viu = () => { try { return !!sessionStorage.getItem(VIU); } catch { return true; } };
/** O desconto do primeiro boneco entra sozinho. Na página inicial ele desce do menu junto com os preços; nas outras, logo que a página abre. */
export function useFita(c: string, fora: boolean) {
  const tem = useCupom(), [desce, setDesce] = useState(false);
  useEffect(() => {
    setDesce(false); if (fora) { if (cupom.mostra()) cupom.pega(); return; }   // no montador e no pagamento o desconto só entra na conta
    if (SEM.includes(c) || !(cupom.mostra() || (cupom.tem() && !viu()))) return;
    let t: ReturnType<typeof setTimeout>;
    const abre = () => { removeEventListener('scroll', olha); if (cupom.mostra()) cupom.pega(); if (!cupom.tem()) return; try { sessionStorage.setItem(VIU, '1'); } catch { /* aparece de novo na próxima */ } setDesce(true); t = setTimeout(() => setDesce(false), 6500); };
    const m = c === '/' ? document.querySelector('.grade') : null, olha = () => { if (m!.getBoundingClientRect().top < innerHeight * .62) abre(); };
    if (m) { addEventListener('scroll', olha, { passive: true }); olha(); } else t = setTimeout(abre, 1800);
    return () => { clearTimeout(t); removeEventListener('scroll', olha); };
  }, [c]);
  return { tem, desce, troca: () => setDesce(!desce) };
}
export const Fita = ({ desce }: { desce: boolean }) => <><p className="sr" role="status">{desce ? `Cupom de ${CUPOM}% ativo. Já entrou no preço.` : ''}</p>
  <div className={`cupom-f ${desce ? 'vem' : ''}`} aria-hidden="true"><div><Icone n="preco" /><p><b className="t">Cupom de {CUPOM}% ativo</b><small>Já entrou no preço. Um por CPF.</small></p></div></div></>;
