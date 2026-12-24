import { Elo } from '@/componentes/Passagem';
import { Foto } from '@/componentes/Foto';
import { Perguntas } from '@/componentes/Perguntas';
import { Fecho } from '@/componentes/Fecho';
import { Seta } from '@/componentes/Icones';
import { CONTEUDO } from '@/lib/conteudo';
import { pagina, perguntasPor } from '@/lib/dados';
import { meta } from '@/lib/meta';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CONTEUDO).map((u) => ({ pagina: u.slice(1) }));
type P = { params: Promise<{ pagina: string }> };
export const generateMetadata = async ({ params }: P) => meta('/' + (await params).pagina);

export default async function Pagina({ params }: P) {
  const url = '/' + (await params).pagina, c = CONTEUDO[url], p = pagina(url);
  const lista = (l: [string, string][]) => <dl className="ficha">{l.map(([t, d], i) => <div key={t} data-surge style={{ '--i': i } as React.CSSProperties}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
  return <>
    <section className="abre escuro"><div className="larg">
      <div className="entra"><h1>{p.h1}</h1><p className="guia">{c.guia}</p><div className="acoes"><Elo href={c.criar ?? '/criar'} className="botao">Quero minha prévia grátis <Seta /></Elo></div><p className="nota" style={{ marginTop: '.8rem' }}>{c.aviso ?? 'Você só decide depois de ver.'}</p></div>
      {c.foto && <div className="entra"><Foto nome={c.foto[0]} alt={c.foto[1]} ja sizes="(min-width: 900px) 40vw, 90vw" /></div>}
    </div></section>
    {c.passos && <section className="sec"><div className="larg"><h2 data-surge>{c.passos.titulo}</h2><ol className="passos">{c.passos.itens.map(([t, d], i) => <li key={t} data-surge style={{ '--i': i } as React.CSSProperties}><h3>{t}</h3><p>{d}</p></li>)}</ol></div></section>}
    {c.ficha && <section className="sec" style={c.passos && { paddingTop: 0 }}><div className="larg"><h2 data-surge>{c.ficha.titulo}</h2>{lista(c.ficha.itens)}</div></section>}
    {c.extra?.map((e, i) => <section key={e.titulo} className={`sec ${i % 2 === (c.ficha ? 0 : 1) ? 'escuro' : ''}`}><div className={`larg ${e.foto ? 'lado' : ''}`}><div data-surge><h2>{e.titulo}</h2><p className="guia">{e.texto}</p></div>{e.foto && <div data-surge><Foto nome={e.foto[0]} alt={e.foto[1]} classe="moldura" /></div>}</div></section>)}
    {c.perguntas && <section className="sec"><div className="larg lado" style={{ alignItems: 'start' }}><h2 data-surge>Perguntas</h2><div data-surge><Perguntas lista={perguntasPor(...c.perguntas)} /></div></div></section>}
    <Fecho titulo={c.fecho?.[0]} texto={c.fecho?.[1]} />
  </>;
}
