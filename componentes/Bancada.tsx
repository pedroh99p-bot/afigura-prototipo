import { lista } from '@/lib/midias';
import { Borda } from './Borda';
/** Fotos e vídeos de verdade, postos pela aba Fotos do painel. Com menos de três, a seção não existe. */
export function Bancada() {
  const m = lista(true).slice(0, 9); if (m.length < 3) return null;
  return <section className="sec" id="bancada"><Borda t="onda" /><div className="larg"><h2 data-surge>Da nossa bancada</h2><div className={`bancada b-${Math.min(m.length, 5)}`}>{m.map((x) => <figure key={x.id} data-surge>
    {x.tipo === 'video' ? <video src={`/midia/${x.id}.mp4`} poster={`/midia/${x.id}.jpg`} width={x.largura} height={x.altura} controls playsInline preload="none" aria-label={x.legenda || 'Vídeo da nossa bancada'} /> : <img src={`/midia/${x.id}.jpg`} alt={x.legenda || 'Boneco feito na nossa bancada'} width={x.largura} height={x.altura} loading="lazy" decoding="async" />}
    {x.legenda && <figcaption>{x.legenda}</figcaption>}</figure>)}</div></div></section>;
}
