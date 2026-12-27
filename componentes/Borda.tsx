import type { CSSProperties, ReactNode } from 'react';

// O bonequinho da marca, em 60 x 120.
const FIGURA = 'M30 2a23 23 0 1 1 0 46a23 23 0 1 1 0-46zM30 53C45 53 52 62 53 78L56 112Q56.5 120 48 120H12Q3.500 120 4 112L7 78C8 62 15 53 30 53Z';
const CHAO = (y: number, h: number) => `M0 ${y + 6}C180 ${y - 5} 330 ${y - 3} 500 ${y + 4}S820 ${y + 9} 980 ${y + 1} 1290 ${y - 5} 1440 ${y + 6}V${h}H0Z`;
const longe = (x: number) => Math.round(Math.abs(x - 720) / 40);
/** Uma peça: a que distância do meio ela está (quem está no meio sobe primeiro) e o desenho. */
type Peca = [number, ReactNode];
const B = (x: number, a: number, h: number, g = 0, mais?: ReactNode): Peca => [longe(x), <g key={x} transform={`translate(${x} ${a - h}) rotate(${g} ${h / 4} ${h}) scale(${h / 120})`}><path d={FIGURA} />{mais}</g>];

const TURMA = [[74, -5], [96, 3], [62, 6], [104, -3], [82, 5], [68, -6], [92, 2], [58, 7], [100, 4], [78, -4]];
const CAIXAS = [[40, 104, 58], [212, 82, 44], [350, 120, 64], [500, 92, 52], [622, 132, 70], [790, 88, 46], [900, 116, 60], [1050, 84, 50], [1168, 126, 66], [1326, 90, 48]];
const BALOES: [number, number, number, string][] = [[24, 128, 48, '?'], [196, 92, 38, ''], [322, 134, 54, '?'], [492, 100, 42, ''], [622, 150, 58, '?'], [806, 96, 40, ''], [928, 130, 50, '?'], [1090, 98, 42, ''], [1216, 140, 54, '?'], [1384, 90, 40, '']];
/** O que passa de uma parte da página para a outra. A emenda nunca é uma linha reta: cada uma conta o que vem a seguir. Altura, chão e, quando há, as peças que sobem de trás dele. */
const FORMAS = {
  // tamanhos: do menor ao maior
  altura: [116, () => <path d={CHAO(103, 116)} />, () => [0, 1, 2].flatMap((k) => [34, 48, 64, 84, 106].map((h, i) => B(18 + k * 480 + [0, 72, 154, 248, 360][i], 110, h)))],
  // a turma toda junta
  gente: [116, () => <path d={CHAO(100, 116)} />, () => Array.from({ length: 31 }, (_, i) => { const [h, g] = TURMA[(i * 7) % 10]; return B(i * 48 - 24, 112, h, g); })],
  // a impressora deitando camada sobre camada
  bico: [132, () => <><path d={CHAO(120, 132)} />{[[0, 1440], [250, 960], [430, 580], [545, 350]].map(([x, w], i) => <rect key={i} className="cam" style={{ '--i': i } as CSSProperties} x={x} y={110 - i * 15} width={w} height={i ? 16 : 26} rx="8" />)}<g className="bico"><path className="bico-m" d="M700 2h40v22l-11 12v8l-9 10-9-10v-8l-11-12z" /><path className="bico-f" d="M700 12h40M700 20h40" /></g></>],
  // a equipe, todos de gravata
  equipe: [112, () => <path d={CHAO(98, 112)} />, () => Array.from({ length: 13 }, (_, i) => B(i * 116 + 2, 106, i % 2 ? 88 : 98, 0, <path className="gravata" d="M26 57h8l3 6-4 5 5 27-8 8-8-8 5-27-4-5z" />))],
  // as caixas que chegam em casa
  caixa: [122, () => <path d={CHAO(108, 122)} />, () => CAIXAS.map(([x, w, h], i): Peca => [longe(x), <g key={x}>{i % 2 === 0 && <g transform={`translate(${x + w / 2 - 21} ${112 - h - 34}) scale(.7)`}><path d={FIGURA} /></g>}<rect x={x} y={112 - h} width={w} height={h + 8} rx="5" />{i % 2 === 0 ? <path d={`M${x + 3} ${113 - h}l-20 -11 5 -8 24 12zM${x + w - 3} ${113 - h}l20 -11 -5 -8 -24 12z`} /> : <rect x={x - 5} y={106 - h} width={w + 10} height="14" rx="4" />}<path className="fita-c" d={`M${x + w / 2} ${114 - h}V120M${x} ${112 - h / 2}h${w}`} /></g>])],
  // as perguntas
  balao: [104, () => <path d={CHAO(92, 104)} />, () => BALOES.map(([x, w, h, t]): Peca => [longe(x), <g key={x}><path d={`M${x + 16} ${84 - h}h${w - 32}a16 16 0 0 1 16 16v${h - 32}a16 16 0 0 1 -16 16h${-(w - 32) * .5}l-15 15v-15h${-((w - 32) * .5 - 15)}a16 16 0 0 1 -16 -16v${32 - h}a16 16 0 0 1 16 -16z`} />{t ? <text x={x + w / 2} y={84 - h / 2 + 12} textAnchor="middle">{t}</text> : <path className="pontinhos" d={`M${x + w / 2 - 14} ${84 - h / 2}h.1M${x + w / 2} ${84 - h / 2}h.1M${x + w / 2 + 14} ${84 - h / 2}h.1`} />}</g>])],
  // o morro com a marca em cima
  morro: [150, () => <path d="M0 146C240 146 430 140 560 124S690 106 726 106 800 108 900 126 1200 146 1440 146V150H0Z" />, () => [[4, <g key="m" transform="translate(676 8) scale(.92)"><path d={FIGURA} /><path className="pinta" d="M6 90Q28 80 54 86L55 101Q28 96 5 106Z" /><g transform="translate(82 60) rotate(180) scale(.61) translate(-20 -100)"><path d="M17 2Q20-2 23 2L28 88Q30 108 27 122H13Q10 108 12 88Z" /><path className="pinta" d="M11 120H29V145C33 160 30 174 20 198 9 176 7 160 11 145Z" /></g></g>]]],
  // o chão onde a turma fica em pé
  chao: [40, () => <path d={CHAO(20, 40)} />],
  // tinta passada com pincel largo
  tinta: [44, () => <path d="M0 26C40 14 70 30 118 20S196 8 250 18 330 30 380 16 470 4 520 14 600 30 656 20 740 6 800 16 880 32 930 20 1010 8 1070 18 1150 32 1210 18 1290 6 1340 16 1400 28 1440 18V44H0Z" />],
  // camadas em onda: a de todo dia
  onda: [74, () => <><path className="o1" d="M0 34C160 4 320 2 480 24S800 62 960 40 1280 2 1440 28V74H0Z" /><path className="o2" d="M0 40C180 62 330 58 500 38S820 12 990 34 1300 66 1440 44V74H0Z" /><path d="M0 62C170 40 320 42 490 56S820 70 980 58 1290 40 1440 56V74H0Z" /></>],
} satisfies Record<string, [number, () => ReactNode, (() => Peca[])?]>;
export type Emenda = keyof typeof FORMAS;
/** As peças sobem em quatro grupos, do meio para as pontas. Um grupo é uma folha só para a placa de vídeo: mexer peça por peça travava a rolagem no celular. */
const ONDA = [[0, 2], [3, 5], [6, 9], [10, 99]];
/** Primeira coisa dentro da seção que chega. A cor é a do piso dela (`--piso`). */
export function Borda({ t }: { t: Emenda }) {
  const [h, chao, pecas] = FORMAS[t] as [number, () => ReactNode, (() => Peca[])?], tela = { viewBox: `0 0 1440 ${h}`, preserveAspectRatio: 'xMidYMax slice' }, todas = pecas?.() ?? [];
  return <div className={`borda b-${t}`} style={{ '--r': h / 1440 } as CSSProperties} data-entra="" aria-hidden="true">
    {ONDA.map(([de, ate]) => { const f = todas.filter(([i]) => i >= de && i <= ate); return f.length > 0 && <svg key={de} className="bb" {...tela} style={{ '--i': Math.round((de + Math.min(ate, 14)) / 2) } as CSSProperties}>{f.map(([, d]) => d)}</svg>; })}
    <svg {...tela}>{chao()}</svg></div>;
}
/** Tinta que escorre da seção de cima para a de baixo. */
export const Escorre = () => <svg className="escorre" viewBox="0 0 1440 90" preserveAspectRatio="xMidYMin slice" data-entra="" aria-hidden="true"><path d="M0 0H1440V22C1424 34 1412 30 1400 24 1386 18 1380 40 1368 40S1354 20 1336 20 1316 62 1300 62 1284 22 1262 20 1226 34 1206 32 1190 16 1170 18 1152 78 1132 78 1116 24 1094 20 1060 30 1040 30 1022 16 1006 18 990 46 974 46 958 20 938 18 912 66 894 66 878 22 856 20 826 34 806 32 790 16 772 18 756 86 736 86 718 24 698 20 668 30 648 30 634 18 618 18 602 54 586 54 570 20 550 18 520 34 502 32 486 16 468 18 452 72 434 72 418 22 396 20 366 32 346 30 332 16 314 18 300 44 284 44 268 20 248 18 222 64 204 64 188 22 166 20 134 34 114 32 98 16 82 18 66 52 50 52 34 24 0 24Z" /></svg>;
