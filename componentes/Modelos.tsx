import { zap } from '@/lib/dados';
import { desde, MODELOS } from '@/lib/modelos';
import { Figura } from './Figura';
import { Elo } from './Passagem';
import { Preco } from './Preco';

/** Os quatro modelos, do mais em conta ao mais detalhado. Em cada um, a foto e o boneco que saiu dela. */
export const Modelos = ({ precos }: { precos: boolean }) => <div className="modelos">{MODELOS.map((m, i) => {
  const valor = m.id === 'pet' ? desde('toyart', 0, 1) : desde(m.id);
  return <article key={m.id} className={`modelo ${m.cor} m-${m.id}`} data-surge style={{ '--i': i % 2 } as React.CSSProperties}>
    <Elo href={m.href} className="modelo-palco" tabIndex={-1} aria-hidden="true">
      <img className="modelo-foto" src={`/img/${m.foto}-480.webp`} alt="" width="480" height="600" loading="lazy" decoding="async" />
      <Figura nome={m.figura} alt="" sizes="(min-width: 760px) 300px, 45vw" classe="modelo-fig" />
    </Elo>
    <div className="modelo-corpo"><span className="marca">{m.marca}</span><h3><Elo href={m.href}>{m.nome}</Elo></h3><p className="curto">{m.curto}</p><p className="longo">{m.texto}</p>
      {precos && valor && <Preco valor={valor} />}
      <a className="botao" href={zap('modelos', `Modelo: ${m.nome}`)} target="_blank" rel="noopener" aria-label={`Pedir orçamento: ${m.nome}`}>Pedir orçamento</a></div>
  </article>; })}</div>;
