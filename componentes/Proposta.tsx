'use client';
import { useRef, useState } from 'react';
import { visita } from '@/lib/medir';
import { MASCARA, CAMPOS } from '@/lib/pagar.mjs';
import { linkWhats, proposta, trava, type Prazo } from '@/lib/loja.mjs';
import { proximo } from './Campos';
import { Falta } from './Falta';
import { Icone } from './Icone';
import { acerta, Quando } from './Quando';
import { Certo, Seta, Voltar, Whats } from './Icones';

const MOMENTOS: [string, string][] = [['Tempo de casa', 'medalha'], ['Boas-vindas', 'boasvindas'], ['Premiação', 'trofeu'], ['Brinde', 'presente'], ['Outro', 'conversa']];
const QUANTOS = ['Até 5', '6 a 10', '11 a 30', '31 a 100', 'Mais de 100'];
const ITENS: [string, string][] = [['Uniforme', 'uniforme'], ['Nome na base', 'base'], ['Caixa com a marca', 'caixa']];
const TITULOS = ['Para qual momento?', 'Quantas pessoas?', 'O que entra?', 'Qual prazo?', 'Para quem é?'];

/** Formulário de empresa: 5 toques curtos e o WhatsApp abre com tudo escrito. */
export function Proposta({ numero }: { numero: string }) {
  const [passo, setPasso] = useState(0), [volta, setVolta] = useState(false), [momento, setMomento] = useState(''), [quantos, setQuantos] = useState(''), [itens, setItens] = useState(ITENS.map(([n]) => n)), [d, setD] = useState({ empresa: '', nome: '', fone: '' }), [prazo, setPrazo] = useState<Prazo>('normal'), [dia, setDia] = useState(''), [vez, setVez] = useState(0), titulo = useRef<HTMLHeadingElement>(null);
  const vai = (n: number) => { setVolta(n < passo); setPasso(n); requestAnimationFrame(() => titulo.current?.focus({ preventScroll: true })); };
  const falta = [!d.empresa.trim() && 'Coloque o nome da empresa.', !CAMPOS.fone[0](d.fone) && 'Escreva o celular com DDD.'].map((x) => x || undefined), completo = !falta.some(Boolean);
  const leva = () => document.getElementById(falta[0] ? 'pr-empresa' : 'pr-fone')?.focus();
  /** O contato vai para o painel junto com o toque: se a conversa não começar, a loja chama. */
  const anota = () => { fetch('/api/contato', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ onde: 'empresas', nome: d.nome.trim() || d.empresa, fone: d.fone, visita: visita(), resumo: [d.empresa, momento, quantos && `${quantos} pessoas`, itens.join(', '), prazo === 'urgente' ? 'urgente' : ''].filter(Boolean).join(' · ') }) }).catch(() => {}); };
  const campo = (id: 'empresa' | 'nome', i: string, t: string, auto: string) => <label className="campo"><Icone n={i} /><span className="sr">{t}</span><input id={`pr-${id}`} aria-invalid={(vez > 0 && id === 'empresa' && !!falta[0]) || undefined} value={d[id]} maxLength={50} placeholder={t} autoComplete={auto} enterKeyHint="next" onChange={(e) => setD({ ...d, [id]: e.target.value })} /></label>;
  return <div className="proposta" id="proposta">
    <div className="progresso">{passo > 0 && <button aria-label="Voltar" onClick={() => vai(passo - 1)}><Voltar /></button>}<ol aria-hidden="true">{TITULOS.map((t, i) => <li key={t} className={i <= passo ? 'feito' : ''} />)}</ol><span>{passo + 1} de 5</span></div>
    <div key={passo} className={`passo ${volta ? 'recua' : ''}`} onKeyDown={proximo}><h2 ref={titulo} tabIndex={-1}>{TITULOS[passo]}</h2>
      {passo === 0 && <div className="blocos">{MOMENTOS.map(([n, i]) => <button key={n} aria-pressed={momento === n} onClick={() => { setMomento(n); vai(1); }}><Icone n={i} />{n}</button>)}</div>}
      {passo === 1 && <div className="fichas">{QUANTOS.map((n) => <button key={n} aria-pressed={quantos === n} onClick={() => { setQuantos(n); vai(2); }}>{n}</button>)}</div>}
      {passo === 2 && <><div className="blocos">{ITENS.map(([n, i]) => <button key={n} aria-pressed={itens.includes(n)} onClick={() => setItens(itens.includes(n) ? itens.filter((x) => x !== n) : ITENS.map(([x]) => x).filter((x) => x === n || itens.includes(x)))}><Icone n={i} />{n}<i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div><button className="botao impresso" onClick={() => vai(3)}>Continuar <Seta /></button></>}
      {passo === 3 && <><Quando prazo={prazo} dia={dia} muda={(p, d) => { setPrazo(p); setDia(d); }} /><button className="botao impresso" onClick={() => trava(dia, prazo) ? acerta() : vai(4)}>{trava(dia, prazo) ? 'Ajustar a data' : <>Continuar <Seta /></>}</button></>}
      {passo === 4 && <>{campo('empresa', 'empresa', 'Nome da empresa', 'organization')}{campo('nome', 'pessoa', 'Seu nome', 'name')}<label className="campo"><span className="zap-i"><Whats /></span><span className="sr">WhatsApp com DDD</span><input id="pr-fone" type="tel" aria-invalid={(vez > 0 && !!falta[1]) || undefined} value={d.fone} placeholder="WhatsApp com DDD" autoComplete="tel-national" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(e) => setD({ ...d, fone: MASCARA.fone(e.target.value) })} /></label>
        {vez > 0 && <Falta textos={falta} vez={vez} leva={leva} />}
        {completo ? <a className="botao zap-b" href={linkWhats(numero, proposta({ momento, quantos, itens, prazo, dia, ...d }))} target="_blank" rel="noopener" onClick={anota}><Whats />Pedir proposta</a> : <button type="button" className="botao zap-b" onClick={() => setVez(vez + 1)}><Whats />Pedir proposta</button>}
        <p className="nota">O contato é só para esta proposta. Cada pessoa precisa autorizar o uso da foto.</p></>}
    </div></div>;
}
