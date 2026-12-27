import { Borda } from '@/componentes/Borda';
import { Fecho } from '@/componentes/Fecho';
import { Ld } from '@/componentes/Ficha';
import { Foto } from '@/componentes/Foto';
import { Icone } from '@/componentes/Icone';
import { Montar } from '@/componentes/Montar';
import { Perguntas } from '@/componentes/Perguntas';
import { Veja } from '@/componentes/Presentes';
import { ENDERECO, pagina, perguntasPor } from '@/lib/dados';
import { trilhaLd } from '@/lib/ficha';
import { PRODUCAO } from '@/lib/loja.mjs';
import { meta } from '@/lib/meta';
const URL = '/guia-boneco-personalizado', P = pagina(URL);
export const metadata = meta(URL);
const JEITOS: [string, string, string, string][] = [
  ['impressora', 'Impressão 3D', 'Modelado no computador, impresso em camadas e pintado à mão. Dá para ver e corrigir antes de o boneco existir.', 'Longe do sol forte e do carro quente.'],
  ['pincel', 'Biscuit', 'Massa moldada à mão, peça por peça. Tem cara de artesanato e aceita muito enfeite.', 'Não gosta de umidade nem de queda.'],
  ['presente', 'Pelúcia', 'Costurada e macia. Boa para criança abraçar, mas mostra menos do rosto.', 'Pergunte se pode lavar.'],
];
const r = (id: string) => perguntasPor(id)[0].r;
const SETE = [
  { icone: 'aprova', p: 'Eu vejo antes de ficar pronto?', r: `Depois de feito, não dá para mudar. Peça para aprovar antes. Na a.figura: ${r('previa')}` },
  { icone: 'tamanho', p: 'O tamanho conta a base?', r: `Se contar, o boneco chega menor do que você imaginou. Na a.figura: ${r('tamanho')}` },
  { icone: 'pincel', p: 'A pintura está no preço?', r: 'Boneco também pode ser vendido sem cor. Na a.figura, todos vão pintados à mão, sem cobrar a mais por isso.' },
  { icone: 'prazo', p: 'O prazo conta a partir de quando?', r: `Produção e entrega são dois prazos diferentes. Na a.figura: ${PRODUCAO.normal} de produção depois do pagamento, mais o envio.` },
  { icone: 'preco', p: 'O que fica fora do preço?', r: 'Pergunte por frete, nome na base e pessoa a mais. Na a.figura, o nome na base não custa nada e o frete aparece pelo seu CEP antes de pagar.' },
  { icone: 'cadeado', p: 'O que vocês fazem com a minha foto?', r: `É o rosto de alguém que você ama. Pergunte onde ela fica e por quanto tempo. Na a.figura: ${r('privacidade')}` },
  { icone: 'volta', p: 'E se chegar quebrado ou eu desistir?', r: `Peça a resposta por escrito, no site ou na conversa. Na a.figura: ${r('trocas')} ${r('quebrou')}` },
];
const MAIS = [
  { icone: 'local', p: 'Onde mandar fazer um boneco personalizado?', r: 'Em lojas de impressão 3D, ateliês de biscuit e marketplaces. Na a.figura você monta no site, vê o preço na hora e recebe em qualquer lugar do Brasil.' },
  { icone: 'modelo', p: 'A imagem que eu fiz no ChatGPT vira boneco?', r: 'Ela ajuda como ideia de roupa e pose. Para o rosto ficar parecido, manda também a foto de verdade.' },
  ...perguntasPor('preco', 'foto', 'funko'),
];
const ARTIGO = { '@type': 'Article', headline: P.h1, description: P.description, image: `${ENDERECO}/marca/og-inicio.jpg`, datePublished: '2026-12-27', dateModified: P.mudou, inLanguage: 'pt-BR', mainEntityOfPage: ENDERECO + URL, author: { '@id': `${ENDERECO}/#loja` }, publisher: { '@id': `${ENDERECO}/#loja` } };
export default () => <><Ld dados={trilhaLd(URL, ARTIGO)} />
  <section className="abre"><div className="larg"><div className="entra"><h1>{P.h1}</h1><p className="guia">Três jeitos de fazer e sete perguntas que valem para qualquer loja.</p><div className="acoes"><Montar /></div></div><div className="entra"><Foto nome="p-modelo" alt="Boneco Toy Art sendo modelado na tela do computador, com a foto ao lado" ja sizes="(min-width: 900px) 40vw, 90vw" /></div></div></section>
  <section className="sec"><Borda t="onda" /><div className="larg"><h2 data-surge>Três jeitos de fazer</h2><ul className="jeitos">{JEITOS.map(([i, n, t, c]) => <li key={n} data-surge><Icone n={i} /><h3>{n}</h3><p>{t}</p><p className="nota"><b>Cuidado:</b> {c}</p></li>)}</ul></div></section>
  <section className="sec mostarda"><Borda t="balao" /><div className="larg lado" style={{ alignItems: 'start' }}><h2 data-surge>Sete perguntas antes de pagar</h2><div data-surge><Perguntas lista={SETE} /></div></div></section>
  <section className="sec"><Borda t="onda" /><div className="larg lado" style={{ alignItems: 'start' }}><h2 data-surge>Todo mundo pergunta</h2><div data-surge><Perguntas lista={MAIS} /><Veja urls={['/precos', '/como-funciona', '/presente-personalizado-com-foto']} /></div></div></section>
  <Fecho fila /></>;
