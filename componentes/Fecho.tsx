import { WHATS_CURTO } from '@/lib/dados';
import { Whats } from './Icones';
export const Fecho = ({ titulo = 'Quem é a sua figura?', texto = 'Me manda a foto dela. A prévia é grátis e você só decide depois de ver.' }) => <>
  <div className="fita" aria-hidden="true" />
  <section className="sec fecho escuro"><div className="larg" data-surge><h2>{titulo}</h2><p className="guia">{texto}</p><div className="acoes"><a className="botao" href={WHATS_CURTO} target="_blank" rel="noopener"><Whats />Mandar a foto no WhatsApp</a></div></div></section>
</>;
