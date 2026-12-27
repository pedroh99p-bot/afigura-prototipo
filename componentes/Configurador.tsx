'use client';
import { useEffect, useRef, useState } from 'react';
import { Palco } from './Palco';
import { compra, dinheiro } from '@/lib/pagar.mjs';
import { ESTILOS, lerEscolha, linkWhats, mensagem, OCASIOES, pedido, preco, quem, trava, type Escolha, type Prazo } from '@/lib/loja.mjs';
import { desde, MODELOS } from '@/lib/modelos';
import { BotaoAjuda } from './Ajudante';
import { Icone } from './Icone';
import { Certo, Mais, Menos, Seta, Voltar, Whats } from './Icones';
import { Elo } from './Passagem';
import { acerta, Quando } from './Quando';

const ATALHOS: [string, string, number, number][] = [['Uma pessoa', 'pessoa', 1, 0], ['Casal', 'casal', 2, 0], ['Família', 'familia', 3, 0], ['Pessoa e pet', 'pessoapet', 1, 1], ['Só o pet', 'pet', 0, 1]];
const atalho = (e: Escolha) => ATALHOS.findIndex(([, , a, b]) => e.pessoas === a && e.pets === b);

/** Montador em 4 passos curtos: quem vai, qual modelo, nome na base e prazo. O preço fica sempre no rodapé. Com `loja`, o pedido normal é pago no site; o que precisa de orçamento vai para o WhatsApp. */
export function Configurador({ numero, produtos, loja }: { numero: string; produtos: unknown; loja: { frete: number | null; parcelas_sem_juros: number } | null }) {
  const [e, setE] = useState<Escolha>({ estilo: 'toyart', pessoas: 1, pets: 0, nome: '', ocasiao: '' });
  const [passo, setPasso] = useState(1), [volta, setVolta] = useState(false), [prazo, setPrazo] = useState<Prazo>('normal'), [dia, setDia] = useState(''), [cidade, setCidade] = useState(''), [foi, setFoi] = useState(false), [festa, setFesta] = useState(0), [leu, setLeu] = useState(false), [conta, setConta] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null), lado = useRef<HTMLDivElement>(null), primeira = useRef(true);

  // lê o endereço uma vez: quem já escolheu na página anterior pula etapa
  useEffect(() => {
    const q = new URLSearchParams(location.search), inicial = lerEscolha(q), temQuem = q.has('pessoas') || q.has('pets');
    setE(inicial); setLeu(true); setConta(atalho(inicial) < 0 || inicial.pessoas === 3);
    if (q.get('prazo') === 'urgente') setPrazo('urgente');
    if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('dia') ?? '')) setDia(q.get('dia')!);
    if (/^[1234]$/.test(q.get('passo') ?? '')) setPasso(+q.get('passo')!); else if (temQuem) setPasso(q.has('estilo') ? 3 : 2);
    ['b-t-dandara', 'b-t-rafa', 'b-t-menino', 'b-t-caua', 'r-bia-toyart-480', 'r-bia-caricatura-480', 'r-bia-realista-480'].forEach((n) => { new Image().src = `/img/${n}.webp`; });   // os próximos prováveis
  }, []);

  const endereco = (n: number) => { const q = new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets) }); if (e.nome.trim()) q.set('nome', e.nome.trim()); if (e.ocasiao) q.set('ocasiao', e.ocasiao); if (prazo === 'urgente') q.set('prazo', prazo); q.set('passo', String(n)); return `/criar?${q}`; };
  // o "voltar" do celular volta um passo, não sai da página
  useEffect(() => { const f = () => { const n = +(new URLSearchParams(location.search).get('passo') ?? 1); if (location.pathname === '/criar') { setVolta(true); setPasso(n); setFoi(false); } }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    const t = setTimeout(() => history.replaceState(history.state, '', endereco(passo)), 500);   // espera parar de mexer: gravar a cada letra trava o celular
    return () => clearTimeout(t);
  }, [e, prazo]);

  const vai = (n: number) => { if (n > passo) { history.replaceState(history.state, '', endereco(passo)); history.pushState(null, '', endereco(n)); } else history.replaceState(history.state, '', endereco(n)); setVolta(n < passo); setPasso(n); setFoi(false); requestAnimationFrame(() => { lado.current?.scrollTo(0, 0); scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }); }); };
  const turma = (pessoas: number, pets: number) => setE({ ...e, pessoas, pets, estilo: pessoas === 0 && e.estilo === 'realista' ? 'toyart' : e.estilo });   // o realista não existe só com pet
  const nomeEstilo = ESTILOS[e.estilo], v = produtos ? preco(produtos, e.estilo, e.pessoas, e.pets) : null, valor = v === null ? '' : `R$ ${v.toLocaleString('pt-BR')}`, qual = atalho(e);
  const link = linkWhats(numero, mensagem({ ...e, prazo, dia, cidade, valor: valor && `a partir de ${valor}${prazo === 'urgente' ? ' + taxa de urgência' : ''}` }));
  const direta = loja && !trava(dia, prazo) ? compra(produtos, loja, { ...e, dia, prazo }) : null;   // null: só com orçamento
  const pagar = `/pagar?${new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), ...(e.nome.trim() && { nome: e.nome.trim() }), ...(e.ocasiao && { ocasiao: e.ocasiao }), ...(dia && { dia }) })}`;
  const Conta = ({ nome, n, max, muda }: { nome: string; n: number; max: number; muda: (n: number) => void }) => <div className="conta"><span id={`c-${nome}`}>{nome}</span><div role="group" aria-labelledby={`c-${nome}`}>
    <button aria-label={`Menos: ${nome}`} disabled={n === 0 || e.pessoas + e.pets === 1} onClick={() => muda(n - 1)}><Menos /></button><output aria-live="polite"><b key={n}>{n}</b></output><button aria-label={`Mais: ${nome}`} disabled={n >= max} onClick={() => muda(n + 1)}><Mais /></button></div></div>;
  const Campo = ({ n, i, t, valor: x, muda }: { n: string; i: string; t: string; valor: string; muda: (v: string) => void }) => <label className="campo"><Icone n={i} /><span className="sr">{n}</span><input value={x} maxLength={40} placeholder={t} autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => muda(k.target.value)} /></label>;

  return <div className={`criar no-${passo}`}>
    {leu ? <Palco escolha={e} festa={festa} rotulo={`Seu boneco: ${nomeEstilo}, ${quem(e.pessoas, e.pets)}${e.nome ? `, com ${e.nome} na base` : ''}`} /> : <div className="criar-palco" />}
    <div className="criar-lado" ref={lado}>
      <div className="progresso">{passo > 1 && <button aria-label="Voltar" onClick={() => vai(passo - 1)}><Voltar /></button>}<ol aria-hidden="true">{[1, 2, 3, 4].map((i) => <li key={i} className={i <= passo ? 'feito' : ''} />)}</ol><span>{passo} de 4</span>{loja && <a className="ajuda-curto" href={link} target="_blank" rel="noopener" aria-label="Falar no WhatsApp"><Whats /></a>}<BotaoAjuda curto /></div>
      <div key={`${passo}-${foi}`} className={`passo ${volta ? 'volta' : ''}`}>
        {passo === 1 && <><h1 ref={titulo} tabIndex={-1}>Quem vira boneco?</h1>{e.ocasiao && <p className="ocasiao"><Icone n="presente" />{OCASIOES[e.ocasiao]}</p>}
          <div className="blocos">{ATALHOS.map(([n, i, a, b], k) => <button key={n} aria-pressed={k === qual || (k === 2 && qual < 0)} onClick={() => { turma(a, b); setConta(k === 2); }}><Icone n={i} />{n}</button>)}<Elo href="/empresas"><Icone n="empresa" />Empresa</Elo></div>
          {conta && <div className="contas">{Conta({ nome: 'Pessoas', n: e.pessoas, max: 4, muda: (n) => turma(n, e.pets) })}{Conta({ nome: 'Pets', n: e.pets, max: 3, muda: (n) => turma(e.pessoas, n) })}</div>}
          {!loja && <a className="liga nota" href={linkWhats(numero, pedido([], 'montar'))} target="_blank" rel="noopener">Prefiro falar direto</a>}</>}
        {passo === 2 && <><h1 ref={titulo} tabIndex={-1}>Qual modelo?</h1><div className="estilos">{MODELOS.slice(0, 3).filter((m) => m.id !== 'realista' || e.pessoas > 0).map(({ id, nome: n, figura, cor }) => <button key={id} className="estilo" aria-pressed={e.estilo === id} onClick={() => setE({ ...e, estilo: id as Escolha['estilo'] })}><img className={cor} src={`/img/r-${figura}-480.webp`} alt="" width="104" height="120" /><span><strong className="t">{n}</strong>{!!produtos && <span>a partir de <b>{desde(id, e.pessoas, e.pets)}</b></span>}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div></>}
        {passo === 3 && <><h1 ref={titulo} tabIndex={-1}>Que nome vai na base?</h1><label className="campo principal"><Icone n="base" /><span className="sr">Nome na base, até 24 letras</span><input value={e.nome} maxLength={24} placeholder="Nome ou frase curta" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => setE({ ...e, nome: k.target.value })} /><span aria-hidden="true">{e.nome.length}/24</span></label></>}
        {passo === 4 && !foi && <><h1 ref={titulo} tabIndex={-1}>Qual prazo?</h1><Quando prazo={prazo} dia={dia} muda={(p, d) => { setPrazo(p); setDia(d); }} />{!direta && Campo({ n: 'Cidade', i: 'local', t: 'Qual cidade?', valor: cidade, muda: setCidade })}</>}
        {foi && <div className="foi-whats" role="status"><Icone n="foto" classe="grande" /><h1 ref={titulo} tabIndex={-1}>Agora manda a foto lá.</h1><button className="liga" onClick={() => setFoi(false)}>Mudar alguma coisa</button></div>}
      </div>
    </div>
    <div className="criar-pe">
      {!!produtos && <p className="total" aria-live="polite">{direta ? <>{direta.frete === null ? 'mais o frete' : direta.frete ? 'com o frete' : 'frete grátis'}<b className="t" key={direta.total}>{dinheiro(direta.total)}</b></> : valor ? <>a partir de<b className="t" key={valor}>{valor}</b>{prazo === 'urgente' && <span>+ taxa extra</span>}</> : <b className="t">A gente orça</b>}</p>}
      {passo < 4 ? <button className="botao impresso" onClick={() => vai(passo + 1)}>Continuar <Seta /></button>
        : trava(dia, prazo) ? <button className="botao impresso" onClick={acerta}>Ajustar a data</button>
        : direta ? <Elo className="botao impresso" href={pagar}>Comprar <Seta /></Elo>
        : <a className="botao impresso" href={link} target="_blank" rel="noopener" onClick={() => { setFesta((n) => n + 1); setTimeout(() => setFoi(true), 500); }}><Whats />{foi ? 'Abrir de novo' : 'Enviar pedido'}</a>}
    </div>
  </div>;
}
