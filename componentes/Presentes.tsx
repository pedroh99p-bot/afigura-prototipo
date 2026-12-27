import type { CSSProperties } from 'react';
import { pagina } from '@/lib/dados';
import { ENTREGA_FOLGA, festas, porExtenso } from '@/lib/loja.mjs';
import { MEDIDAS } from '@/lib/modelos';
import { Borda } from './Borda';
import { Icone } from './Icone';
import { Seta } from './Icones';
import { Elo } from './Passagem';

const PARA: [string, string, string, string[]][] = [
  ['/presente-para-namorado', 'casal', 'tijolo', ['dandara', 'rafa']], ['/presente-para-mae', 'presente', 'mostarda', ['lu', 'menino']], ['/presente-para-pai', 'uniforme', 'oliva', ['caua']],
  ['/presente-de-casamento', 'alianca', 'barro', ['noiva', 'noivo']], ['/homenagem-pet', 'pet', 'mel', ['caramelo', 'laranja', 'poodle']],
];
/** Para quem é o presente: os mesmos cartões da página inicial, cada um abre a sua página. */
export const Cartoes = () => <section className="sec"><Borda t="gente" /><div className="larg"><h2 data-surge>Para quem é?</h2><div className="motivos" data-surge>{PARA.map(([h, icone, cor, figs]) => <Elo key={h} href={h} className={`motivo ${cor}`}>
  <div><Icone n={icone} /><h3>{pagina(h).menu}</h3><span className="ir" aria-hidden="true"><Seta /></span></div>
  <div className="motivo-figs" aria-hidden="true">{figs.map((n) => <img key={n} src={`/img/m-${n}.webp`} alt="" width={MEDIDAS['t-' + n][0]} height={MEDIDAS['t-' + n][1]} loading="lazy" style={{ '--h': MEDIDAS['t-' + n][1] / 820 } as CSSProperties} />)}</div></Elo>)}</div></div></section>;

/** Até quando pedir para chegar na data. Sai da mesma conta do pagamento. */
export function Datas({ ids, cor }: { ids: string[]; cor: string }) {
  return <section className={`sec ${cor}`}><Borda t="caixa" /><div className="larg"><h2 data-surge>Peça a tempo</h2>
    <dl className="ficha" data-surge>{festas(ids).map((f) => <div key={f.id}><Icone n={f.ate ? 'data' : 'urgente'} /><dt>{f.nome}, {porExtenso(f.dia)}</dt><dd>{f.ate ? `Peça até ${porExtenso(f.ate)}` : 'Só com pedido urgente'}</dd></div>)}</dl>
    <p className="nota" style={{ marginTop: '1rem' }}>Conta 20 dias úteis de produção e {ENTREGA_FOLGA} de entrega. O prazo para o seu CEP aparece na compra.</p></div></section>;
}
const NOMES: Record<string, string> = { '/presente-de-casamento': 'Presente de casamento', '/boneco-casal-personalizado': 'Boneco de casal', '/presente-personalizado-com-foto': 'Mais ideias de presente', '/presente-para-pai': 'Presente para pai', '/presente-para-mae': 'Presente para mãe', '/boneco-familia-personalizado': 'Boneco de família', '/boneco-realista-personalizado': 'Boneco realista', '/topo-de-bolo-personalizado': 'Topo de bolo', '/boneco-pet-personalizado': 'Boneco de pet', '/precos': 'Quanto custa', '/como-funciona': 'Como é feito' };
export const Veja = ({ urls }: { urls: string[] }) => <nav className="acoes" aria-label="Outras ideias" style={{ marginTop: '1.4rem' }}>{urls.map((u) => <Elo key={u} href={u} className="liga">{NOMES[u]}</Elo>)}</nav>;
