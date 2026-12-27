'use client';
import { checaDia, diaMinimo, porExtenso, PRODUCAO, type Prazo } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { Certo } from './Icones';

const OPCOES: [Prazo, string, string][] = [['normal', 'prazo', 'Normal'], ['urgente', 'urgente', 'Urgente']];

/** Leva a pessoa até a saída: o botão que resolve a data, ou o próprio campo. */
export const acerta = () => { const e = document.querySelector<HTMLElement>('.troca') ?? document.getElementById('dia'); e?.scrollIntoView({ block: 'center' }); e?.focus(); };

/** Prazo do pedido: normal ou urgente, com uma data se a pessoa tiver. Data que não dá nunca passa calada: a tela oferece a saída em um toque.
 * `taxa`: quanto o urgente soma na compra pelo site. Sem ela (empresas), o valor sai na proposta. */
export function Quando({ prazo, dia, taxa, muda }: { prazo: Prazo; dia: string; taxa?: number; muda: (p: Prazo, dia: string) => void }) {
  const mais = taxa ? `+ R$ ${taxa.toLocaleString('pt-BR')}` : '', cedo = diaMinimo('urgente'), aviso = checaDia(dia, prazo), Troca = ({ p, d, t }: { p: Prazo; d: string; t: string }) => <button type="button" className="troca" onClick={() => muda(p, d)}>{t}</button>;
  return <div className="quando">
    <div className="blocos dois" role="group" aria-label="Prazo">{OPCOES.map(([id, i, t]) => <button key={id} type="button" aria-pressed={prazo === id} onClick={() => muda(id, dia)}>
      <Icone n={i} /><strong className="t">{t}</strong><span><b>{PRODUCAO[id]}</b><br />de produção</span>{id === 'urgente' && <em>{mais || 'Taxa extra'}</em>}<i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>
    {prazo === 'urgente' && !!mais && <p className="fila" role="status"><Icone n="urgente" /><span><b>{mais} e o seu passa na frente.</b> Pronto em {PRODUCAO.urgente}, mais a entrega.</span></p>}
    <label className={`campo dia ${dia ? '' : 'vazio'}`}><Icone n="data" /><span>Data desejada</span>
      <input type="date" id="dia" value={dia} min={diaMinimo(prazo)} aria-describedby="dia-aviso" onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* navegador sem calendário próprio */ } }} onChange={(e) => muda(prazo, e.target.value)} /></label>
    <div id="dia-aviso" className="aviso" aria-live="polite">
      {aviso === 'cedo' && <p className="acerta">A data mais próxima é {porExtenso(cedo)}, no urgente{mais ? ` (${mais})` : ', com taxa'}. <Troca p="urgente" d={cedo} t={`Usar ${porExtenso(cedo)}`} /></p>}
      {aviso === 'so-urgente' && <p className="acerta">Para {porExtenso(dia)}, só no urgente{mais ? ` (${mais})` : ', com taxa'}. <Troca p="urgente" d={dia} t="Pedir urgente" /></p>}
      {aviso === 'sobra' && <p className="acerta">Essa data cabe no prazo normal, sem taxa. <Troca p="normal" d={dia} t="Mudar para normal" /></p>}
      {!aviso && <p>{prazo === 'normal' || mais ? 'Conta a partir do pagamento confirmado.' : 'A taxa a gente confirma no WhatsApp.'}</p>}
      {aviso === 'justa' && (mais ? <p className="acerta">Para garantir {porExtenso(dia)}, só no urgente ({mais}). <Troca p="urgente" d={dia} t="Pedir urgente" /></p> : <p>Essa data a gente confirma no WhatsApp antes de você pagar.</p>)}
    </div>
  </div>;
}
