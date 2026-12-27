import type { Metadata } from 'next';
import { Pagar } from '@/componentes/Pagar';
import { LOJA, PAGA, PRODUTOS, TESTE, WHATS, WHATS_CURTO } from '@/lib/dados';
export const metadata: Metadata = { title: 'Pagamento | a.figura', robots: { index: false, follow: false } };
export default () => PAGA ? <Pagar numero={WHATS} produtos={PRODUTOS} loja={LOJA} teste={TESTE} />
  : <section className="sec pagar-fim"><div className="larg"><h1>Feche o pedido no WhatsApp</h1><p className="guia">O pagamento pelo site ainda não está disponível.</p><p><a className="botao" href={WHATS_CURTO} target="_blank" rel="noopener">Falar no WhatsApp</a></p></div></section>;
