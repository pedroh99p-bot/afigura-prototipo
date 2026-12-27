import { BotaoAjuda } from './Ajudante';
import { Borda } from './Borda';
import { Montar } from './Montar';
import { Salto } from './Salto';
export const Fecho = ({ titulo = 'Pronto para montar o seu?', href, fila = false }: { titulo?: string; href?: string; fila?: boolean }) =>
  <section className={`sec fecho escuro linhas ${fila ? 'com-fila' : ''}`}><Borda t="morro" /><div className="larg" data-surge><h2>{titulo}</h2><div className="acoes"><Montar href={href} /><BotaoAjuda /></div></div>{fila && <Salto />}</section>;
