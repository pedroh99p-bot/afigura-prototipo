import { zap } from '@/lib/dados';
import { Fileira } from './Fileira';
import { Whats } from './Icones';
export const Fecho = ({ titulo = 'Me conta quem é.', texto = 'A gente faz o orçamento. Manda a foto e recebe o valor final e o prazo na conversa.', onde = 'fim da página', pedido = [], fila = false }: { titulo?: string; texto?: string; onde?: string; pedido?: string[]; fila?: boolean }) => <>
  <section className={`sec fecho escuro ${fila ? 'com-fila' : ''}`}><div className="larg" data-surge><h2>{titulo}</h2><p className="guia">{texto}</p><div className="acoes"><a className="botao" href={zap(onde, ...pedido)} target="_blank" rel="noopener"><Whats />Pedir orçamento no WhatsApp</a></div></div>
    {fila && <Fileira turma={['lu', 'caramelo', 'caua', 'noiva', 'noivo', 'poodle', 'dandara', 'ze', 'laranja', 'vovo', 'rafa', 'formanda', 'menino']} s={60} />}</section>
</>;
