'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { MODELOS } from '@/lib/modelos';
import { comCodigo, escolha, escolhe, evento, limpaEndereco, marca } from '@/lib/medir';

const LIVRES = ['/criar', '/pagar'];
/** Conta as páginas e os toques no WhatsApp, e pergunta uma vez sobre cookies. */
export function Medidor() {
  const c = usePathname(), painel = c.startsWith('/painel'), [pergunta, setPergunta] = useState(false);
  useEffect(() => {
    limpaEndereco(); if (painel) return;
    marca('pagina', c);
    const m = MODELOS.find((x) => x.href === c); if (m) evento('ver', { id: m.id, nome: m.nome }); else if (c === '/criar') evento('montar');
  }, [c]);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_MEDE !== '1') return;
    setPergunta(!escolha());
    const toque = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.<HTMLAnchorElement>('a[href*="wa.me"], a[href*="whatsapp.com"]');
      if (!a || location.pathname.startsWith('/painel')) return;
      a.href = comCodigo(a.href); marca('whats'); evento('whats');
    }, reabre = () => setPergunta(true);
    document.addEventListener('click', toque, true); addEventListener('cookies', reabre);
    return () => { document.removeEventListener('click', toque, true); removeEventListener('cookies', reabre); };
  }, []);
  if (!pergunta || painel || LIVRES.includes(c)) return null;   // ali o rodapé é do botão de comprar
  const responde = (v: 'sim' | 'nao') => () => { escolhe(v); setPergunta(false); marca('aceite'); dispatchEvent(new Event('cookies-ok')); };
  return <aside className="cookies" aria-label="Cookies"><p>Usamos cookies nossos, do Google e do Meta para entender as visitas e melhorar os anúncios. <a href="/privacidade#cookies">Saiba mais</a></p><div><button className="botao claro-b" onClick={responde('nao')}>Recusar</button><button className="botao claro-b" onClick={responde('sim')}>Aceitar</button></div></aside>;
}
export const MudaCookies = () => process.env.NEXT_PUBLIC_MEDE === '1' ? <button className="liga" onClick={() => dispatchEvent(new Event('cookies'))}>Mudar minha escolha</button> : null;
