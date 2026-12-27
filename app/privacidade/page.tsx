import type { Metadata } from 'next';
import { MudaCookies } from '@/componentes/Medidor';
import { cartao } from '@/lib/meta';
import { PAGA, WHATS_CURTO } from '@/lib/dados';
export const metadata: Metadata = { title: 'Privacidade | a.figura', description: 'O que a a.figura faz com a sua foto e como pedir para apagar.', ...cartao('Privacidade | a.figura', 'O que a a.figura faz com a sua foto e como pedir para apagar.') };
export default () => <><section className="abre so-texto escuro"><div className="larg"><div className="entra"><h1>Privacidade</h1></div></div></section><section className="sec"><div className="larg texto">
  <h2 style={{ marginTop: 0 }}>A sua foto</h2><p>O site não recebe nem guarda foto. Você manda pelo WhatsApp, e a gente usa só para fazer a prévia e o boneco.</p><p>Para fazer a prévia, a foto pode passar por uma ferramenta de imagem de outra empresa.</p>
  {PAGA && <><h2>Os dados da compra</h2><p>Nome, CPF, contato e endereço vão para o Asaas, a empresa que processa o pagamento, e servem para a cobrança e a entrega. O CEP é consultado no ViaCEP para completar o endereço e no SuperFrete para calcular o frete.</p><p>O número do cartão vai direto para o pagamento. A gente não guarda.</p><p>Nome, contato, endereço e pedido também ficam no nosso sistema, para produzir, entregar e atender você. O CPF fica só no Asaas. Se você preencher a entrega e não terminar, a gente pode chamar no WhatsApp para ajudar, e apaga em 90 dias.</p><p>Novidades e ofertas, só se você marcar que quer.</p></>}
  <h2 id="cookies">Cookies e visitas</h2><p>Contamos as visitas e de onde elas vêm, sem guardar o seu IP. Se você aceitar os cookies, reconhecemos o seu aparelho por 180 dias e ligamos a visita ao seu pedido, para melhorar os anúncios. As visitas são apagadas em 13 meses.</p><p>Se recusar, o site funciona igual.</p><MudaCookies />
  <h2>Mostrar o seu boneco</h2><p>A foto ou a peça só aparece no nosso site ou no Instagram se você autorizar.</p>
  <h2>Foto de criança</h2><p>Só pode ser enviada pelo pai, pela mãe ou pelo responsável.</p>
  <h2>Ver, corrigir ou apagar os seus dados</h2><p>É só pedir pelo WhatsApp.</p><p><a className="liga" href={WHATS_CURTO} target="_blank" rel="noopener">Falar no WhatsApp</a></p></div></section></>;
