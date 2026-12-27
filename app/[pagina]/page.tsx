import { Borda } from '@/componentes/Borda';
import { Fecho } from '@/componentes/Fecho';
import { Ficha, Ld } from '@/componentes/Ficha';
import { Figura } from '@/componentes/Figura';
import { Foto } from '@/componentes/Foto';
import { Icones, Montar } from '@/componentes/Montar';
import { Perguntas } from '@/componentes/Perguntas';
import { Preco } from '@/componentes/Preco';
import { Processo } from '@/componentes/Processo';
import { Cartoes, Datas, Veja } from '@/componentes/Presentes';
import { CONTEUDO } from '@/lib/conteudo';
import { MOSTRA_PRECO, pagina, perguntasPor } from '@/lib/dados';
import { produtoLd } from '@/lib/ficha';
import { meta } from '@/lib/meta';
import { desde } from '@/lib/modelos';

export const dynamicParams = false, revalidate = 86400;   // as datas de "peça até" se refazem todo dia
export const generateStaticParams = () => Object.keys(CONTEUDO).map((u) => ({ pagina: u.slice(1) }));
type P = { params: Promise<{ pagina: string }> };
export const generateMetadata = async ({ params }: P) => meta('/' + (await params).pagina);

export default async function Pagina({ params }: P) {
  const url = '/' + (await params).pagina, c = CONTEUDO[url], p = pagina(url);
  return <><Ld dados={produtoLd(url)} />
    <section className="abre"><div className="larg">
      <div className="entra"><h1>{p.h1}</h1><p className="guia">{c.guia}</p>{MOSTRA_PRECO && c.preco && <Preco valor={desde(c.preco[0], c.preco[1], c.preco[2])!} nota={c.preco[3]} />}<div className="acoes"><Montar href={c.criar} icone={c.icone}>{c.icone ? 'Montar o meu' : 'Montar meu boneco'}</Montar></div>{c.aviso && <p className="nota" style={{ marginTop: '1.2rem' }}>{c.aviso}</p>}</div>
      {c.figura && <div className="entra"><div className={`figura ${c.figura[2]}`}><Figura nome={c.figura[0]} alt={c.figura[1]} ja /><p className="selo">Imagem ilustrativa</p></div></div>}
      {c.foto && <div className="entra"><Foto nome={c.foto[0]} alt={c.foto[1]} ja sizes="(min-width: 900px) 40vw, 90vw" /></div>}
    </div></section>
    {c.processo && <section className="sec escuro linhas"><Borda t="bico" /><Processo titulo="Cada etapa" /></section>}
    <section className="sec"><Borda t="onda" /><div className="larg">{c.titulo && <h2 data-surge>{c.titulo}</h2>}<Icones itens={c.itens} /><Ficha url={url} /></div></section>
    {c.cartoes && <Cartoes />}
    {c.datas && <Datas ids={c.datas} cor={c.cartoes ? 'papel' : 'mostarda'} />}
    {c.extra && <section className="sec escuro linhas"><Borda t="gente" /><div className="larg lado"><div data-surge><h2>{c.extra.titulo}</h2>{c.extra.texto && <p className="guia">{c.extra.texto}</p>}</div><div data-surge><Foto nome={c.extra.foto[0]} alt={c.extra.foto[1]} classe="moldura" /></div></div></section>}
    <section className="sec">{(c.extra || c.datas) && <Borda t="balao" />}<div className="larg lado" style={{ alignItems: 'start' }}><h2 data-surge>Perguntas</h2><div data-surge><Perguntas lista={[...(c.proprias ?? []), ...perguntasPor(...c.perguntas)]} />{c.veja && <Veja urls={c.veja} />}</div></div></section>
    <Fecho titulo={c.fecho} href={c.criar} fila />
  </>;
}
