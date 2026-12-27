import { MEDIDAS } from '@/lib/modelos';
/** Boneco recortado, já com a base preta. */
export function Figura({ nome, alt, sizes = '(min-width: 900px) 420px, 80vw', ja = false, alto, classe }: { nome: string; alt: string; sizes?: string; alto?: number; ja?: boolean; classe?: string }) {
  const [w, h] = MEDIDAS['r-' + nome];
  return <img className={classe} src={`/img/r-${nome}-900.webp`} srcSet={`/img/r-${nome}-320.webp ${Math.round(w * 320 / h)}w, /img/r-${nome}-480.webp ${Math.round(w * 480 / h)}w, /img/r-${nome}-640.webp ${Math.round(w * 640 / h)}w, /img/r-${nome}-900.webp ${w}w`} sizes={alto ? `${sizes}, ${Math.round(w / h * alto)}px` : sizes} width={w} height={h} alt={alt} loading={ja ? 'eager' : 'lazy'} fetchPriority={ja ? 'high' : 'auto'} decoding="async" />;
}
