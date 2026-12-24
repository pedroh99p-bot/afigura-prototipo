'use client';
import { useEffect, useRef, useState } from 'react';
import { Palco } from './Palco';
import { lerEscolha, linkWhats, MENSAGEM_CURTA, mensagem, preco, quem, type Escolha } from '@/lib/loja.mjs';
import { Certo, Mais, Menos, Seta, Voltar, Whats } from './Icones';

const ATALHOS: [string, number, number][] = [['Uma pessoa', 1, 0], ['Casal', 2, 0], ['Família', 3, 0], ['Só o pet', 0, 1], ['Pessoa e pet', 1, 1]];
const ESTILOS = [['cabecao', 'Cabeção', 'Cabeça grande, corpinho pequeno.', 'cabecao-davi'], ['realista', 'Realista', 'Em pé, a partir de 20 cm, sem contar a base.', 'realista-marina']] as const;

export function Configurador({ numero, produtos }: { numero: string; produtos: unknown }) {
  const [e, setE] = useState<Escolha>({ estilo: 'cabecao', pessoas: 1, pets: 0, nome: '' });
  const [passo, setPasso] = useState(1), [volta, setVolta] = useState(false), [aviso, setAviso] = useState(''), [foi, setFoi] = useState(false), [festa, setFesta] = useState(0), [leu, setLeu] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null), lado = useRef<HTMLDivElement>(null), tempo = useRef(0), primeira = useRef(true);

  // lê o endereço uma vez: dá para mandar o link montado para alguém
  useEffect(() => {
    const q = new URLSearchParams(location.search), inicial = lerEscolha(q);
    setE(inicial); setLeu(true);
    if (q.has('pessoas') || q.has('pets')) setPasso(q.get('nome') ? 3 : 2); else if (q.has('estilo')) setPasso(2);
    ['bia', 'marina', 'pipoca'].forEach((n) => { new Image().src = `/img/b-${n}.webp`; });   // os próximos prováveis
    return () => clearTimeout(tempo.current);
  }, []);

  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    const q = new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets) }); if (e.nome.trim()) q.set('nome', e.nome.trim());
    history.replaceState(history.state, '', `/criar?${q}`);
  }, [e]);

  const vai = (n: number) => { clearTimeout(tempo.current); setVolta(n < passo); setPasso(n); setFoi(false); requestAnimationFrame(() => { lado.current?.scrollTo(0, 0); scrollTo({ top: 0, behavior: 'smooth' }); titulo.current?.focus({ preventScroll: true }); }); };
  const estilo = (id: Escolha['estilo']) => {
    if (id === 'realista' && e.pessoas === 0) setE({ ...e, estilo: id, pessoas: 1 }); else setE({ ...e, estilo: id });
    setAviso(''); clearTimeout(tempo.current); tempo.current = window.setTimeout(() => vai(2), 850);   // dá tempo de ver o boneco trocar
  };
  const conta = (pessoas: number, pets: number) => {
    const so = pessoas === 0 && e.estilo === 'realista';
    setAviso(so ? 'O pet sozinho sai no estilo cabeção.' : ''); setE({ ...e, pessoas, pets, estilo: so ? 'cabecao' : e.estilo });
  };
  const nomeEstilo = e.estilo === 'realista' ? 'Realista' : 'Cabeção', v = produtos ? preco(produtos, e.estilo, e.pessoas, e.pets) : null;
  const valor = produtos ? (v === null ? 'sob orçamento' : `a partir de R$ ${v.toLocaleString('pt-BR')}`) : null;
  const linha = [nomeEstilo, quem(e.pessoas, e.pets), valor].filter(Boolean).join(' · ');
  const link = linkWhats(numero, mensagem(e));
  const Conta = ({ nome, n, max, muda }: { nome: string; n: number; max: number; muda: (n: number) => void }) => <div className="conta"><span id={`c-${nome}`}>{nome}</span><div role="group" aria-labelledby={`c-${nome}`}>
    <button aria-label={`Menos: ${nome}`} disabled={n === 0 || e.pessoas + e.pets === 1} onClick={() => muda(n - 1)}><Menos /></button><output aria-live="polite"><b key={n}>{n}</b></output><button aria-label={`Mais: ${nome}`} disabled={n >= max} onClick={() => muda(n + 1)}><Mais /></button></div></div>;

  return <div className="criar">
    {leu ? <Palco escolha={e} festa={festa} rotulo={`Seu boneco: ${nomeEstilo}, ${quem(e.pessoas, e.pets)}${e.nome ? `, com ${e.nome} na base` : ''}`} /> : <div className="criar-palco" />}
    <div className="criar-lado" ref={lado}>
      <div className="progresso">{passo > 1 && <button aria-label="Voltar" onClick={() => vai(passo - 1)}><Voltar /></button>}<ol aria-hidden="true">{[1, 2, 3].map((i) => <li key={i} className={i <= passo ? 'feito' : ''} />)}</ol><span>{passo} de 3</span></div>
      <div key={`${passo}-${foi}`} className={`passo ${volta ? 'volta' : ''}`}>
        {passo === 1 && <><h1 ref={titulo} tabIndex={-1}>Qual estilo?</h1><div className="estilos">{ESTILOS.map(([id, n, d, img]) => <button key={id} className="estilo" aria-pressed={e.estilo === id} onClick={() => estilo(id)}><img src={`/img/${img}-480.webp`} alt="" width="104" height="120" /><span><strong className="t">{n}</strong><span>{d}</span></span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div></>}
        {passo === 2 && <><h1 ref={titulo} tabIndex={-1}>Quem vai na base?</h1><div className="fichas">{ATALHOS.map(([n, a, b]) => <button key={n} aria-pressed={e.pessoas === a && e.pets === b} onClick={() => conta(a, b)}>{n}</button>)}</div>
          <div className="contas">{Conta({ nome: 'Pessoas', n: e.pessoas, max: 4, muda: (n) => conta(n, e.pets) })}{Conta({ nome: 'Pets', n: e.pets, max: 3, muda: (n) => conta(e.pessoas, n) })}</div>
          {aviso && <p className="aviso" role="status">{aviso}</p>}{(e.pessoas === 4 || e.pets === 3) && !aviso && <p className="nota">Tem mais gente? Conta no WhatsApp.</p>}</>}
        {passo === 3 && !foi && <><h1 ref={titulo} tabIndex={-1}>Que nome vai na base?</h1><label className="campo"><span className="sr">Nome na base, até 24 letras</span><input value={e.nome} maxLength={24} placeholder="Um nome ou frase curta" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => setE({ ...e, nome: k.target.value })} /><span aria-hidden="true">{e.nome.length}/24</span></label>
          <dl className="resumo"><div><dt>Estilo</dt><dd>{nomeEstilo}</dd></div><div><dt>Quem vai</dt><dd>{quem(e.pessoas, e.pets)}</dd></div><div><dt>Nome</dt><dd>{e.nome.trim() || 'escolho depois'}</dd></div>{valor && <div><dt>Preço</dt><dd>{valor}</dd></div>}</dl></>}
        {foi && <div className="foi-whats" role="status"><h1 ref={titulo} tabIndex={-1}>Abriu o WhatsApp?</h1><p>Agora é só anexar a foto na conversa. A gente faz a prévia e te mostra por lá.</p><div className="acoes"><button className="liga" onClick={() => setFoi(false)}>Mudar alguma coisa</button></div></div>}
      </div>
    </div>
    <div className="criar-pe">
      {passo === 1 && <><p style={{ margin: 0 }}>Toque em um para continuar. A prévia é grátis.</p><a className="liga" href={linkWhats(numero, MENSAGEM_CURTA)} target="_blank" rel="noopener">Só quero mandar a foto</a></>}
      {passo === 2 && <><button className="botao" onClick={() => vai(3)}>Continuar <Seta /></button><p>{linha}</p></>}
      {passo === 3 && <><a className="botao" href={link} target="_blank" rel="noopener" onClick={() => { setFesta((n) => n + 1); setTimeout(() => setFoi(true), 500); }}><Whats />{foi ? 'Abrir de novo' : 'Mandar a foto no WhatsApp'}</a><p>A prévia é grátis. Você só decide depois de ver.</p></>}
    </div>
  </div>;
}
