'use client';
import { useEffect, useRef, useState } from 'react';
import { Palco } from './Palco';
import { boneco, contatoAqui, useCupom, type Contato } from '@/lib/guardado';
import { visita } from '@/lib/medir';
import { compra, CUPOM, dinheiro } from '@/lib/pagar.mjs';
import { ESTILOS, lerEscolha, linkWhats, mensagem, OCASIOES, pedido, preco, quem, trava, type Escolha, type Prazo } from '@/lib/loja.mjs';
import { ALTURAS, desde, MODELOS } from '@/lib/modelos';
import { Cabeca } from './Cabeca';
import { Campos, contatoRuim, focaErro } from './Campos';
import { Icone } from './Icone';
import { Certo, Mais, Menos, Seta, Whats } from './Icones';
import { Elo } from './Passagem';
import { Previa } from './Previa';
import { acerta, Quando } from './Quando';

const ATALHOS: [string, string, number, number][] = [['Uma pessoa', 'pessoa', 1, 0], ['Casal', 'casal', 2, 0], ['Família', 'familia', 3, 0], ['Pessoa e pet', 'pessoapet', 1, 1], ['Só o pet', 'pet', 0, 1]];
const atalho = (e: Escolha) => ATALHOS.findIndex(([, , a, b]) => e.pessoas === a && e.pets === b);
const NOMES = { quem: 'Quem', modelo: 'Modelo', nome: 'Nome', foto: 'Foto', prazo: 'Prazo', contato: 'Contato', fechar: 'Fechar' };
type Passo = keyof typeof NOMES;
const NUMEROS: Record<string, Passo> = { 1: 'quem', 2: 'modelo', 3: 'nome', 4: 'prazo' };   // links antigos
const lePasso = (v: string | null): Passo | null => (v && Object.hasOwn(NOMES, v) ? v as Passo : NUMEROS[v ?? ''] ?? null);

