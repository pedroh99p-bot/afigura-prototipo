import { Virada } from '@/componentes/Virada';
import { Elo } from '@/componentes/Passagem';
import { Foto } from '@/componentes/Foto';
import { Perguntas } from '@/componentes/Perguntas';
import { Fecho } from '@/componentes/Fecho';
import { Seta } from '@/componentes/Icones';
import { MOSTRA_PRECO, perguntasPor, PRODUTOS, reais, WHATS_CURTO } from '@/lib/dados';
import { meta } from '@/lib/meta';
export const metadata = meta('/');

const QUEM = [
  ['Uma pessoa', 'pessoas=1&pets=0', 'cabecao-davi'], ['Casal', 'pessoas=2&pets=0', 'casal-bia-e-joao'], ['Família', 'pessoas=3&pets=0', 'familia-pintada'],
  ['Só o pet', 'pessoas=0&pets=1', 'pet-pipoca'], ['Pessoa e pet', 'pessoas=1&pets=1', 'pessoa-e-pet'],
];
export default function Inicio() {
  const preco = (i: number) => (MOSTRA_PRECO ? <strong className="nota">a partir de {reais(PRODUTOS.estilos[i].uma_pessoa)}</strong> : null);
  return <>
    <Virada whats={WHATS_CURTO} />

    <section className="sec"><div className="larg">
      <div data-surge><h2>Escolha <span className="pincel">o seu</span></h2></div>
      <div className="duo">
        <div data-surge><Elo href="/criar?estilo=cabecao" className="cartao"><Foto nome="cabecao-davi" alt="Boneco cabeção de homem com óculos redondos, em base de madeira com o nome Davi" selo={false} /><div className="corpo"><span className="selo topo-direita">Imagem ilustrativa</span><h3>Cabeção</h3><p>Cabeça grande, corpinho pequeno, com o jeito da pessoa.</p>{preco(0)}<span className="seta">Quero o cabeção <Seta /></span></div></Elo></div>
        <div data-surge style={{ '--i': 1 } as React.CSSProperties}><Elo href="/criar?estilo=realista" className="cartao"><Foto nome="realista-marina" alt="Boneco realista de mulher em pé, com cardigã caramelo, em base de madeira com o nome Marina" selo={false} /><div className="corpo"><span className="selo topo-direita">Imagem ilustrativa</span><h3>Realista</h3><p>Em pé, na proporção de verdade. A partir de 20 cm, sem contar a base.</p>{preco(1)}<span className="seta">Quero o realista <Seta /></span></div></Elo></div>
      </div></div></section>

    <section className="sec" style={{ paddingTop: 0 }}>
      <div className="larg" data-surge><h2>Quem vai na base?</h2><p className="guia">Toque em um e veja o boneco montado na hora.</p></div>
      <div className="fila" data-surge>{QUEM.map(([n, q, img]) => <Elo key={n} href={`/criar?${q}`} className="quem"><Foto nome={img} alt="" selo={false} sizes="260px" /><strong className="t">{n}</strong></Elo>)}</div>
      <p className="larg nota">Imagens ilustrativas.</p>
    </section>

    <section className="sec escuro"><div className="larg lado">
      <div><h2 data-surge>Como funciona</h2>
        <ol className="passos">
          {[['Manda a foto', 'A qualquer hora, pelo WhatsApp.'], ['Vê a prévia grátis', 'Se quiser mudar algo, é só falar.'], ['Recebe em casa', 'Impresso, pintado à mão e com o nome na base.']].map(([t, d], i) => <li key={t} data-surge style={{ '--i': i } as React.CSSProperties}><h3>{t}</h3><p>{d}</p></li>)}
        </ol>
        <p style={{ marginTop: '2rem' }} data-surge><Elo className="liga" href="/como-funciona">Ver cada etapa</Elo></p></div>
      <div data-surge><Foto nome="pintando" classe="moldura" alt="Mão pintando a blusa de uma boneca cabeção com um pincel fino, ao lado de potinhos de tinta" /></div>
    </div></section>

    <section className="sec"><div className="larg">
      <div data-surge><h2>Quem você ama, <span className="pincel">na estante.</span></h2><p className="guia">A foto de um lado, o boneco do outro.</p></div>
      <div className="par" style={{ marginTop: '2rem' }}>
        {[['boneco-de-casal-ao-lado-da-foto', 'Boneco de casal abraçado, em base de madeira, ao lado da foto do casal', '/boneco-casal-personalizado', 'Boneco de casal'], ['boneco-de-cachorro-ao-lado-da-foto', 'Boneco de cachorro caramelo ao lado da foto dele e da coleira', '/boneco-pet-personalizado', 'Boneco do seu pet']].map(([f, a, h, t]) => <div key={f} data-surge><figure><img src={`/img/${f}-678.webp`} srcSet={`/img/${f}-440.webp 440w, /img/${f}-678.webp 678w`} sizes="(min-width: 760px) 45vw, 92vw" width="678" height="678" alt={a} loading="lazy" /><figcaption className="selo">Imagem ilustrativa</figcaption></figure><Elo className="liga" href={h}><span className="seta" style={{ marginTop: '.3rem' }}>{t} <Seta /></span></Elo></div>)}
      </div></div></section>

    <section className="sec" style={{ paddingTop: 0 }}><div className="larg lado" style={{ alignItems: 'start' }}>
      <div data-surge><h2>Ficou com dúvida?</h2><p style={{ marginTop: '1rem' }}><Elo className="liga" href="/perguntas">Ver todas as perguntas</Elo></p></div>
      <div data-surge><Perguntas lista={perguntasPor('A prévia é grátis', 'Que foto', 'Qual a diferença', 'Dá para colocar meu', 'Fica igual', 'O que vocês fazem')} /></div>
    </div></section>
    <Fecho />
  </>;
}
