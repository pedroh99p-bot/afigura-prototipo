import { desde, MODELOS } from '@/lib/modelos';
import { Figura } from './Figura';
import { Icone } from './Icone';
import { Elo } from './Passagem';
import { Preco } from './Preco';

/** Os quatro modelos, do mais em conta ao mais detalhado. Em cada um, a foto e o boneco que saiu dela. */
export const Modelos = ({ precos }: { precos: boolean }) => <div className="modelos">{MODELOS.map((m, i) => {
  const pet = m.id === 'pet', valor = pet ? desde('toyart', 0, 1) : desde(m.id);
  return <article key={m.id} className={`modelo ${m.cor} m-${m.id}`} data-surge style={{ '--i': i % 2 } as React.CSSProperties}>
    <Elo href={m.href} className="modelo-palco" tabIndex={-1} aria-hidden="true">
      <img className="modelo-foto" src={`/img/${m.foto}-480.webp`} alt="" width="480" height="600" loading="lazy" decoding="async" />
      <Figura nome={m.figura} alt="" sizes="(min-width: 760px) 300px, 45vw" classe="modelo-fig" />
    </Elo>
    <div className="modelo-corpo"><h3><Elo href={m.href}><Icone n={m.id} />{m.nome}</Elo></h3>
      {precos && valor && <Preco valor={valor} />}
      <Elo className="botao" href={pet ? '/criar?pessoas=0&pets=1' : `/criar?estilo=${m.id}`} aria-label={`Montar: ${m.nome}`}>Montar</Elo></div>
  </article>; })}</div>;
