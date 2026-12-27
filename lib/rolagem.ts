// Um ouvinte de rolagem só, para a página toda. Quem precisa se inscreve e todos rodam juntos, uma vez por quadro, já com a posição na mão:
// ninguém mede a página no meio da rolagem. As medidas são refeitas só quando a página muda de tamanho.
type Ouve = (y: number, h: number) => void;
const quem = new Set<Ouve>(); let pedido = 0;
const roda = () => { pedido = 0; const y = scrollY, h = innerHeight; quem.forEach((f) => f(y, h)); };
const pede = () => { pedido ||= requestAnimationFrame(roda); };
export function naRolagem(f: Ouve) {
  if (!quem.size) { addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); }
  quem.add(f); f(scrollY, innerHeight);
  return () => { quem.delete(f); if (!quem.size) { removeEventListener('scroll', pede); removeEventListener('resize', pede); cancelAnimationFrame(pedido); pedido = 0; } };
}
/** Chama agora e de novo a cada vez que a página cresce ou encolhe. */
export function naMedida(mede: () => void) { mede(); const ro = new ResizeObserver(() => { mede(); pede(); }); ro.observe(document.body); return () => ro.disconnect(); }
export const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
