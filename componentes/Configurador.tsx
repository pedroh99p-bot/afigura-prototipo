'use client';
import { useEffect, useRef, useState } from 'react';
import { Palco } from './Palco';
import { boneco, contatoAqui, useCupom, usePodeCupom, type Contato } from '@/lib/guardado';
import { visita } from '@/lib/medir';
import { compra, CUPOM, dinheiro } from '@/lib/pagar.mjs';
import { cabe, ESTILOS, lerBicho, lerEscolha, linkWhats, mensagem, OCASIOES, preco, PRODUCAO, quem, trava, type Escolha, type Prazo } from '@/lib/loja.mjs';
import { ALTURAS, desde, MODELOS, retrato } from '@/lib/modelos';
import { Cabeca } from './Cabeca';
import { Caminho } from './Caminho';
import { Bichos } from './Bichos';
import { Campos, contatoRuim, focaErro } from './Campos';
import { abreCupom } from './Cupom';
import { Falta } from './Falta';
import { Icone } from './Icone';
import { Certo, Mais, Menos, Seta, Whats } from './Icones';
import { Elo } from './Passagem';
import { Previa } from './Previa';
import { acerta, Quando } from './Quando';

const ATALHOS: [string, string, number, number][] = [['Uma pessoa', 'pessoa', 1, 0], ['Casal', 'casal', 2, 0], ['Família', 'familia', 3, 0], ['Pessoa e pet', 'pessoapet', 1, 1], ['Só o pet', 'pet', 0, 1]];
const atalho = (e: Escolha) => ATALHOS.findIndex(([, , a, b]) => e.pessoas === a && e.pets === b);
const NOMES = { quem: 'Quem', pet: 'Pet', modelo: 'Modelo', nome: 'Nome', foto: 'Foto', prazo: 'Prazo', contato: 'Contato', fechar: 'Resumo' };
type Passo = keyof typeof NOMES;
const NUMEROS: Record<string, Passo> = { 1: 'quem', 2: 'modelo', 3: 'nome', 4: 'prazo' };   // links antigos
const lePasso = (v: string | null): Passo | null => (v && Object.hasOwn(NOMES, v) ? v as Passo : NUMEROS[v ?? ''] ?? null);

