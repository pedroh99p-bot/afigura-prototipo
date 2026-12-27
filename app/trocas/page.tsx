import type { Metadata } from 'next';
import { Borda } from '@/componentes/Borda';
import { Whats } from '@/componentes/Icones';
import { cartao } from '@/lib/meta';
import { WHATS_CURTO } from '@/lib/dados';
export const metadata: Metadata = { title: 'Trocas e devolução | a.figura', description: 'Como desistir da compra e o que fazer se a peça chegar com problema.', ...cartao('Trocas e devolução | a.figura', 'Como desistir da compra e o que fazer se a peça chegar com problema.') };
export default () => <><section className="abre so-texto"><div className="larg"><div className="entra"><h1>Trocas e devolução</h1></div></div></section><section className="sec"><Borda t="onda" /><div className="larg texto">
  <h2 style={{ marginTop: 0 }}>Mudou de ideia</h2><p>Você tem 7 dias para desistir da compra, contados do dia em que recebeu a peça. É só avisar pelo WhatsApp.</p>
  <h2>Chegou quebrada ou diferente da prévia</h2><p>Manda uma foto da peça e da caixa no WhatsApp. A gente compara com a prévia que você aprovou e resolve com você.</p>
  <h2>Antes de imprimir</h2><p>Você vê a prévia do boneco e pede os ajustes. A gente só imprime depois que você aprova.</p>
  <p style={{ marginTop: '1.6rem' }}><a className="botao zap-b" href={WHATS_CURTO} target="_blank" rel="noopener"><Whats />Falar no WhatsApp</a></p></div></section></>;
