import { Virada } from '@/componentes/Virada';
import { Elo } from '@/componentes/Passagem';
import { Perguntas } from '@/componentes/Perguntas';
import { Fecho } from '@/componentes/Fecho';
import { Seta } from '@/componentes/Icones';
import { Faixa, Fileira } from '@/componentes/Fileira';
import { Modelos } from '@/componentes/Modelos';
import { Turma } from '@/componentes/Turma';
import { Processo } from '@/componentes/Processo';
import { Foto } from '@/componentes/Foto';
import { MEDIDAS } from '@/lib/modelos';
import { MOSTRA_PRECO, perguntasPor, WHATS, zap } from '@/lib/dados';
import { meta } from '@/lib/meta';
export const metadata = meta('/');

const OCASIOES: [string, string, string, string[]][] = [
  ['Casamento', 'Topo de bolo ou lembrança dos noivos.', 'tijolo', ['noiva', 'noivo']], ['Formatura', 'De beca, capelo e canudo na mão.', 'mostarda', ['formanda']],
  ['Para os avós', 'O presente que vai direto para a estante.', 'oliva', ['ze', 'vovo']], ['Aniversário', 'Do jeito que a pessoa é, até no boné.', 'barro', ['menino', 'lu']],
  ['Doido por pet', 'Um só ou a matilha inteira.', 'mel', ['caramelo', 'laranja', 'poodle']],
];
export default function Inicio() {
  return <>
    <Virada whats={zap('abertura')} />

    <div className="folha">
      <div className="folha-fila"><Fileira turma={['caua', 'lu', 'caramelo', 'ze', 'dandara', 'laranja', 'rafa', 'noiva', 'noivo', 'poodle', 'formanda', 'vovo', 'menino', 'preto', 'shih']} s={64} /></div>
      <Faixa cor="mel" itens={['Toy Art', 'Caricatura', 'Realista', 'Pet', 'Casal', 'Família']} />
      <section className="sec" id="modelos"><div className="larg">
        <div data-surge><h2>Qual vai ser <span className="pincel">o seu?</span></h2><p className="guia">A mesma pessoa em três jeitos, do mais em conta ao mais detalhado.</p></div>
        <Modelos precos={MOSTRA_PRECO} /><p className="nota ilus">Imagens ilustrativas.</p>
      </div></section>
    </div>

    <section className="sec papel"><Turma numero={WHATS} precos={MOSTRA_PRECO} /></section>
    <section className="sec escuro"><Processo /></section>

    <section className="ocasioes">
      <Faixa cor="tijolo" volta itens={['Você aprova antes', 'Impresso em 3D', 'Pintado à mão', 'Nome na base']} />
      <div className="larg sec"><div data-surge><h2>Presente que <span className="pincel">ninguém esquece</span></h2></div>
        <div className="motivos">{OCASIOES.map(([t, d, cor, q], i) => <a key={t} href={zap('ocasiões', `Ocasião: ${t}`)} target="_blank" rel="noopener" className={`motivo ${cor}`} data-surge style={{ '--i': i % 3 } as React.CSSProperties}>
          <div><h3>{t}</h3><p>{d}</p><span className="seta">Pedir orçamento <Seta /></span></div>
          <div className="motivo-figs" aria-hidden="true">{q.map((n) => <img key={n} src={`/img/m-${n}.webp`} alt="" width={MEDIDAS['t-' + n][0]} height={MEDIDAS['t-' + n][1]} loading="lazy" style={{ '--h': MEDIDAS['t-' + n][1] / 820 } as React.CSSProperties} />)}</div></a>)}</div></div>
      <div className="prateleiras"><Fileira turma={['dandara', 'noivo', 'menino', 'formanda', 'rafa', 'vovo', 'caua', 'noiva', 'ze', 'lu']} s={58} /><Fileira volta turma={['poodle', 'rafa', 'caramelo', 'lu', 'preto', 'vovo', 'shih', 'caua', 'laranja', 'dandara']} s={52} /></div>
    </section>

    <section className="sec papel"><div className="larg recebe">
      <div className="recebe-fotos" data-surge><Foto nome="mao" classe="moldura" alt="Mão segurando a boneca Toy Art da Bia pela base preta" /><Foto nome="p-caixa" classe="moldura menor" selo={false} sizes="220px" alt="A mesma boneca entrando na caixa da a.figura" /></div>
      <div><h2 data-surge>O que chega na sua casa</h2><dl className="ficha">{[['O boneco', 'Impresso em PLA ou PETG de alta qualidade, lixado e pintado à mão.'], ['A base preta', 'Também impressa em 3D, com o nome ou a frase em relevo.'], ['A caixinha', 'A peça vai protegida e já pronta para presentear.']].map(([t, d], i) => <div key={t} data-surge style={{ '--i': i } as React.CSSProperties}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></div>
    </div></section>

    <section className="sec"><div className="larg lado" style={{ alignItems: 'start' }}>
      <div data-surge><h2>Ficou com dúvida?</h2><p style={{ marginTop: '1rem' }}><Elo className="liga" href="/perguntas">Ver todas as perguntas</Elo></p></div>
      <div data-surge><Perguntas lista={perguntasPor('Quanto custa', 'Eu vejo como', 'Fica igual', 'Que foto', 'E se chegar', 'É um Funko')} /></div>
    </div></section>
    <Fecho onde="fim da página" />
  </>;
}