/** Montador em passos curtos: quem vai, qual modelo, nome na base, foto (com a prévia ligada), prazo, contato e resumo. A compra é toda no site: o urgente soma a taxa no total, e a data que não cabe se acerta no passo do prazo. */
const TRACO_PET: Record<string, string> = { toyart: 'Cabeção e olho redondo', caricatura: 'O mais realista para pet' };
/** Tem pet: sai sempre com o tipo escolhido, e começa em cachorro. */
const comBicho = (e: Escolha): Escolha => ({ ...e, bicho: lerBicho(e.bicho || 'cachorro', e.pets) });
export function Configurador({ numero, produtos, loja }: { numero: string; produtos: unknown; loja: { frete: number | null; parcelas_sem_juros: number; taxa_urgente: number } | null }) {
  const [e, setE] = useState<Escolha>({ estilo: 'toyart', pessoas: 1, pets: 0, bicho: '', nome: '', ocasiao: '' });
  const [passo, setPasso] = useState<Passo>('quem'), [volta, setVolta] = useState(false), [prazo, setPrazo] = useState<Prazo>('normal'), [dia, setDia] = useState(''), [foi, setFoi] = useState(false), [festa, setFesta] = useState(0), [leu, setLeu] = useState(false), [conta, setConta] = useState(false);
  const [contato, setContato] = useState<Contato>({ nome: '', fone: '' }), [sabe, setSabe] = useState(false), [ruim, setRuim] = useState<Partial<Contato>>({}), [vez, setVez] = useState(0), [temFoto, setTemFoto] = useState(false), [imagem, setImagem] = useState(''), [gerando, setGerando] = useState(false);
  const titulo = useRef<HTMLHeadingElement>(null), lado = useRef<HTMLDivElement>(null), primeira = useRef(true), fundo = useRef(0), cup = useCupom(), pode10 = usePodeCupom();
  const ordem = (['quem', 'pet', 'modelo', 'nome', 'foto', 'prazo', 'contato', 'fechar'] as Passo[]).filter((p) => p === passo || (p === 'foto' ? temFoto : p === 'pet' ? e.pets > 0 : p !== 'contato' || !sabe)), aqui = ordem.indexOf(passo), barra = ordem.filter((p) => p !== 'contato' && p !== 'pet');

  // lê o endereço uma vez: quem já escolheu na página anterior pula etapa
  useEffect(() => {
    const q = new URLSearchParams(location.search), inicial = comBicho(lerEscolha(q)), temQuem = q.has('pessoas') || q.has('pets'), c = contatoAqui.le(), p = lePasso(q.get('passo'));
    setE(inicial); setLeu(true); setConta(atalho(inicial) < 0 || inicial.pessoas === 3);
    if (c) { setContato(c); setSabe(true); }
    if (q.get('prazo') === 'urgente') setPrazo('urgente');
    if (/^\d{4}-\d{2}-\d{2}$/.test(q.get('dia') ?? '')) setDia(q.get('dia')!);
    setPasso(p ? p === 'fechar' && !c ? 'contato' : p : temQuem ? inicial.pets && !q.has('bicho') ? 'pet' : q.has('estilo') ? 'nome' : 'modelo' : 'quem');
    fetch('/api/previa', { cache: 'no-store' }).then((r) => r.json()).then((j) => { setTemFoto(!!j.liga); if (!j.liga) setPasso((x) => (x === 'foto' ? 'prazo' : x)); }).catch(() => setPasso((x) => (x === 'foto' ? 'prazo' : x)));
    ['b-t-dandara', 'b-t-rafa', 'b-t-menino', 'b-t-caua', 'r-bia-toyart-480', 'r-bia-caricatura-480', 'r-bia-realista-480'].forEach((n) => { new Image().src = `/img/${n}.webp`; });   // os próximos prováveis
  }, []);

  const endereco = (p: Passo) => { const q = new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), ...(e.bicho && { bicho: e.bicho }) }); if (e.nome.trim()) q.set('nome', e.nome.trim()); if (e.ocasiao) q.set('ocasiao', e.ocasiao); if (prazo === 'urgente') q.set('prazo', prazo); if (dia) q.set('dia', dia); q.set('passo', p); return `/criar?${q}`; };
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
  const mudaE = (n: Partial<Escolha>) => { setE(comBicho({ ...e, ...n })); if (imagem && ('estilo' in n || 'pessoas' in n || 'pets' in n || 'bicho' in n)) setImagem(''); };   // a prévia era de outro boneco
  const turma = (pessoas: number, pets: number) => mudaE({ pessoas, pets, estilo: pessoas === 0 && e.estilo === 'realista' ? 'toyart' : e.estilo });   // o realista não existe só com pet
  const nomeEstilo = ESTILOS[e.estilo], v = produtos ? preco(produtos, e.estilo, e.pessoas, e.pets) : null, valor = v === null ? '' : `R$ ${v.toLocaleString('pt-BR')}`, qual = atalho(e);
  const link = linkWhats(numero, mensagem({ ...e, prazo, dia, cidade: '', previa: !!imagem, valor: valor && `a partir de ${valor}${prazo === 'urgente' ? ' + taxa de urgência' : ''}` }));
  const presa = loja ? !cabe(dia, prazo) : trava(dia, prazo), direta = loja && compra(produtos, { ...loja, cupom: cup ? CUPOM : 0 }, { ...e, dia, prazo });   // null: a data não cabe, ou o site está sem o pagamento
  const maisU = `+ R$ ${loja?.taxa_urgente.toLocaleString('pt-BR')}`, pagar = `/pagar?${new URLSearchParams({ estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), ...(e.bicho && { bicho: e.bicho }), ...(e.nome.trim() && { nome: e.nome.trim() }), ...(e.ocasiao && { ocasiao: e.ocasiao }), ...(prazo === 'urgente' && { prazo }), ...(dia && { dia }) })}`;
  /** Nome e WhatsApp vão para o painel aqui, mesmo que a pessoa nunca aperte enviar. */
  const anota = () => { contatoAqui.guarda(contato); fetch('/api/contato', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...contato, onde: 'montar', visita: visita(), prazo, pedido: { estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), ...(e.bicho && { bicho: e.bicho }), nome: e.nome, ocasiao: e.ocasiao } }) }).catch(() => {}); };
  useEffect(() => { if (passo === 'fechar' && sabe) anota(); }, [passo, sabe]);
  const segue = () => {
    if (passo === 'contato') { const r = contatoRuim(contato); setRuim(r); setVez(vez + 1); if (Object.keys(r).length) return focaErro(); setSabe(true); contatoAqui.guarda(contato); return vai('fechar'); }
    vai(ordem[aqui + 1]);
  };
  const Conta = ({ nome, n, max, muda }: { nome: string; n: number; max: number; muda: (n: number) => void }) => <div className="conta"><span id={`c-${nome}`}>{nome}</span><div role="group" aria-labelledby={`c-${nome}`}>
    <button aria-label={`Menos: ${nome}`} disabled={n === 0 || e.pessoas + e.pets === 1} onClick={() => muda(n - 1)}><Menos /></button><output aria-live="polite"><b key={n}>{n}</b></output><button aria-label={`Mais: ${nome}`} disabled={n >= max} onClick={() => muda(n + 1)}><Mais /></button></div></div>;
  const rotulo = `Boneco de exemplo: ${nomeEstilo}, ${quem(e.pessoas, e.pets, e.bicho)}${e.nome ? `, com ${e.nome} na base` : ''}`, H = <h1 ref={titulo} tabIndex={-1}>{foi ? 'Continua por lá.' : { quem: 'Quem vira boneco?', pet: e.pets > 1 ? 'Quais são os pets?' : 'Qual é o pet?', modelo: 'Qual modelo?', nome: 'Que nome vai na base?', foto: imagem ? 'Olha só!' : 'Quer ver antes?', prazo: 'Qual prazo?', contato: 'Onde a gente te atende?', fechar: direta ? 'Confere e fecha.' : loja ? 'Falta acertar a data.' : 'Agora é no WhatsApp.' }[passo]}</h1>;

  return <div className={`criar no-${passo}`}>
    <Cabeca para={aqui > 0 ? NOMES[ordem[aqui - 1]] : 'Início'} volta={aqui > 0 ? recua : '/'} />
    <div className="criar-ve">{!leu ? <div className="criar-palco" /> : imagem ? <div className="criar-palco com-previa" role="img" aria-label={`Prévia: ${rotulo}`}><img src={imagem} alt="" /></div> : <Palco escolha={e} festa={festa} rotulo={rotulo} />}
      <p className="exemplo"><Icone n="foto" /><span>{imagem ? <><b>Prévia feita por IA.</b> A final</> : <><b>Imagem de exemplo.</b> A prévia do seu, com a sua foto,</>} você aprova no WhatsApp.</span></p></div>
    <div className="criar-lado" ref={lado}>
      <nav className="passos" aria-label="Passos" style={{ '--n': barra.length } as React.CSSProperties}>{barra.map((p) => { const n = ordem.indexOf(p), feito = n <= aqui || (p === 'fechar' && passo === 'contato'); return <button key={p} type="button" className={feito ? 'foi' : ''} disabled={n > aqui || gerando} aria-current={p === passo || (p === 'quem' && passo === 'pet') ? 'step' : undefined} onClick={() => p !== passo && vai(p)}>{NOMES[p]}</button>; })}</nav>
      <div key={`${passo}-${foi}`} className={`passo ${volta ? 'recua' : ''}`}>{H}
        {passo === 'quem' && <>{e.ocasiao && <p className="ocasiao"><Icone n="presente" />{OCASIOES[e.ocasiao]}</p>}
          <div className="blocos">{ATALHOS.map(([n, i, a, b], k) => <button key={n} aria-pressed={k === qual || (k === 2 && qual < 0)} onClick={() => { turma(a, b); setConta(k === 2); }}><Icone n={i} />{n}</button>)}<Elo href="/empresas"><Icone n="empresa" />Empresa</Elo></div>
          {conta && <div className="contas">{Conta({ nome: 'Pessoas', n: e.pessoas, max: 4, muda: (n) => turma(n, e.pets) })}{Conta({ nome: 'Pets', n: e.pets, max: 3, muda: (n) => turma(e.pessoas, n) })}</div>}</>}
        {passo === 'pet' && <Bichos bicho={e.bicho} pets={e.pets} muda={(bicho) => mudaE({ bicho })} />}
        {passo === 'modelo' && <div className="estilos">{MODELOS.slice(0, 3).filter((m) => m.id !== 'realista' || e.pessoas > 0).map(({ id, nome: n, cor }) => <button key={id} className="estilo" aria-pressed={e.estilo === id} onClick={() => mudaE({ estilo: id as Escolha['estilo'] })}><img className={cor} src={retrato(id, e.pessoas, e.pets, e.bicho)} alt="" width="120" height="120" /><span><strong className="t">{n} <small>{ALTURAS[id]}</small></strong>{!e.pessoas && <span>{TRACO_PET[id]}</span>}{!!produtos && <span>a partir de <b>{desde(id, e.pessoas, e.pets)}</b></span>}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>}
        {passo === 'nome' && <label className="campo principal"><Icone n="base" /><span className="sr">Nome na base, até 24 letras</span><input value={e.nome} maxLength={24} placeholder="Nome ou frase curta" autoComplete="off" enterKeyHint="done" onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(k) => mudaE({ nome: k.target.value })} /><span aria-hidden="true">{e.nome.length}/24</span></label>}
        {passo === 'foto' && temFoto && <Previa escolha={e} contato={contato} sabe={sabe} muda={setContato} imagem={imagem} pronta={(x) => { setImagem(x); if (x) { contatoAqui.guarda(contato); setSabe(true); foca(); } }} anda={setGerando} />}
        {passo === 'prazo' && <Quando prazo={prazo} dia={dia} taxa={loja?.taxa_urgente} muda={(p, d) => { setPrazo(p); setDia(d); }} />}
        {passo === 'contato' && <><Campos c={contato} ruim={ruim} muda={(c) => { setContato(c); setRuim({}); }} /><p className="dica-f"><span className="zap-i"><Whats /></span><span>Pagou, a gente te chama <b>neste WhatsApp</b> para receber a foto e personalizar.</span></p></>}
        {passo === 'fechar' && !foi && <>{direta ? <>
            <dl className="nota-p">
              <div><dt><Icone n={e.estilo} />Modelo</dt><dd>{nomeEstilo}, {ALTURAS[e.estilo]}</dd></div>
              <div><dt><Icone n={ATALHOS[qual]?.[1] ?? 'familia'} />Quem vai</dt><dd>{quem(e.pessoas, e.pets, e.bicho)}</dd></div>
              <div><dt><Icone n="base" />Na base</dt><dd>{e.nome.trim() || 'decide no WhatsApp'}</dd></div>
              <div><dt><Icone n={prazo === 'urgente' ? 'urgente' : 'prazo'} />{prazo === 'urgente' ? 'Urgente' : 'Produção'}</dt><dd>{PRODUCAO[prazo]}{direta.urgencia > 0 && <> <em>{maisU}</em></>}</dd></div>
            </dl>
            {!cup && pode10 && <button type="button" className="vale oferta" onClick={() => abreCupom(contato)}><Icone n="preco" /><span>{CUPOM}% no primeiro pedido</span><b>Resgatar</b></button>}
            <Caminho vezes={direta.parcelas} prazo={prazo} /></>
          : loja ? <div className="antes"><p>A data que você marcou não cabe no prazo.</p><button type="button" className="botao impresso" onClick={() => vai('prazo')}>Ver as datas</button></div>
          : <div className="antes"><p>Seu pedido já vai escrito. A gente termina com você por lá.</p>
            <a className="botao zap-b" href={link} target="_blank" rel="noopener" onClick={() => { setFesta((n) => n + 1); setTimeout(() => setFoi(true), 500); }}><Whats />Fechar no WhatsApp</a></div>}
          <p className="nota quem-e">{contato.nome.trim()}, {contato.fone} <button type="button" className="liga" onClick={() => { setSabe(false); setVolta(true); setPasso('contato'); }}>Mudar</button></p></>}
        {foi && <div className="foi-whats" role="status"><Icone n="conversa" classe="grande" /><p>A gente te responde no WhatsApp.</p><p><a className="botao zap-b" href={link} target="_blank" rel="noopener"><Whats />Abrir de novo</a></p><button className="liga" onClick={() => setFoi(false)}>Mudar alguma coisa</button></div>}
      </div>
    </div>
    {(passo !== 'fechar' || direta) && !gerando && <div className="criar-pe">{passo === 'contato' && <Falta textos={[ruim.nome, ruim.fone]} vez={vez} leva={focaErro} />}
      {!!produtos && <p className="total" aria-live="polite">{direta ? <>{direta.urgencia > 0 ? <>{direta.desconto > 0 && <em className="tag10">-{CUPOM}%</em>} {maisU}{direta.desconto > 0 ? '' : ' do urgente'}</> : direta.desconto > 0 ? <><s>{dinheiro(direta.boneco)}</s><em className="tag10">-{CUPOM}%</em></> : direta.frete === null ? 'mais o frete' : direta.frete ? 'com o frete' : 'frete grátis'}<b className="t" key={direta.total}>{dinheiro(direta.total)}</b></> : valor ? <>a partir de<b className="t" key={valor}>{valor}</b>{prazo === 'urgente' && <span>+ taxa extra</span>}</> : <b className="t">A gente orça</b>}</p>}
      {passo === 'fechar' ? <Elo className="botao impresso" href={pagar}>Ir para o pagamento</Elo>
        : passo === 'prazo' && presa ? <button className="botao impresso" onClick={acerta}>Ajustar a data</button>
        : passo === 'foto' && !imagem ? <button className="botao claro-b" onClick={segue}>Pular</button>
        : <button className="botao impresso" onClick={segue}>Continuar <Seta /></button>}
    </div>}
  </div>;
}
