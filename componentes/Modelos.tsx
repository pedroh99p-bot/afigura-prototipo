import type { CSSProperties } from 'react';
import { comCupom, dinheiro } from '@/lib/pagar.mjs';
import { MODELOS, precoDe } from '@/lib/modelos';
import { Figura } from './Figura';
import { Elo } from './Passagem';

const TRACO: Record<string, string> = { toyart: 'Cabeção e olho redondo.', caricatura: 'Exagera o sorriso e o jeito.', realista: 'Proporção de verdade.', pet: 'Com a coleira e o nome dele.' };
const PEQUENO = 'M30 2a28 28 0 1 1 0 56a28 28 0 1 1 0-56zM30 61C45 61 50 68 51 80L54 108Q54.500 116 46 116H14Q5.500 116 6 108L9 80C10 68 15 61 30 61Z';
const ALTO = 'M30 2a13 13 0 1 1 0 26a13 13 0 1 1 0-26zM18 32H42Q49 32 50 40L53 76Q53 81 48 81H44L43 172Q43 176 39 176H33L30 110 27 176H21Q17 176 17 172L16 81H12Q7 81 7 76L10 40Q11 32 18 32Z';
const GARRAFA = 'M22 5h16v13c0 9 16 14 16 30v118c0 7-4 11-10 11H16c-6 0-10-4-10-11V48c0-16 16-21 16-30zM7 82h46M7 126h46';
const CACHORRO = 'M14 8C24 0 46 0 54 9L62 14Q68 20 62 30L57 34C60 48 66 58 66 78V98Q66 104 60 104H12Q4 104 6 96C8 70 14 56 13 38Q2 34 6 20Z';
/** Os três tamanhos de relance: o boneco de 12 cm, a garrafinha de água e o de 20 cm. O do modelo fica aceso. */
const Medida = ({ id }: { id: string }) => { const alto = id === 'realista'; return <div className="medida" role="img" aria-label={alto ? 'Tem 20 cm ou mais, mais alto que uma garrafinha de 500 ml' : 'Tem 12 cm, um pouco mais da metade de uma garrafinha de 500 ml'}>
  <span className={alto ? '' : 'on'}><svg viewBox={id === 'pet' ? '0 0 72 106' : '0 0 60 118'} style={{ '--h': '34px' } as CSSProperties}><path d={id === 'pet' ? CACHORRO : PEQUENO} /></svg>12 cm</span>
  <span><svg className="g" viewBox="0 0 60 182" style={{ '--h': '54px' } as CSSProperties}><path d={GARRAFA} /></svg>500 ml</span>
  <span className={alto ? 'on' : ''}><svg viewBox="0 0 60 178" style={{ '--h': '58px' } as CSSProperties}><path d={ALTO} /></svg>20 cm+</span></div>; };
const Reais = ({ v }: { v: number }) => { const [a, b] = v.toFixed(2).split('.'); return <><small>R$</small><span>{a}{b !== '00' && <sup>,{b}</sup>}</span></>; };
/** Os quatro modelos. Em cada um, o boneco, o tamanho e o preço. `escolhido`: o mais vendido de verdade, que vem do painel; sem vendas para contar, a etiqueta é a preferência da loja. */
export const Modelos = ({ precos, parcelas = 1, escolhido = '' }: { precos: boolean; parcelas?: number; escolhido?: string }) => <div className="grade">{MODELOS.map((m, i) => {
  const pet = m.id === 'pet', v = precos ? pet ? precoDe('toyart', 0, 1) : precoDe(m.id) : null, fita = escolhido ? (m.id === escolhido ? 'O mais escolhido' : '') : m.id === 'toyart' ? 'Favorito da casa' : '', vezes = (n: number) => <>{parcelas}x de {dinheiro(Math.round(n / parcelas * 100) / 100)} <span className="junto">sem juros</span></>;
  return <article key={m.id} className={`card ${m.cor} c-${m.id}`} data-entra style={{ '--i': i } as CSSProperties}>
    {fita && <span className="fita"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.500l2.900 6.200 6.800.8-5 4.700 1.300 6.700-6-3.300-6 3.300 1.300-6.700-5-4.700 6.800-.8z" /></svg>{fita}</span>}
    <Elo href={m.href} className="vitrine" tabIndex={-1} aria-hidden="true"><Figura nome={m.figura} alt="" sizes="(min-width: 1100px) 260px, 40vw" classe="fig" /></Elo>
    <div className="info"><h3><Elo href={m.href}>{m.nome}</Elo></h3><p className="traco">{TRACO[m.id]}</p>
      <Medida id={m.id} />
      {v !== null && <><span className="de">a partir de<s className="com10">R$ {v}</s></span><span className="valor t sem10"><Reais v={v} /></span><span className="valor t com10"><Reais v={comCupom(v)} /></span>{parcelas > 1 && <span className="vezes"><span className="sem10">{vezes(v)}</span><span className="com10">{vezes(comCupom(v))}</span></span>}</>}
      <Elo className="botao" href={pet ? '/criar?pessoas=0&pets=1' : `/criar?estilo=${m.id}`} aria-label={`Montar: ${m.nome}`}>Montar</Elo></div>
  </article>; })}</div>;
