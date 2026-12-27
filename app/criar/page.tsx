import { Configurador } from '@/componentes/Configurador';
import { LOJA, MOSTRA_PRECO, PAGA, PRODUTOS, WHATS, WHATS_CURTO } from '@/lib/dados';
import { meta } from '@/lib/meta';
export const metadata = meta('/criar');
export default () => <><noscript><p style={{ padding: '6rem 1.25rem 1rem' }}><a className="botao zap-b" href={WHATS_CURTO}>Pedir orçamento no WhatsApp</a></p></noscript><Configurador numero={WHATS} produtos={MOSTRA_PRECO ? PRODUTOS : null} loja={PAGA ? LOJA : null} /></>;
