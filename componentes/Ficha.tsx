import { ficha } from '@/lib/ficha';
import { Icone } from './Icone';
/** Dados que Google e IAs entendem. O "<" vira código para nenhum texto fechar a etiqueta. */
export const Ld = ({ dados }: { dados: object }) => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dados).replace(/</g, '\\u003c') }} />;
export function Ficha({ url }: { url: string }) {
  const itens = ficha(url);
  return itens && <dl className="ficha" data-surge>{itens.map(([i, n, v]) => <div key={n}><Icone n={i} /><dt>{n}</dt><dd>{v}</dd></div>)}</dl>;
}
