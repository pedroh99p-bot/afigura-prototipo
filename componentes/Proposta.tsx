'use client';
import { useRef, useState } from 'react';
import { linkWhats, proposta, trava, type Prazo } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { acerta, Quando } from './Quando';
import { Certo, Seta, Voltar, Whats } from './Icones';

const MOMENTOS: [string, string][] = [['Tempo de casa', 'medalha'], ['Boas-vindas', 'boasvindas'], ['Premiação', 'trofeu'], ['Brinde', 'presente'], ['Outro', 'conversa']];
const QUANTOS = ['Até 5', '6 a 10', '11 a 30', '31 a 100', 'Mais de 100'];
const ITENS: [string, string][] = [['Uniforme', 'uniforme'], ['Nome na base', 'base'], ['Caixa com a marca', 'caixa']];
const TITULOS = ['Para qual momento?', 'Quantas pessoas?', 'O que entra?', 'Qual prazo?', 'Para quem é?'];

/** Formulário de empresa: 5 toques curtos e o WhatsApp abre com tudo escrito. */
export function Proposta({ numero }: { numero: string }) {
  const [passo, setPasso] = useState(0), [volta, setVolta] = useState(false), [momento, setMomento] = useState(''), [quantos, setQuantos] = useState(''), [itens, setItens] = useState(ITENS.map(([n]) => n)), [d, setD] = useState({ empresa: '', nome: '' }), [prazo, setPrazo] = useState<Prazo>('normal'), [dia, setDia] = useState(''), titulo = useRef<HTMLHeadingElement>(null);
  const vai = (n: number) => { setVolta(n < passo); setPasso(n); requestAnimationFrame(() => titulo.current?.focus({ preventScroll: true })); };
  const campo = (id: keyof typeof d, i: string, t: string, auto: string) => <label className="campo"><Icone n={i} /><span className="sr">{t}</span><input value={d[id]} maxLength={50} placeholder={t} autoComplete={auto} onChange={(e) => setD({ ...d, [id]: e.target.value })} /></label>;
  return <div className="proposta" id="proposta">
    <div className="progresso">{passo > 0 && <button aria-label="Voltar" onClick={() => vai(passo - 1)}><Voltar /></button>}<ol aria-hidden="true">{TITULOS.map((t, i) => <li key={t} className={i <= passo ? 'feito' : ''} />)}</ol><span>{passo + 1} de 5</span></div>
    <div key={passo} className={`passo ${volta ? 'volta' : ''}`}><h2 ref={titulo} tabIndex={-1}>{TITULOS[passo]}</h2>
      {passo === 0 && <div className="blocos">{MOMENTOS.map(([n, i]) => <button key={n} aria-pressed={momento === n} onClick={() => { setMomento(n); vai(1); }}><Icone n={i} />{n}</button>)}</div>}
      {passo === 1 && <div className="fichas">{QUANTOS.map((n) => <button key={n} aria-pressed={quantos === n} onClick={() => { setQuantos(n); vai(2); }}>{n}</button>)}</div>}
      {passo === 2 && <><div className="blocos">{ITENS.map(([n, i]) => <button key={n} aria-pressed={itens.includes(n)} onClick={() => setItens(itens.includes(n) ? itens.filter((x) => x !== n) : ITENS.map(([x]) => x).filter((x) => x === n || itens.includes(x)))}><Icone n={i} />{n}<i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div><button className="botao impresso" onClick={() => vai(3)}>Continuar <Seta /></button></>}
      {passo === 3 && <><Quando prazo={prazo} dia={dia} muda={(p, d) => { setPrazo(p); setDia(d); }} /><button className="botao impresso" onClick={() => trava(dia, prazo) ? acerta() : vai(4)}>{trava(dia, prazo) ? 'Ajustar a data' : <>Continuar <Seta /></>}</button></>}
      {passo === 4 && <>{campo('empresa', 'empresa', 'Nome da empresa', 'organization')}{campo('nome', 'pessoa', 'Seu nome', 'name')}
        {d.empresa.trim() ? <a className="botao impresso" href={linkWhats(numero, proposta({ momento, quantos, itens, prazo, dia, ...d }))} target="_blank" rel="noopener"><Whats />Pedir proposta</a> : <button className="botao impresso" disabled><Whats />Pedir proposta</button>}
        <p className="nota">Cada pessoa precisa autorizar o uso da foto.</p></>}
    </div></div>;
}
