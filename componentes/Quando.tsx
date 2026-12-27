'use client';
import { checaDia, diaMinimo, porExtenso, PRODUCAO, type Prazo } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { Certo } from './Icones';

const OPCOES: [Prazo, string, string][] = [['normal', 'prazo', 'Normal'], ['urgente', 'urgente', 'Urgente']];

/** Leva a pessoa até a saída: o botão que resolve a data, ou o próprio campo. */
export const acerta = () => { const e = document.querySelector<HTMLElement>('.troca') ?? document.getElementById('dia'); e?.scrollIntoView({ block: 'center' }); e?.focus(); };

/** Prazo do pedido: normal ou urgente (com taxa), com uma data se a pessoa tiver. Data que não dá nunca passa calada: a tela oferece a saída em um toque. */
export function Quando({ prazo, dia, muda }: { prazo: Prazo; dia: string; muda: (p: Prazo, dia: string) => void }) {
  const cedo = diaMinimo('urgente'), aviso = checaDia(dia, prazo), Troca = ({ p, d, t }: { p: Prazo; d: string; t: string }) => <button type="button" className="troca" onClick={() => muda(p, d)}>{t}</button>;
  return <div className="quando">
    <div className="blocos dois" role="group" aria-label="Prazo">{OPCOES.map(([id, i, t]) => <button key={id} type="button" aria-pressed={prazo === id} onClick={() => muda(id, dia)}>
      <Icone n={i} /><strong className="t">{t}</strong><span><b>{PRODUCAO[id]}</b><br />de produção</span>{id === 'urgente' && <em>Taxa extra</em>}<i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>
    <label className={`campo dia ${dia ? '' : 'vazio'}`}><Icone n="data" /><span>Data desejada</span>
      <input type="date" id="dia" value={dia} min={diaMinimo(prazo)} aria-describedby="dia-aviso" onClick={(e) => { try { e.currentTarget.showPicker(); } catch { /* navegador sem calendário próprio */ } }} onChange={(e) => muda(prazo, e.target.value)} /></label>
    <div id="dia-aviso" className="aviso" aria-live="polite">
      {aviso === 'cedo' && <p className="acerta">A data mais próxima é {porExtenso(cedo)}, com taxa de urgência. <Troca p="urgente" d={cedo} t={`Usar ${porExtenso(cedo)}`} /></p>}
      {aviso === 'so-urgente' && <p className="acerta">Para {porExtenso(dia)}, só com taxa de urgência. <Troca p="urgente" d={dia} t="Pedir com urgência" /></p>}
      {aviso === 'sobra' && <p className="acerta">Essa data cabe no prazo normal, sem taxa. <Troca p="normal" d={dia} t="Mudar para normal" /></p>}
      {!aviso && <p>{prazo === 'urgente' ? 'A taxa a gente confirma no WhatsApp.' : 'Conta a partir do pagamento confirmado.'}</p>}
      {aviso === 'justa' && <p>Essa data a gente confirma no WhatsApp antes de você pagar.</p>}
    </div>
  </div>;
}
