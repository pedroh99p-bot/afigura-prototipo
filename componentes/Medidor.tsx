'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { escolha, escolhe, marca } from '@/lib/medir';

/** Conta as páginas e os toques no WhatsApp, e pergunta uma vez sobre cookies. */
export function Medidor() {
  const c = usePathname(), painel = c.startsWith('/painel'), [pergunta, setPergunta] = useState(false);
  useEffect(() => { if (!painel) marca('pagina', c); }, [c]);
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_MEDE !== '1') return;
    setPergunta(!escolha());
    const toque = (e: MouseEvent) => { if (!location.pathname.startsWith('/painel') && (e.target as Element).closest?.('a[href*="wa.me"], a[href*="whatsapp.com"]')) marca('whats'); }, reabre = () => setPergunta(true);
    document.addEventListener('click', toque, true); addEventListener('cookies', reabre);
    return () => { document.removeEventListener('click', toque, true); removeEventListener('cookies', reabre); };
  }, []);
  if (!pergunta || painel || c === '/criar' || c === '/pagar') return null;   // ali o rodapé é do botão de comprar
  const responde = (v: 'sim' | 'nao') => () => { escolhe(v); setPergunta(false); marca('aceite'); };
  return <aside className="cookies" aria-label="Cookies"><p>Usamos cookies para entender as visitas e melhorar os anúncios. <a href="/privacidade#cookies">Saiba mais</a></p><div><button className="botao claro-b" onClick={responde('nao')}>Recusar</button><button className="botao claro-b" onClick={responde('sim')}>Aceitar</button></div></aside>;
}
export const MudaCookies = () => process.env.NEXT_PUBLIC_MEDE === '1' ? <button className="liga" onClick={() => dispatchEvent(new Event('cookies'))}>Mudar minha escolha</button> : null;
