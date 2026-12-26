import { Fileira } from './Fileira';
import { BotaoAjuda } from './Ajudante';
import { Montar } from './Montar';
export const Fecho = ({ titulo = 'Me conta quem é.', href, fila = false }: { titulo?: string; href?: string; fila?: boolean }) =>
  <section className={`sec fecho escuro linhas ${fila ? 'com-fila' : ''}`}><div className="larg" data-surge><h2>{titulo}</h2><div className="acoes"><Montar href={href} /><BotaoAjuda /></div></div>
    {fila && <Fileira turma={['lu', 'caramelo', 'caua', 'noiva', 'noivo', 'poodle', 'dandara', 'ze', 'laranja', 'vovo', 'rafa', 'formanda', 'menino']} s={60} />}</section>;