/** Montador em passos curtos: quem vai, qual modelo, nome na base, foto (com a prévia ligada), prazo, contato e como fechar. Com `loja`, o pedido normal também é pago no site; o que precisa de orçamento vai para o WhatsApp. */
export function Configurador({ numero, produtos, loja }: { numero: string; produtos: unknown; loja: { frete: number | null; parcelas_sem_juros: number } | null }) {
  const [e, setE] = useState<Escolha>({ estilo: 'toyart', pessoas: 1, pets: 0, nome: '', ocasiao: '' });
  const [passo, setPasso] = useState<Passo>('quem'), [volta, setVolta] = useState(false), [prazo, setPrazo] = useState<Prazo>('normal'), [dia, setDia] = useState(''), [foi, setFoi] = useState(false), [festa, setFesta] = useState(0), [leu, setLeu] = useState(false), [conta, setConta] = useState(false);
  const [contato, setContato] = useState<Contato>({ nome: '', fone: '' }), [sabe, setSabe] = useState(false), [ruim, setRuim] = useState<Partial<Contato>>({}), [temFoto, setTemFoto] = useState(false), [imagem, setImagem] = useState(''), [gerando, setGerando] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null), lado = useRef<HTMLDivElement>(null), primeira = useRef(true), fundo = useRef(0), cup = useCupom();
  const ordem = (['quem', 'modelo', 'nome', 'foto', 'prazo', 'contato', 'fechar'] as Passo[]).filter((p) => p === passo || (p === 'foto' ? temFoto : p !== 'contato' || !sabe)), aqui = ordem.indexOf(passo), barra = ordem.filter((p) => p !== 'contato');

  // lê o endereço uma vez: quem já escolheu na página anterior pula etapa
  useEffect(() => {
    const q = new URLSearchParams(location.search), inicial = lerEscolha(q), temQuem = q.has('pessoas') || q.has('pets'), c = contatoAqui.le(), p = lePasso(q.get('passo'));
    setE(inicial); setLeu(true); setConta(atalho(inicial) < 0 || inicial.pessoas === 3);
    if (c) { setContato(c); setSabe(true); }
    if (q.get('prazo') === 'urgente') setPrazo('urgente');
    if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('dia') ?? '')) setDia(q.get('dia')!);
    setPasso(p ? p === 'fechar' && !c ? 'contato' : p : temQuem ? q.has('estilo') ? 'nome' : 'modelo' : 'quem');
    fetch('/api/previa', { cache: 'no-store' }).then((r) => r.json()).then((j) => { setTemFoto(!!j.liga); if (!j.liga) setPasso((x) => (x === 'foto' ? 'prazo' : x)); }).catch(() => setPasso((x) => (x === 'foto' ? 'prazo' : x)));
    ['b-t-dandara', 'b-t-rafa', 'b-t-menino', 'b-t-caua', 'r-bia-toyart-480', 'r-bia-caricatura-480', 'r-bia-realista-480'].forEach((n) => { new Image().src = `/img/${n}.webp`; });   // os próximos prováveis
  }, []);

  const endereco = (p: Passo) => { const q = new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets) }); if (e.nome.trim()) q.set('nome', e.nome.trim()); if (e.ocasiao) q.set('ocasiao', e.ocasiao); if (prazo === 'urgente') q.set('prazo', prazo); if (dia) q.set('dia', dia); q.set('passo', p); return `/criar?${q}`; };
  // o "voltar" do celular volta um passo, não sai da página
  useEffect(() => { const f = () => { if (location.pathname !== '/criar') return; fundo.current = Math.max(0, fundo.current - 1); setVolta(true); setPasso(lePasso(new URLSearchParams(location.search).get('passo')) ?? 'quem'); setFoi(false); }; addEventListener('popstate', f); return () => removeEventListener('popstate', f); }, []);
  useEffect(() => {
    if (primeira.current) { primeira.current = false; return; }
    const t = setTimeout(() => { const u = endereco(passo); history.replaceState(history.state, '', u); boneco.guarda(u); }, 500);   // espera parar de mexer: gravar a cada letra trava o celular
    return () => clearTimeout(t);
  }, [e, prazo, dia, passo]);

  const foca = () => requestAnimationFrame(() => { lado.current?.scrollTo(0, 0); scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }); });
  const vai = (p: Passo) => { const n = ordem.indexOf(p); if (n > aqui) { history.replaceState(history.state, '', endereco(passo)); history.pushState(null, '', endereco(p)); fundo.current++; } else history.replaceState(history.state, '', endereco(p)); setVolta(n < aqui); setPasso(p); setFoi(false); foca(); };
  const recua = () => { if (fundo.current > 0) { history.back(); foca(); } else vai(ordem[aqui - 1]); };
  const mudaE = (n: Partial<Escolha>) => { setE({ ...e, ...n }); if (imagem && ('estilo' in n || 'pessoas' in n || 'pets' in n)) setImagem(''); };   // a prévia era de outro boneco
  const turma = (pessoas: number, pets: number) => mudaE({ pessoas, pets, estilo: pessoas === 0 && e.estilo === 'realista' ? 'toyart' : e.estilo });   // o realista não existe só com pet
  const nomeEstilo = ESTILOS[e.estilo], v = produtos ? preco(produtos, e.estilo, e.pessoas, e.pets) : null, valor = v === null ? '' : `R$ ${v.toLocaleString('pt-BR')}`, qual = atalho(e);
  const link = linkWhats(numero, mensagem({ ...e, prazo, dia, cidade: '', previa: !!imagem, valor: valor && `a partir de ${valor}${prazo === 'urgente' ? ' + taxa de urgência' : ''}` }));
  const direta = loja && !trava(dia, prazo) ? compra(produtos, { ...loja, cupom: cup ? CUPOM : 0 }, { ...e, dia, prazo }) : null;   // null: só com orçamento
  const pagar = `/pagar?${new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), ...(e.nome.trim() && { nome: e.nome.trim() }), ...(e.ocasiao && { ocasiao: e.ocasiao }), ...(dia && { dia }) })}`;
  /** Nome e WhatsApp vão para o painel aqui, mesmo que a pessoa nunca aperte enviar. */
  const anota = () => { contatoAqui.guarda(contato); fetch('/api/contato', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...contato, onde: 'montar', visita: visita(), prazo, pedido: { estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), nome: e.nome, ocasiao: e.ocasiao } }) }).catch(() => {}); };
  useEffect(() => { if (passo === 'fechar' && sabe) anota(); }, [passo, sabe]);
  const segue = () => {
    if (passo === 'contato') { const r = contatoRuim(contato); setRuim(r); if (Object.keys(r).length) return focaErro(); setSabe(true); contatoAqui.guarda(contato); return vai('fechar'); }
    vai(ordem[aqui + 1]);
  };
  const Conta = ({ nome, n, max, muda }: { nome: string; n: number; max: number; muda: (n: number) => void }) => <div className="conta"><span id={`c-${nome}`}>{nome}</span><div role="group" aria-labelledby={`c-${nome}`}>
    <button aria-label={`Menos: ${nome}`} disabled={n === 0 || e.pessoas + e.pets === 1} onClick={() => muda(n - 1)}><Menos /></button><output aria-live="polite"><b key={n}>{n}</b></output><button aria-label={`Mais: ${nome}`} disabled={n >= max} onClick={() => muda(n + 1)}><Mais /></button></div></div>;
  const Pagos = ({ vezes }: { vezes: number }) => <span className="pagos"><span><Icone n="pix" />Pix</span><span><Icone n="cartao" />Cartão{vezes > 1 && ` em ${vezes}x sem juros`}</span></span>;
  const rotulo = `Seu boneco: ${nomeEstilo}, ${quem(e.pessoas, e.pets)}${e.nome ? `, com ${e.nome} na base` : ''}`, H = <h1 ref={titulo} tabIndex={-1}>{foi ? 'Agora manda a foto lá.' : { quem: 'Quem vira boneco?', modelo: 'Qual modelo?', nome: 'Que nome vai na base?', foto: imagem ? 'Olha só!' : 'Quer ver antes?', prazo: 'Qual prazo?', contato: 'Para onde vai a prévia?', fechar: 'Como você quer fechar?' }[passo]}</h1>;

  return <div className={`criar no-${passo}`}>
    <Cabeca para={aqui > 0 ? NOMES[ordem[aqui - 1]] : 'Início'} volta={aqui > 0 ? recua : '/'} />
    {!leu ? <div className="criar-palco" /> : imagem ? <div className="criar-palco com-previa" role="img" aria-label={`Prévia: ${rotulo}`}><img src={imagem} alt="" /><p className="dica">Prévia feita por IA</p></div> : <Palco escolha={e} festa={festa} rotulo={rotulo} />}
    <div className="criar-lado" ref={lado}>
      <nav className="passos" aria-label="Passos" style={{ '--n': barra.length } as React.CSSProperties}>{barra.map((p) => { const n = ordem.indexOf(p), feito = n <= aqui || (p === 'fechar' && passo === 'contato'); return <button key={p} type="button" className={feito ? 'foi' : ''} disabled={n > aqui || gerando} aria-current={p === passo ? 'step' : undefined} onClick={() => p !== passo && vai(p)}>{NOMES[p]}</button>; })}</nav>
      <div key={`${passo}-${foi}`} className={`passo ${volta ? 'volta' : ''}`}>{H}
        {passo === 'quem' && <>{e.ocasiao && <p className="ocasiao"><Icone n="presente" />{OCASIOES[e.ocasiao]}</p>}
          <div className="blocos">{ATALHOS.map(([n, i, a, b], k) => <button key={n} aria-pressed={k === qual || (k === 2 && qual < 0)} onClick={() => { turma(a, b); setConta(k === 2); }}><Icone n={i} />{n}</button>)}<Elo href="/empresas"><Icone n="empresa" />Empresa</Elo></div>
          {conta && <div className="contas">{Conta({ nome: 'Pessoas', n: e.pessoas, max: 4, muda: (n) => turma(n, e.pets) })}{Conta({ nome: 'Pets', n: e.pets, max: 3, muda: (n) => turma(e.pessoas, n) })}</div>}
          <a className="zap-l" href={linkWhats(numero, pedido([], 'montar'))} target="_blank" rel="noopener"><span className="zap-i"><Whats /></span>Prefiro falar direto</a></>}
        {passo === 'modelo' && <div className="estilos">{MODELOS.slice(0, 3).filter((m) => m.id !== 'realista' || e.pessoas > 0).map(({ id, nome: n, figura, cor }) => <button key={id} className="estilo" aria-pressed={e.estilo === id} onClick={() => mudaE({ estilo: id as Escolha['estilo'] })}><img className={cor} src={`/img/r-${figura}-480.webp`} alt="" width="104" height="120" /><span><strong className="t">{n} <small>{ALTURAS[id]}</small></strong>{!!produtos && <span>a partir de <b>{desde(id, e.pessoas, e.pets)}</b></span>}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>}
        {passo === 'nome' && <label className="campo principal"><Icone n="base" /><span className="sr">Nome na base, até 24 letras</span><input value={e.nome} maxLength={24} placeholder="Nome ou frase curta" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => mudaE({ nome: k.target.value })} /><span aria-hidden="true">{e.nome.length}/24</span></label>}
        {passo === 'foto' && temFoto && <Previa escolha={e} contato={contato} sabe={sabe} muda={setContato} imagem={imagem} pronta={(x) => { setImagem(x); if (x) { contatoAqui.guarda(contato); setSabe(true); foca(); } }} anda={setGerando} />}
        {passo === 'prazo' && <Quando prazo={prazo} dia={dia} muda={(p, d) => { setPrazo(p); setDia(d); }} />}
        {passo === 'contato' && <><Campos c={contato} ruim={ruim} muda={(c) => { setContato(c); setRuim({}); }} /><p className="nota">A gente usa só para falar deste pedido.</p></>}
        {passo === 'fechar' && !foi && <><div className="formas">
          {direta && <Elo className="um" href={pagar}><Icone n="cartao" /><span className="t">Comprar no site</span><span>Paga agora e recebe a prévia no WhatsApp.</span><Pagos vezes={direta.parcelas} /><b className="formas-v">{direta.desconto > 0 && <s>{dinheiro(direta.boneco)}</s>}{dinheiro(direta.total)}{direta.frete === null && <small> mais o frete</small>}</b></Elo>}
          <a className="zapzap" href={link} target="_blank" rel="noopener" onClick={() => { setFesta((n) => n + 1); setTimeout(() => setFoi(true), 500); }}><span className="zap-i"><Whats /></span><span className="t">Fechar no WhatsApp</span><span>{prazo === 'urgente' ? 'O urgente tem taxa extra. A gente passa o valor por lá.' : 'Seu pedido já vai escrito. A gente termina com você.'}</span><Pagos vezes={1} /></a></div>
          <p className="nota quem-e">{contato.nome.trim()}, {contato.fone} <button type="button" className="liga" onClick={() => { setSabe(false); setVolta(true); setPasso('contato'); }}>Mudar</button></p></>}
        {foi && <div className="foi-whats" role="status"><Icone n="foto" classe="grande" /><p>{imagem ? 'A gente já recebeu a sua prévia por aqui também.' : 'De frente e com luz no rosto.'}</p><p><a className="botao zap-b" href={link} target="_blank" rel="noopener"><Whats />Abrir de novo</a></p><button className="liga" onClick={() => setFoi(false)}>Mudar alguma coisa</button></div>}
      </div>
    </div>
    {passo !== 'fechar' && !gerando && <div className="criar-pe">
      {!!produtos && <p className="total" aria-live="polite">{direta ? <>{direta.desconto > 0 ? <s>{dinheiro(direta.boneco)}</s> : direta.frete === null ? 'mais o frete' : direta.frete ? 'com o frete' : 'frete grátis'}<b className="t" key={direta.total}>{dinheiro(direta.total)}</b></> : valor ? <>a partir de<b className="t" key={valor}>{valor}</b>{prazo === 'urgente' && <span>+ taxa extra</span>}</> : <b className="t">A gente orça</b>}</p>}
      {passo === 'prazo' && trava(dia, prazo) ? <button className="botao impresso" onClick={acerta}>Ajustar a data</button>
        : passo === 'foto' && !imagem ? <button className="botao claro-b" onClick={segue}>Pular</button>
        : <button className="botao impresso" onClick={segue}>Continuar <Seta /></button>}
    </div>}
  </div>;
}
