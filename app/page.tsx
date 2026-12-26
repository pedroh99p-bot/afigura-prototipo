import { Virada } from '@/componentes/Virada';
import { Elo } from '@/componentes/Passagem';
import { Perguntas } from '@/componentes/Perguntas';
import { Fecho } from '@/componentes/Fecho';
import { Icone } from '@/componentes/Icone';
import { Seta } from '@/componentes/Icones';
import { Icones, Montar } from '@/componentes/Montar';
import { Equipe } from '@/componentes/Equipe';
import { Faixa, Fileira } from '@/componentes/Fileira';
import { Modelos } from '@/componentes/Modelos';
import { Turma } from '@/componentes/Turma';
import { Processo } from '@/componentes/Processo';
import { Foto } from '@/componentes/Foto';
import { desde, MEDIDAS } from '@/lib/modelos';
import { MOSTRA_PRECO, perguntasPor } from '@/lib/dados';
import { meta } from '@/lib/meta';
export const metadata = meta('/');

const OCASIOES: [string, string, string, string, string[]][] = [
  ['Casamento', 'alianca', 'casamento&pessoas=2', 'tijolo', ['noiva', 'noivo']], ['Formatura', 'capelo', 'formatura&pessoas=1', 'mostarda', ['formanda']],
  ['Para os avós', 'oculos', 'avos&pessoas=2', 'oliva', ['ze', 'vovo']], ['Aniversário', 'bolo', 'aniversario&pessoas=1', 'barro', ['menino', 'lu']],
  ['Doido por pet', 'pet', 'pet&pessoas=0&pets=1', 'mel', ['caramelo', 'laranja', 'poodle']],
];
export default function Inicio() {
  return <>
    <Virada preco={MOSTRA_PRECO ? desde('toyart') : null} />

    <div className="folha">
      <div className="folha-fila"><Fileira turma={['caua', 'lu', 'caramelo', 'ze', 'dandara', 'laranja', 'rafa', 'noiva', 'noivo', 'poodle', 'formanda', 'vovo', 'menino', 'preto', 'shih']} s={64} /></div>
      <Faixa cor="mel" itens={[['Toy Art', 'toyart'], ['Caricatura', 'caricatura'], ['Realista', 'realista'], ['Pet', 'pet'], ['Casal', 'casal'], ['Família', 'familia']]} />
      <section className="sec" id="modelos"><div className="larg">
        <h2 data-surge>Qual vai ser <span className="pincel">o seu?</span></h2>
        <Modelos precos={MOSTRA_PRECO} /><p className="nota ilus">Imagens ilustrativas</p>
      </div></section>
    </div>

    <section className="sec papel"><Turma precos={MOSTRA_PRECO} /></section>
    <section className="sec escuro linhas"><Processo /></section>

    <section className="ocasioes">
      <Faixa cor="tijolo" volta itens={[['Você aprova antes', 'aprova'], ['Impresso em 3D', 'impressora'], ['Pintado à mão', 'pincel'], ['Nome na base', 'base']]} />
      <div className="larg sec"><h2 data-surge>Presente que <span className="pincel">ninguém esquece</span></h2>
        <div className="motivos">{OCASIOES.map(([t, icone, q, cor, figs], i) => <Elo key={t} href={`/criar?ocasiao=${q}`} className={`motivo ${cor}`} data-surge style={{ '--i': i % 3 } as React.CSSProperties}>
          <div><Icone n={icone} /><h3>{t}</h3><span className="ir" aria-hidden="true"><Seta /></span></div>
          <div className="motivo-figs" aria-hidden="true">{figs.map((n) => <img key={n} src={`/img/m-${n}.webp`} alt="" width={MEDIDAS['t-' + n][0]} height={MEDIDAS['t-' + n][1]} loading="lazy" style={{ '--h': MEDIDAS['t-' + n][1] / 820 } as React.CSSProperties} />)}</div></Elo>)}</div></div>
      <div className="prateleiras"><Fileira turma={['dandara', 'noivo', 'menino', 'formanda', 'rafa', 'vovo', 'caua', 'noiva', 'ze', 'lu']} s={58} /><Fileira volta turma={['poodle', 'rafa', 'caramelo', 'lu', 'preto', 'vovo', 'shih', 'caua', 'laranja', 'dandara']} s={52} /></div>
    </section>

    <section className="sec mostarda"><div className="larg lado faixa-emp"><div data-surge><h2>A sua equipe em boneco</h2><div className="acoes"><Montar href="/empresas" icone="empresa">Para empresas</Montar></div></div><div data-surge><Equipe /><p className="nota ilus">Empresa inventada</p></div></div></section>

    <section className="sec papel"><div className="larg recebe">
      <div className="recebe-fotos" data-surge><Foto nome="mao" classe="moldura" alt="Mão segurando a boneca Toy Art da Bia pela base preta" /><Foto nome="p-caixa" classe="moldura menor" selo={false} sizes="220px" alt="A mesma boneca entrando na caixa da a.figura" /></div>
      <div><h2 data-surge>O que chega em casa</h2><Icones itens={[['pincel', 'Boneco pintado à mão'], ['base', 'Base com o nome'], ['presente', 'Caixinha de presente']]} /></div>
    </div></section>

    <section className="sec"><div className="larg lado" style={{ alignItems: 'start' }}>
      <div data-surge><h2>Ficou com dúvida?</h2><p className="so-largo"><Elo className="liga" href="/perguntas">Ver todas</Elo></p></div>
      <div data-surge><Perguntas lista={perguntasPor('preco', 'previa', 'tamanho', 'foto')} /></div>
    </div></section>
    <Fecho />
  </>;
}
