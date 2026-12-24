'use client';
import { useEffect, useRef, useState } from 'react';
import { Palco } from './Palco';
import { ESTILOS, lerEscolha, linkWhats, mensagem, pedido, preco, quem, type Escolha } from '@/lib/loja.mjs';
import { desde, MODELOS } from '@/lib/modelos';
import { Certo, Mais, Menos, Seta, Voltar, Whats } from './Icones';

const ATALHOS: [string, number, number][] = [['Uma pessoa', 1, 0], ['Casal', 2, 0], ['Família', 3, 0], ['Só o pet', 0, 1], ['Pessoa e pet', 1, 1]];

export function Configurador({ numero, produtos }: { numero: string; produtos: unknown }) {
  const [e, setE] = useState<Escolha>({ estilo: 'toyart', pessoas: 1, pets: 0, nome: '' });
  const [passo, setPasso] = useState(1), [volta, setVolta] = useState(false), [aviso, setAviso] = useState(''), [quando, setQuando] = useState(''), [foi, setFoi] = useState(false), [festa, setFesta] = useState(0), [leu, setLeu] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null), lado = useRef<HTMLDivElement>(null), tempo = useRef(0), queria = useRef(false), primeira = useRef(true);

  // lê o endereço uma vez: dá para mandar o link montado para alguém
  useEffect(() => {
    const q = new URLSearchParams(location.search), inicial = lerEscolha(q);
    setE(inicial); setLeu(true);
    if (/^[123]$/.test(q.get('passo') ?? '')) setPasso(+q.get('passo')!); else if (q.has('pessoas') || q.has('pets')) setPasso(q.get('nome') ? 3 : 2); else if (q.has('estilo')) setPasso(2);
    ['davi', 'marina', 't-caramelo'].forEach((n) => { new Image().src = `/img/b-${n}.webp`; });   // os próximos prováveis
    return () => clearTimeout(tempo.current);
  }, []);

  const endereco = (n: number) => { const q = new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets) }); if (e.nome.trim()) q.set('nome', e.nome.trim()); q.set('passo', String(n)); return `/criar?${q}`; };
  // o "voltar" do celular volta um passo, não sai da página
  useEffect(() => { const f = () => { clearTimeout(tempo.current); const n = +(new URLSearchParams(location.search).get('passo') ?? 1); if (location.pathname === '/criar') { setVolta(true); setPasso(n); setFoi(false); } }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    history.replaceState(history.state, '', endereco(passo));
  }, [e]);

  const vai = (n: number) => { clearTimeout(tempo.current); if (n > passo) { history.replaceState(history.state, '', endereco(passo)); history.pushState(null, '', endereco(n)); } else history.replaceState(history.state, '', endereco(n)); setVolta(n < passo); setPasso(n); setFoi(false); requestAnimationFrame(() => { lado.current?.scrollTo(0, 0); scrollTo({ top: 0, behavior: 'smooth' }); titulo.current?.focus({ preventScroll: true }); }); };
  const vaiAgora = useRef(vai); vaiAgora.current = vai;   // o tempo espera o boneco trocar; quando acaba, vale a escolha nova
  const estilo = (id: Escolha['estilo']) => {
    queria.current = false;
    if (id === 'realista' && e.pessoas === 0) setE({ ...e, estilo: id, pessoas: 1 }); else setE({ ...e, estilo: id });
    setAviso(''); clearTimeout(tempo.current); tempo.current = window.setTimeout(() => vaiAgora.current(2), 850);   // dá tempo de ver o boneco trocar
  };
  const conta = (pessoas: number, pets: number) => {
    const so = pessoas === 0 && (e.estilo === 'realista' || queria.current), volta = pessoas > 0 && queria.current;   // quem escolheu o realista volta para ele assim que entra uma pessoa
    queria.current = so;
    setAviso(so ? 'Sozinho, o pet sai em Toy Art ou caricatura.' : ''); setE({ ...e, pessoas, pets, estilo: so ? 'toyart' : volta ? 'realista' : e.estilo });
  };
  const nomeEstilo = ESTILOS[e.estilo], v = produtos ? preco(produtos, e.estilo, e.pessoas, e.pets) : null;
  const valor = produtos ? (v === null ? 'sob orçamento' : `a partir de R$ ${v.toLocaleString('pt-BR')}`) : null;
  const linha = [nomeEstilo, quem(e.pessoas, e.pets), valor].filter(Boolean).join(' · ');
  const link = linkWhats(numero, mensagem({ ...e, quando }));
  const Conta = ({ nome, n, max, muda }: { nome: string; n: number; max: number; muda: (n: number) => void }) => <div className="conta"><span id={`c-${nome}`}>{nome}</span><div role="group" aria-labelledby={`c-${nome}`}>
    <button aria-label={`Menos: ${nome}`} disabled={n === 0 || e.pessoas + e.pets === 1} onClick={() => muda(n - 1)}><Menos /></button><output aria-live="polite"><b key={n}>{n}</b></output><button aria-label={`Mais: ${nome}`} disabled={n >= max} onClick={() => muda(n + 1)}><Mais /></button></div></div>;

  return <div className={`criar no-${passo}`}>
    {leu ? <Palco escolha={e} festa={festa} rotulo={`Seu boneco: ${nomeEstilo}, ${quem(e.pessoas, e.pets)}${e.nome ? `, com ${e.nome} na base` : ''}`} /> : <div className="criar-palco" />}
    <div className="criar-lado" ref={lado}>
      <div className="progresso">{passo > 1 && <button aria-label="Voltar" onClick={() => vai(passo - 1)}><Voltar /></button>}<ol aria-hidden="true">{[1, 2, 3].map((i) => <li key={i} className={i <= passo ? 'feito' : ''} />)}</ol><span>{passo} de 3</span></div>
      <div key={`${passo}-${foi}`} className={`passo ${volta ? 'volta' : ''}`}>
        {passo === 1 && <><h1 ref={titulo} tabIndex={-1}>Qual modelo?</h1><div className="estilos">{MODELOS.slice(0, 3).map(({ id, nome: n, texto: d, curto, figura, cor }) => <button key={id} className="estilo" aria-pressed={e.estilo === id} onClick={() => estilo(id as Escolha['estilo'])}><img className={cor} src={`/img/r-${figura}-480.webp`} alt="" width="104" height="120" /><span><strong className="t">{n}</strong><span className="longo">{d}</span><span className="curto">{curto}</span>{!!produtos && <span className="estilo-preco">a partir de <b>{desde(id)}</b></span>}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div></>}
        {passo === 2 && <><h1 ref={titulo} tabIndex={-1}>Quem vai na base?</h1>{aviso && <p className="aviso" role="status">{aviso}</p>}<div className="fichas">{ATALHOS.map(([n, a, b]) => <button key={n} aria-pressed={e.pessoas === a && e.pets === b} onClick={() => conta(a, b)}>{n}</button>)}</div>
          <div className="contas">{Conta({ nome: 'Pessoas', n: e.pessoas, max: 4, muda: (n) => conta(n, e.pets) })}{Conta({ nome: 'Pets', n: e.pets, max: 3, muda: (n) => conta(e.pessoas, n) })}</div>
          {(e.pessoas === 4 || e.pets === 3) && !aviso && <p className="nota">Tem mais gente? Conta no WhatsApp.</p>}</>}
        {passo === 3 && !foi && <><h1 ref={titulo} tabIndex={-1}>Que nome vai na base?</h1><label className="campo"><span className="sr">Nome na base, até 24 letras</span><input value={e.nome} maxLength={24} placeholder="Um nome ou frase curta" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => setE({ ...e, nome: k.target.value })} /><span aria-hidden="true">{e.nome.length}/24</span></label>
          <label className="campo"><span className="sr">Para quando, se tiver data</span><input value={quando} maxLength={40} placeholder="Para quando? (se tiver data)" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => setQuando(k.target.value)} /></label>
          <dl className="resumo"><div><dt>Modelo</dt><dd>{nomeEstilo}</dd></div><div><dt>Quem vai</dt><dd>{quem(e.pessoas, e.pets)}</dd></div><div><dt>Nome</dt><dd>{e.nome.trim() || 'escolho depois'}</dd></div>{valor && <div><dt>Preço</dt><dd>{valor}</dd></div>}</dl></>}
        {foi && <div className="foi-whats" role="status"><h1 ref={titulo} tabIndex={-1}>Abriu o WhatsApp?</h1><p>Agora é só anexar a foto na conversa. A gente responde com o valor final e o prazo.</p><div className="acoes"><button className="liga" onClick={() => setFoi(false)}>Mudar alguma coisa</button></div></div>}
      </div>
    </div>
    <div className="criar-pe">
      {passo === 1 && <><p style={{ margin: 0 }}>Toque em um para continuar.</p><a className="liga" href={linkWhats(numero, pedido([], 'montar'))} target="_blank" rel="noopener">Prefiro só mandar a foto</a></>}
      {passo === 2 && <><button className="botao" onClick={() => vai(3)}>Continuar <Seta /></button><p>{linha}</p></>}
      {passo === 3 && <><a className="botao" href={link} target="_blank" rel="noopener" onClick={() => { setFesta((n) => n + 1); setTimeout(() => setFoi(true), 500); }}><Whats />{foi ? 'Abrir de novo' : 'Pedir orçamento no WhatsApp'}</a><p>Manda a foto e recebe o valor final e o prazo.</p></>}
    </div>
  </div>;
}
