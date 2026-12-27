import { PRODUCAO, type Prazo } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { Certo, Whats } from './Icones';

/** O caminho da compra: paga no site, personaliza no WhatsApp, aprova e recebe. `feito`: quantos passos já passaram; `depois`: só o que vem depois de pagar. */
export function Caminho({ vezes = 1, feito = 0, chega = '', depois = false, prazo = 'normal' }: { vezes?: number; feito?: number; chega?: string; depois?: boolean; prazo?: Prazo }) {
  const P = [
    [<Icone key="i" n="cartao" />, feito ? 'Pagamento confirmado' : 'Paga aqui no site', feito ? 'O prazo já está contando.' : `Pix ou cartão${vezes > 1 ? ` em ${vezes}x sem juros` : ''}. O prazo começa a contar.`],
    [<Whats key="i" />, 'Personaliza no WhatsApp', 'Manda a foto, e a gente acerta cada detalhe com você.'],
    [<Icone key="i" n="aprova" />, 'Aprova a prévia', 'A gente só imprime depois do seu ok.'],
    [<Icone key="i" n="entrega" />, 'Recebe em casa', chega || `${PRODUCAO[prazo]} de produção${depois ? ', contados do pagamento' : ''}, mais a entrega.`],
  ] as const;
  return <ol className="caminho">{P.map(([i, t, x], n) => depois && !n ? null : <li key={t} className={`${n < feito ? 'ja' : n === feito && !depois ? 'agora' : ''} ${n === 1 ? 'verde' : ''}`}><i aria-hidden="true">{n < feito ? <Certo /> : i}</i><div><b>{t}</b><span>{x}</span></div></li>)}</ol>;
}
