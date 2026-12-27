// Vidro de verdade: o miolo deixa passar a cor do que está atrás, e a beirada entorta a imagem como uma lente grossa.
// Não obedece ao "sem transparência" do Windows: muita gente desliga só por desempenho e perderia o vidro. Quem pede mais contraste recebe a chapa lisa.
// Chrome e Android fazem o desvio com um mapa desenhado no formato da peça. No iPhone é um desfoque só e um aro de luz (CSS).
import { useEffect, type RefObject } from 'react';
import { naMedida, naRolagem } from './rolagem';
const SVG = 'http://www.w3.org/2000/svg', FORCA = 84; let serie = 0;
type Navegador = Navigator & { userAgentData?: { brands?: { brand: string }[] }; deviceMemory?: number };
const entorta = () => { const n = navigator as Navegador; return (n.userAgentData?.brands?.some((b) => /Chrom/.test(b.brand)) ?? (/Chrome\//.test(n.userAgent) && !/CriOS/.test(n.userAgent))) && (n.deviceMemory ?? 8) >= 4 && !matchMedia('(prefers-contrast: more)').matches; };
function casa() {
  let s = document.getElementById('lentes'); if (s) return s;
  const n = document.createElementNS(SVG, 'svg'); n.id = 'lentes'; n.setAttribute('width', '0'); n.setAttribute('height', '0'); n.setAttribute('aria-hidden', 'true'); n.style.position = 'absolute'; document.body.append(n); return n;
}
const tela = (w: number, h: number) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function lente(el: HTMLElement, id: string) {
  const { offsetWidth: w, offsetHeight: h } = el.parentElement!; if (!w || !h) return;   // a medida da peça: o miolo ainda está menor na primeira vez
  const r = h / 2, faixa = Math.min(r, 26), forca = Math.min(FORCA, h * 1.3), c = tela(w, h), a = tela(w, h), [g, ga] = [c, a].map((x) => x.getContext('2d', { willReadFrequently: true })!), im = g.createImageData(w, h), ia = ga.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const px = x + .5 - w / 2, py = y + .5 - h / 2, qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), mx = Math.max(qx, 0), my = Math.max(qy, 0), L = Math.hypot(mx, my);
    const t = Math.max(0, Math.min(1, 1 - (L > 0 ? r - L : r) / faixa)), m = 1 - Math.sqrt(1 - t * t), nx = L ? mx / L * Math.sign(px) : 0, ny = L ? my / L * Math.sign(py) : 0, k = (y * w + x) * 4;
    im.data[k] = 127.5 - nx * m * 127; im.data[k + 1] = 127.5 - ny * m * 127; im.data[k + 2] = 128; im.data[k + 3] = 255;
    ia.data[k + 3] = 255 * Math.min(1, Math.max(0, (t - .3) / .42));   // onde a beirada aparece nítida
  }
  g.putImageData(im, 0, 0); ga.putImageData(ia, 0, 0);
  const cor = (n: number, k: number, v: string) => `<feDisplacementMap in="n" in2="m" scale="${forca * k}" xChannelSelector="R" yChannelSelector="G" result="d${n}"/><feColorMatrix in="d${n}" values="${v}" result="c${n}"/>`;
  const f = document.getElementById(id) ?? casa().appendChild(document.createElementNS(SVG, 'filter')); f.id = id;
  for (const [k, v] of Object.entries({ x: 0, y: 0, width: w, height: h, filterUnits: 'userSpaceOnUse', primitiveUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB' })) f.setAttribute(k, String(v));
  f.innerHTML = `<feImage href="${c.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="m"/><feImage href="${a.toDataURL()}" x="0" y="0" width="${w}" height="${h}" result="aro"/><feGaussianBlur in="SourceGraphic" stdDeviation="8.5" result="s"/><feGaussianBlur in="SourceGraphic" stdDeviation=".7" result="n"/>${cor(1, 1.08, '1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0')}${cor(2, 1, '0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0')}${cor(3, .92, '0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0')}<feBlend in="c1" in2="c2" mode="screen" result="rg"/><feBlend in="rg" in2="c3" mode="screen" result="b"/><feComposite in="b" in2="aro" operator="in" result="beira"/><feMerge><feMergeNode in="s"/><feMergeNode in="beira"/></feMerge>`;
  el.style.backdropFilter = `url(#${id}) saturate(1.7)`; el.parentElement!.dataset.lente = '';
}
/** A peça precisa ter `<Vidro />` como primeiro filho. `quando` muda quando a peça volta para a tela. */
export function useVidro(ref: RefObject<HTMLElement | null>, quando: unknown = 0) {
  useEffect(() => {
    const pai = ref.current, el = pai?.querySelector<HTMLElement>(':scope > .v-f'); if (!pai || !el || !entorta()) return;
    const id = `lente-${++serie}`; let t: ReturnType<typeof setTimeout>;
    const faz = () => { clearTimeout(t); t = setTimeout(() => (window.requestIdleCallback ?? ((f: () => void) => f()))(() => { if (el.isConnected) lente(el, id); }, { timeout: 1500 }), 120); }, ro = new ResizeObserver(faz); ro.observe(pai);
    return () => { ro.disconnect(); clearTimeout(t); document.getElementById(id)?.remove(); el.style.backdropFilter = ''; delete pai.dataset.lente; };
  }, [quando]);
}
/** Diz, a cada rolagem, se a peça está sobre uma parte clara ou escura da página. `mede` roda junto com as medidas da página. */
export function sobreClaro(avisa: (claro: (y: number) => boolean, y: number, h: number) => void, mede?: () => void) {
  let faixas: [number, number][] = [];
  const soltaM = naMedida(() => { faixas = [...document.querySelectorAll('main .escuro, main .tijolo:not(.card), main .oliva:not(.card), .rodape')].map((e) => { const b = e.getBoundingClientRect(); return [b.top + scrollY, b.bottom + scrollY]; }); mede?.(); });
  const solta = naRolagem((y, h) => avisa((d) => !faixas.some(([a, b]) => y + d >= a && y + d < b), y, h));
  return () => { solta(); soltaM(); };
}
