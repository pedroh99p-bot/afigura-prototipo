import { Elo } from './Passagem';
import { Icone } from './Icone';
/** Botão principal do site: abre o montador. A lateral imita as camadas da impressão. */
export const Montar = ({ href = '/criar', preco, icone = 'toyart', children = 'Montar meu boneco' }: { href?: string; preco?: string | null; icone?: string; children?: string }) =>
  <Elo href={href} className="botao impresso"><Icone n={icone} /><span>{children}{preco && <small>a partir de {preco}</small>}</span></Elo>;
/** Lista de ícones com uma ou duas palavras cada. */
export const Icones = ({ itens }: { itens: [string, string][] }) => <ul className="icones">{itens.map(([n, t], i) => <li key={t} data-surge style={{ '--i': i } as React.CSSProperties}><Icone n={n} /><span>{t}</span></li>)}</ul>;
