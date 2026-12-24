/** Imagem do site em três larguras. As geradas levam a etiqueta "Imagem ilustrativa". */
export function Foto({ nome, alt, sizes = '(min-width: 760px) 45vw, 92vw', selo = true, ja = false, classe }: { nome: string; alt: string; sizes?: string; selo?: boolean; ja?: boolean; classe?: string }) {
  const f = (w: number) => `/img/${nome}-${w}.webp`;
  return <figure className={classe}><img src={f(900)} srcSet={`${f(480)} 480w, ${f(900)} 900w, ${f(1200)} 1200w`} sizes={sizes} width="1200" height="1600" alt={alt} loading={ja ? 'eager' : 'lazy'} fetchPriority={ja ? 'high' : 'auto'} decoding="async" />{selo && <figcaption className="selo">Imagem ilustrativa</figcaption>}</figure>;
}
