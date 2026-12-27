import { Abertura } from '@/componentes/Abertura';
import { Bancada } from '@/componentes/Bancada';
import { Borda, Escorre } from '@/componentes/Borda';
import { Chegada } from '@/componentes/Chegada';
import { Duvidas } from '@/componentes/Duvidas';
import { Equipe } from '@/componentes/Equipe';
import { Faixa } from '@/componentes/Faixa';
import { Fecho } from '@/componentes/Fecho';
import { Foto } from '@/componentes/Foto';
import { Icone } from '@/componentes/Icone';
import { Seta } from '@/componentes/Icones';
import { Icones, Montar } from '@/componentes/Montar';
import { Modelos } from '@/componentes/Modelos';
import { Elo } from '@/componentes/Passagem';
import { Processo } from '@/componentes/Processo';
import { Tamanho } from '@/componentes/Tamanho';
import { Turma } from '@/componentes/Turma';
import { maisEscolhido } from '@/lib/contas';
import { LOJA, MOSTRA_PRECO, PAGA } from '@/lib/dados';
import { meta } from '@/lib/meta';
import { desde, MEDIDAS } from '@/lib/modelos';
export const metadata = meta('/');
export const revalidate = 60;   // a bancada e o "mais escolhido" vêm do painel

const OCASIOES: [string, string, string, string, string[]][] = [
  ['Casamento', 'alianca', 'casamento&pessoas=2', 'tijolo', ['noiva', 'noivo']], ['Formatura', 'capelo', 'formatura&pessoas=1', 'mostarda', ['formanda']],
  ['Para os avós', 'oculos', 'avos&pessoas=2', 'oliva', ['ze', 'vovo']], ['Aniversário', 'bolo', 'aniversario&pessoas=1', 'barro', ['menino', 'lu']],
  ['Doido por pet', 'pet', 'pet&pessoas=0&pets=1', 'mel', ['caramelo', 'laranja', 'poodle']],
];
export default function Inicio() {
  return <>
    <Abertura preco={MOSTRA_PRECO ? desde('toyart') : null} />
    <Chegada />

    <div className="folha">
      <section className="sec" id="modelos"><div className="larg">
        <h2 data-surge>Qual vai ser <span className="pincel">o seu?</span></h2>
        <Modelos precos={MOSTRA_PRECO} escolhido={maisEscolhido()} /><p className="nota ilus">{PAGA && MOSTRA_PRECO && `Até ${LOJA.parcelas_sem_juros}x sem juros. `}Imagens ilustrativas.</p>
      </div></section>
    </div>
    <section className="sec barro" id="tamanho"><Borda t="altura" /><Tamanho /></section>
    <section className="sec"><Borda t="gente" /><Turma precos={MOSTRA_PRECO} /></section>
    <section className="sec escuro linhas"><Borda t="bico" /><Processo /></section>

    <section className="ocasioes ocasioes-t"><Borda t="tinta" />
      <Faixa cor="tijolo" volta itens={[['Você aprova antes', 'aprova'], ['Impresso em 3D', 'impressora'], ['Pintado à mão', 'pincel'], ['Nome na base', 'base']]}><Escorre /></Faixa>
      <div className="larg sec"><h2 data-surge>Presente que <span className="pincel">ninguém esquece</span></h2>
        <div className="motivos" data-surge>{OCASIOES.map(([t, icone, q, cor, figs]) => <Elo key={t} href={`/criar?ocasiao=${q}`} className={`motivo ${cor}`}>
          <div><Icone n={icone} /><h3>{t}</h3><span className="ir" aria-hidden="true"><Seta /></span></div>
          <div className="motivo-figs" aria-hidden="true">{figs.map((n) => <img key={n} src={`/img/m-${n}.webp`} alt="" width={MEDIDAS['t-' + n][0]} height={MEDIDAS['t-' + n][1]} loading="lazy" style={{ '--h': MEDIDAS['t-' + n][1] / 820 } as React.CSSProperties} />)}</div></Elo>)}</div></div>
    </section>

    <section className="sec mostarda linhas"><Borda t="equipe" /><div className="larg lado faixa-emp"><div data-surge><h2>A sua equipe em boneco</h2><div className="acoes"><Montar href="/empresas" icone="empresa">Para empresas</Montar></div></div><div data-surge><Equipe /><p className="nota ilus">Empresa inventada</p></div></div></section>

    <Bancada />
    <section className="sec oliva"><Borda t="caixa" /><div className="larg recebe">
      <div className="recebe-fotos" data-surge><Foto nome="mao" classe="moldura" alt="Mão segurando a boneca Toy Art da Bia pela base preta" /><Foto nome="p-caixa" classe="moldura menor" selo={false} sizes="220px" alt="A mesma boneca entrando na caixa da a.figura" /></div>
      <div><h2 data-surge>O que chega em casa</h2><Icones itens={[['pincel', 'Boneco pintado à mão'], ['base', 'Base com o nome'], ['presente', 'Caixinha de presente']]} /></div>
    </div></section>

    <section className="sec"><Borda t="balao" /><div className="larg"><h2 data-surge>Principais dúvidas</h2><Duvidas /><p className="so-largo"><Elo className="liga" href="/perguntas">Ver todas as perguntas</Elo></p></div></section>
    <Fecho fila />
  </>;
}
