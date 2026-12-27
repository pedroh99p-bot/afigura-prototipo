import type { Metadata } from 'next';
import { cartao } from '@/lib/meta';
import { PAGA, WHATS_CURTO } from '@/lib/dados';
export const metadata: Metadata = { title: 'Privacidade | a.figura', description: 'O que a a.figura faz com a sua foto e como pedir para apagar.', ...cartao('Privacidade | a.figura', 'O que a a.figura faz com a sua foto e como pedir para apagar.') };
export default () => <><section className="abre so-texto escuro"><div className="larg"><div className="entra"><h1>Privacidade</h1></div></div></section><section className="sec"><div className="larg texto">
  <h2 style={{ marginTop: 0 }}>A sua foto</h2><p>O site não recebe nem guarda foto. Você manda pelo WhatsApp, e a gente usa só para fazer a prévia e o boneco.</p><p>Para fazer a prévia, a foto pode passar por uma ferramenta de imagem de outra empresa.</p>
  {PAGA && <><h2>Os dados da compra</h2><p>Nome, CPF, contato e endereço vão para o Asaas, a empresa que processa o pagamento, e servem para a cobrança e a entrega. O CEP é consultado no ViaCEP para completar o endereço e no SuperFrete para calcular o frete.</p><p>O número do cartão vai direto para o pagamento. A gente não guarda.</p></>}
  <h2>Mostrar o seu boneco</h2><p>A foto ou a peça só aparece no nosso site ou no Instagram se você autorizar.</p>
  <h2>Foto de criança</h2><p>Só pode ser enviada pelo pai, pela mãe ou pelo responsável.</p>
  <h2>Quer que a gente apague?</h2><p>Pede pelo WhatsApp.</p><p><a className="liga" href={WHATS_CURTO} target="_blank" rel="noopener">Falar no WhatsApp</a></p></div></section></>;
