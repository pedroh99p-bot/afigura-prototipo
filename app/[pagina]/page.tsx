import { Elo } from '@/componentes/Passagem';
import { Foto } from '@/componentes/Foto';
import { Perguntas } from '@/componentes/Perguntas';
import { Fecho } from '@/componentes/Fecho';
import { Whats } from '@/componentes/Icones';
import { Figura } from '@/componentes/Figura';
import { Processo } from '@/componentes/Processo';
import { CONTEUDO } from '@/lib/conteudo';
import { Preco } from '@/componentes/Preco';
import { desde, PEDIDOS } from '@/lib/modelos';
import { MOSTRA_PRECO, pagina, perguntasPor, zap } from '@/lib/dados';
import { meta } from '@/lib/meta';

export const dynamicParams = false;
export const generateStaticParams = () => Object.keys(CONTEUDO).map((u) => ({ pagina: u.slice(1) }));
type P = { params: Promise<{ pagina: string }> };
export const generateMetadata = async ({ params }: P) => meta('/' + (await params).pagina);

export default async function Pagina({ params }: P) {
  const url = '/' + (await params).pagina, c = CONTEUDO[url], p = pagina(url), pede = PEDIDOS[url] ?? [];
  const lista = (l: [string, string][]) => <dl className="ficha">{l.map(([t, d], i) => <div key={t} data-surge style={{ '--i': i } as React.CSSProperties}><dt>{t}</dt><dd>{d}</dd></div>)}</dl>;
  return <>
    <section className="abre escuro"><div className="larg">
      <div className="entra"><h1>{p.h1}</h1><p className="guia">{c.guia}</p>{MOSTRA_PRECO && c.preco && <Preco valor={desde(c.preco[0], c.preco[1], c.preco[2])!} nota={c.preco[3]} />}<div className="acoes"><a href={zap(p.menu.toLowerCase(), ...pede)} target="_blank" rel="noopener" className="botao"><Whats />Pedir orçamento no WhatsApp</a><Elo href={c.criar ?? '/criar'} className="liga">Montar na tela</Elo></div><p className="nota" style={{ marginTop: '.8rem' }}>{c.aviso ?? 'Você só paga depois de aprovar a prévia.'}</p></div>
      {c.figura && <div className="entra"><div className={`figura ${c.figura[2]}`}><Figura nome={c.figura[0]} alt={c.figura[1]} ja /><p className="selo">Imagem ilustrativa</p></div></div>}
      {c.foto && <div className="entra"><Foto nome={c.foto[0]} alt={c.foto[1]} ja sizes="(min-width: 900px) 40vw, 90vw" /></div>}
    </div></section>
    {c.processo && <section className="sec papel"><Processo titulo="Cada etapa" /></section>}
    {c.ficha && <section className="sec"><div className="larg"><h2 data-surge>{c.ficha.titulo}</h2>{lista(c.ficha.itens)}</div></section>}
    {c.extra?.map((e, i) => <section key={e.titulo} className={`sec ${i % 2 === (c.ficha ? 0 : 1) ? 'escuro' : ''}`}><div className={`larg ${e.foto ? 'lado' : ''}`}><div data-surge><h2>{e.titulo}</h2><p className="guia">{e.texto}</p></div>{e.foto && <div data-surge><Foto nome={e.foto[0]} alt={e.foto[1]} classe="moldura" /></div>}</div></section>)}
    {c.perguntas && <section className="sec"><div className="larg lado" style={{ alignItems: 'start' }}><h2 data-surge>Perguntas</h2><div data-surge><Perguntas lista={perguntasPor(...c.perguntas)} /></div></div></section>}
    <Fecho titulo={c.fecho?.[0]} texto={c.fecho?.[1]} onde={p.menu.toLowerCase()} pedido={pede} fila />
  </>;
}
