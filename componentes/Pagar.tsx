'use client';
import { useEffect, useRef, useState, type FormEvent, type InputHTMLAttributes } from 'react';
import { chegaAte, ESTILOS, linkWhats, porExtenso, PRODUCAO, quem } from '@/lib/loja.mjs';
import { CAMPOS, CAMPOS_CARTAO, codigo, compra, CUPOM, digitos, dinheiro, erros, MASCARA, mensagemPago, pixVenceu, REF, type Cartao, type Compra, type Dados, type Envio, type Falha, type Situacao } from '@/lib/pagar.mjs';
import { contatoAqui, cupom, useCupom, usePodeCupom } from '@/lib/guardado';
import { marca, visita } from '@/lib/medir';
import { ALTURAS, MODELOS, retrato } from '@/lib/modelos';
import { Cabeca } from './Cabeca';
import { proximo } from './Campos';
import { Caminho } from './Caminho';
import { abreCupom } from './Cupom';
import { Falta } from './Falta';
import { Icone } from './Icone';
import { Certo, Seta, Whats } from './Icones';
import { Elo } from './Passagem';
import { Chevron } from './Topo';

type Loja = { frete: number | null; parcelas_sem_juros: number; taxa_urgente: number };
type Guardado = { ref: string; hora: number; tela: Situacao; envio?: Envio | null; cupom?: boolean };
const VAZIO: Dados = { nome: '', cpf: '', email: '', fone: '', cep: '', rua: '', numero: '', complemento: '', bairro: '', cidade: '' };
const SEM_CARTAO: Cartao = { numero: '', validade: '', ccv: '', nome: '', cpf: '' };
const GAVETA = 'afigura-pedido', DIA = 86_400_000;
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Guarda só o número do pedido e o Pix, para a pessoa ir ao banco e voltar. CPF, endereço e cartão nunca ficam no aparelho. */
const guarda = (q: string, g: Guardado | null) => { try { if (g) localStorage.setItem(GAVETA, JSON.stringify({ q, ...g })); else localStorage.removeItem(GAVETA); } catch { /* navegação privada */ } };
const pega = (q: string): Guardado | null => { try { const g = JSON.parse(localStorage.getItem(GAVETA) ?? 'null'); return g?.q === q && REF.test(g.ref) && Date.now() - g.hora < DIA ? g : null; } catch { return null; } };

async function pergunta(ref: string): Promise<Situacao | null> {
  try { const r = await fetch(`/api/pagar?ref=${ref}`, { cache: 'no-store' }); return r.ok ? await r.json() : null; } catch { return null; }
}

type Opcoes = Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { id: string; rotulo: string; valor: string; erro?: string; dica?: string; muda: (v: string) => void };
function Dado({ id, rotulo, valor, erro, dica, muda, className = '', ...r }: Opcoes) {
  return <div className={`dado ${className}`}><label htmlFor={id}>{rotulo}</label><input id={id} value={valor} aria-invalid={!!erro} aria-describedby={erro || dica ? `${id}-e` : undefined} enterKeyHint="next" onChange={(e) => muda(e.target.value)} {...r} />{(erro || dica) && <p id={`${id}-e`} className={erro ? 'erro' : 'nota'}>{erro || dica}</p>}</div>;
}

/** Onde a pessoa está na compra. O WhatsApp é o último passo, depois de pagar. */
const TRILHA = [['entrega', 'Entrega'], ['cartao', 'Pagamento'], ['', 'WhatsApp']];
const Trilha = ({ n }: { n: number }) => <ol className="trilha" aria-label="Etapas da compra">{TRILHA.map(([i, t], x) => <li key={t} className={x < n ? 'ja' : x === n ? 'agora' : ''} aria-current={x === n ? 'step' : undefined}><i aria-hidden="true">{x < n ? <Certo /> : i ? <Icone n={i} /> : <Whats />}</i>{t}</li>)}</ol>;

/** Pagamento dentro do site: dados e entrega, depois Pix ou cartão. A cobrança nasce no servidor (app/api/pagar), com o preço calculado lá. */
export function Pagar({ numero, produtos, loja, teste }: { numero: string; produtos: unknown; loja: Loja; teste: boolean }) {
  const [boneco, setBoneco] = useState<Compra | null | undefined>(undefined), [q, setQ] = useState(''), [ref, setRef] = useState(''), [etapa, setEtapa] = useState(1), [volta, setVolta] = useState(false);
  const [d, setD] = useState(VAZIO), [k, setK] = useState(SEM_CARTAO), [vezes, setVezes] = useState(1), [forma, setForma] = useState<'pix' | 'cartao'>('pix');
  const [ruim, setRuim] = useState<Record<string, string>>({}), [vez, setVez] = useState(0), [aviso, setAviso] = useState(''), [ocupado, setOcupado] = useState(''), [tela, setTela] = useState<Situacao | null>(null), [copiou, setCopiou] = useState(false), [cepAchou, setCepAchou] = useState(false), [novidades, setNovidades] = useState(false), [abre, setAbre] = useState(false), [feito, setFeito] = useState(0);
  const titulo = useRef<HTMLHeadingElement>(null), cepVisto = useRef(''), cotando = useRef<Promise<Envio[] | null> | null>(null);
  // undefined: falta o CEP; null: não deu para calcular, o frete fica à parte
  const [envios, setEnvios] = useState<Envio[] | 'busca' | null | undefined>(undefined), [envio, setEnvio] = useState<Envio | null>(null);
  const temCupom = useCupom(), podeCupom = usePodeCupom(), [selado, setSelado] = useState(false), usa = tela ? selado : temCupom;   // com a cobrança feita, o desconto dela não muda mais
  const c = boneco && compra(produtos, { ...loja, ...(envio && { frete: envio.preco, envio: envio.nome }), cupom: usa ? CUPOM : 0 }, Object.fromEntries(new URLSearchParams(q))) || boneco;

  useEffect(() => {
    const s = new URLSearchParams(location.search); s.delete('etapa');
    const texto = s.toString(), g = pega(texto);
    setQ(texto); setBoneco(compra(produtos, loja, Object.fromEntries(s))); setRef(g?.ref ?? crypto.randomUUID()); if (g) { setTela(g.tela); setFeito(g.hora); setEnvio(g.envio ?? null); setSelado(!!g.cupom); }
    const eu = contatoAqui.le(); if (eu) setD((a) => ({ ...a, ...eu }));   // já disse no montador: não pede de novo
    const f = () => { setVolta(true); setEtapa(new URLSearchParams(location.search).get('etapa') === '2' ? 2 : 1); };
    if (new URLSearchParams(location.search).has('etapa')) history.replaceState(history.state, '', `/pagar?${texto}`);   // recarregou no meio: os dados não ficam guardados, começa da primeira
    addEventListener('popstate', f); return () => removeEventListener('popstate', f);
  }, []);
  const topo = () => requestAnimationFrame(() => { scrollTo(0, 0); titulo.current?.focus({ preventScroll: true }); });
  const mostra = (s: Situacao | null) => { setTela(s); setFeito(Date.now()); if (s) marca(s.estado === 'pago' ? 'pago' : 'cobranca'); guarda(q, s && { ref, hora: Date.now(), tela: s, envio, cupom: usa }); if (s) setSelado(usa); if (s?.estado === 'pago') cupom.larga(); topo(); };

  // com o Pix na tela (ou o cartão em análise), confere sozinho se o pagamento entrou
  const esperando = tela?.estado === 'aguarda' || tela?.estado === 'analise';
  useEffect(() => {
    if (!esperando || !ref) return;
    let vivo = true, n = 0, t: ReturnType<typeof setTimeout>;
    const olha = async () => {
      clearTimeout(t);
      if (document.visibilityState === 'visible') { const s = await pergunta(ref); n++; if (!vivo) return; if (s && s.estado !== 'aguarda' && s.estado !== tela!.estado) { if (s.estado === 'nada') { novo(); setAviso(tela!.estado === 'analise' ? 'O pagamento não foi aprovado. Tente outro cartão ou Pix.' : 'Esse Pix não vale mais. Gere outro.'); } else mostra(s); return; }
        if (s?.estado === 'aguarda' && pixVenceu(tela!.pix?.vence)) { guarda(q, null); setTela(null); setAviso('Esse Pix venceu, e nada foi cobrado. É só gerar outro.'); return; } }   // o código tem hora para vencer
      if (n < 150) t = setTimeout(olha, n < 60 ? 5000 : 15_000);
    };
    const voltou = () => { if (document.visibilityState === 'visible') { n = Math.min(n, 60); olha(); } };
    olha(); document.addEventListener('visibilitychange', voltou);
    return () => { vivo = false; clearTimeout(t); document.removeEventListener('visibilitychange', voltou); };
  }, [esperando, ref]);

  const novo = () => { guarda(q, null); setRef(crypto.randomUUID()); setTela(null); };
  const conserta = (campo: string) => setRuim((r) => { const { [campo]: _, ...resto } = r; return resto; });
  const mudaD = (campo: keyof Dados) => (v: string) => { const x = MASCARA[campo] && campo !== 'numero' ? MASCARA[campo](v) : v; setD((a) => ({ ...a, [campo]: x })); conserta(campo); if (campo === 'cep') buscaCep(x); };
  const mudaK = (campo: keyof Cartao) => (v: string) => { setK((a) => ({ ...a, [campo]: MASCARA[campo] ? MASCARA[campo](v) : v })); conserta(`c-${campo}`); };
  const sai = (campo: keyof Dados) => () => { if (d[campo]) { const e = erros(CAMPOS, d)[campo]; if (e) setRuim((r) => ({ ...r, [campo]: e })); } };
  const saiK = (campo: keyof Cartao) => () => { if (k[campo]) { const e = erros(CAMPOS_CARTAO, k)[campo]; if (e) setRuim((r) => ({ ...r, [`c-${campo}`]: e })); } };

  function buscaFrete(cep: string) {
    setEnvios('busca'); setEnvio(null);
    const eu: Promise<Envio[] | null> = fetch('/api/frete', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ cep, pedido: Object.fromEntries(new URLSearchParams(q)) }), signal: AbortSignal.timeout(12_000) })
      .then((r) => r.json()).then((j) => (j.envios as Envio[] | null) ?? null).catch(() => null).then((l) => { if (cotando.current === eu) { setEnvios(l); setEnvio(l?.[0] ?? null); } return l; });
    return cotando.current = eu;
  }
  async function buscaCep(v: string) {
    const cep = digitos(v); if (cep.length !== 8 || cep === cepVisto.current) return;
    cepVisto.current = cep; buscaFrete(cep);
    try {
      const j = await (await fetch(`https://viacep.com.br/ws/${cep}/json/`, { signal: AbortSignal.timeout(5000) })).json();
      if (cepVisto.current !== cep) return;
      if (j.erro) setRuim((r) => ({ ...r, cep: 'Não achamos esse CEP. Confira ou preencha o endereço.' }));
      else { setD((a) => ({ ...a, rua: j.logradouro || a.rua, bairro: j.bairro || a.bairro, cidade: `${j.localidade} - ${j.uf}` })); ['cep', 'rua', 'bairro', 'cidade'].forEach(conserta); requestAnimationFrame(() => document.getElementById(j.logradouro ? 'numero' : 'rua')?.focus()); }
    } catch { /* sem a consulta, a pessoa preenche na mão */ }
    setCepAchou(true);
  }
  const leva = () => document.querySelector<HTMLElement>('.pagar [aria-invalid=true]')?.focus();
  const foca = (r: Record<string, string>) => { setRuim(r); setVez((n) => n + 1); if (Object.keys(r).some((x) => ['rua', 'bairro', 'cidade', 'numero'].includes(x))) setCepAchou(true); requestAnimationFrame(leva); };

  async function continua() {
    if (ocupado) return;
    const r = erros(CAMPOS, d); if (r.cep && !cepAchou) for (const x of ['rua', 'numero', 'bairro', 'cidade']) delete r[x];   // um passo de cada vez: o endereço abre depois do CEP
    if (Object.keys(r).length) return foca(r);
    if (envios === 'busca') { setOcupado('Calculando o frete'); const l = await cotando.current; setOcupado(''); if (l) return requestAnimationFrame(() => document.querySelector('.envio')?.scrollIntoView({ block: 'center', behavior: 'smooth' })); }   // mostra o valor antes de seguir
    marca('dados'); fetch('/api/carrinho', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, envio: envio?.id, cupom: usa, visita: visita(), pedido: Object.fromEntries(new URLSearchParams(q)), dados: d }) }).catch(() => {});
    setK((a) => ({ ...a, cpf: a.cpf || d.cpf })); setRuim({}); setAviso(''); setVolta(false); setEtapa(2); history.pushState(null, '', `/pagar?${q}${q && '&'}etapa=2`); topo();
  }
  async function paga() {
    if (!c || ocupado) return;
    if (forma === 'cartao') { const r = Object.fromEntries(Object.entries(erros(CAMPOS_CARTAO, k)).map(([n, e]) => [`c-${n}`, e])); if (Object.keys(r).length) return foca(r); }
    setAviso(''); setOcupado(forma === 'pix' ? 'Gerando o Pix' : 'Falando com o banco');
    let r: Situacao | Falha;
    try {
      const resp = await fetch('/api/pagar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ref, forma, total: c.total, envio: envio?.id, cupom: usa, novidades, visita: visita(), pedido: Object.fromEntries(new URLSearchParams(q)), dados: d, ...(forma === 'cartao' && { cartao: k, vezes }) }) });
      r = await resp.json();
    } catch { r = { erro: 'incerto', frase: '' }; }
    if ('erro' in r && r.erro === 'incerto') r = await confere(r);
    setOcupado('');
    if ('erro' in r) { if (r.erro === 'frete') await buscaFrete(digitos(d.cep)); if (r.erro === 'cupom') cupom.larga(); setAviso(r.frase); requestAnimationFrame(() => document.querySelector('.falha')?.scrollIntoView({ block: 'center', behavior: 'smooth' })); return; }
    setK({ ...SEM_CARTAO, cpf: d.cpf }); mostra(r);
  }
  /** A internet caiu no meio: antes de deixar tentar de novo, pergunta se a cobrança entrou. */
  async function confere(f: Falha): Promise<Situacao | Falha> {
    setOcupado('Conferindo o pagamento'); let respondeu = false;
    for (let i = 0; i < 8; i++) { await espera(4000); const s = await pergunta(ref); if (s) { respondeu = true; if (s.estado === 'pago' || s.estado === 'analise') return s; if (s.estado === 'aguarda') break; } }
    return { ...f, frase: respondeu ? 'A conexão caiu, e nada foi cobrado. Pode tentar de novo.' : 'Não deu para confirmar o pagamento. Antes de tentar de novo, fale com a gente no WhatsApp.' };
  }
  const copia = async () => { try { await navigator.clipboard.writeText(tela!.pix!.codigo); } catch { const x = document.getElementById('pix-codigo') as HTMLTextAreaElement; x.select(); document.execCommand('copy'); } setCopiou(true); setTimeout(() => setCopiou(false), 2500); };

  if (c === undefined) return <div className="pagar" />;
  if (c === null) return <section className="sec pagar-fim"><div className="larg"><h1>Vamos montar de novo?</h1><p className="guia">Esse pedido não dá para comprar direto.</p><p><Elo className="botao impresso" href="/criar"><Icone n="toyart" />Montar meu boneco</Elo></p></div></section>;

  const cor = (c.pessoas ? MODELOS.find((m) => m.id === c.estilo)! : MODELOS[3]).cor, foto = retrato(c.estilo, c.pessoas, c.pets, c.bicho), montar = `/criar?${q}&passo=fechar`, zap = linkWhats(numero, mensagemPago(c, ref));
  const frete = c.frete !== null ? c.frete ? dinheiro(c.frete) : 'grátis' : envios === undefined && !tela ? 'pelo seu CEP' : envios === 'busca' ? 'calculando' : 'à parte';
  const resumo = <aside className={`resumo ${abre || tela ? 'aberto' : ''}`} aria-label="Seu pedido">
    <div className="resumo-t"><img className={cor} src={foto} alt="" width="120" height="120" /><div><p className="t">{ESTILOS[c.estilo]}</p><p>{quem(c.pessoas, c.pets, c.bicho)}, {ALTURAS[c.estilo]}</p><p>{c.nome ? `Na base: ${c.nome}` : 'Nome da base: no WhatsApp'}</p></div>{!tela && <Elo href={montar} className="muda">Mudar</Elo>}</div>
    <p className="exemplo-l"><Icone n="foto" />Imagem de exemplo. Você aprova a prévia do seu no WhatsApp.</p>
    {c.desconto > 0 && <p className="vale"><Icone n="preco" /><span>Cupom de {CUPOM}%</span><b>− {dinheiro(c.desconto)}</b></p>}
    {!tela && !usa && podeCupom && <button type="button" className="vale oferta" onClick={() => abreCupom({ nome: d.nome, fone: d.fone })}><Icone n="preco" /><span>{CUPOM}% no primeiro pedido</span><b>Resgatar</b></button>}
    <button type="button" className="abre-v" aria-expanded={abre} onClick={() => setAbre(!abre)}><span>{abre ? 'Total agora' : 'Ver os valores'}</span><b className="t">{dinheiro(c.total)}</b><Chevron /></button>
    <dl><div><dt>Boneco</dt><dd>{dinheiro(c.boneco)}</dd></div>{c.urgencia > 0 && <div><dt>Urgente</dt><dd>+ {dinheiro(c.urgencia)}</dd></div>}<div><dt>Frete</dt><dd>{frete}</dd></div><div><dt>Produção</dt><dd>{PRODUCAO[c.prazo]}</dd></div>{c.dia && <div><dt>Para o dia</dt><dd>{porExtenso(c.dia)}</dd></div>}<div className="soma"><dt>Total{tela ? '' : ' agora'}</dt><dd className="t">{dinheiro(c.total)}</dd></div></dl>
    {c.frete === null && (envios === null || !!tela) && <p className="nota">O frete a gente combina no WhatsApp, pelo seu CEP.</p>}</aside>;
  const cabeca = <Cabeca para={tela ? 'Início' : etapa === 1 ? 'Pedido' : 'Entrega'} volta={tela ? '/' : etapa === 1 ? montar : () => history.back()} />;
  const faixa = teste && <p className="teste">Modo de teste: nenhum valor é cobrado.</p>;

  const pago = tela?.estado === 'pago', chega = envio ? `Previsão: até ${porExtenso(chegaAte(envio.dias, new Date(feito || Date.now()), c.prazo))}.` : '';
  if (tela) return <div className="pagar">{cabeca}<div className="larg pagar-cx">{faixa}<Trilha n={tela.estado === 'aguarda' ? 1 : 2} /><div className="passo" key={tela.estado}>
    {tela.estado === 'aguarda' ? <><h1 ref={titulo} tabIndex={-1}>Pague com Pix</h1>
      <div className="pix">{tela.pix && <>{tela.pix.imagem && <img src={`data:image/png;base64,${tela.pix.imagem}`} alt="Código QR do Pix" width="240" height="240" />}
        <div><p className="pix-valor t">{dinheiro(c.total)}</p><label className="sr" htmlFor="pix-codigo">Pix copia e cola</label><textarea id="pix-codigo" readOnly rows={3} value={tela.pix.codigo} onFocus={(e) => e.target.select()} />
          <button type="button" className={`botao ${copiou ? 'ok' : ''}`} onClick={copia}>{copiou ? <><Certo />Copiado</> : 'Copiar código Pix'}</button><p className="espera" role="status"><i aria-hidden="true" />Esperando o pagamento. A tela muda sozinha.</p></div></>}</div>
      <p className="depois"><span className="zap-i"><Whats /></span><span>Assim que o Pix cair, o prazo começa a contar e você manda a foto no WhatsApp.</span></p>
      <button type="button" className="liga" onClick={() => { setTela(null); topo(); }}>Pagar de outro jeito</button></>
      : <div className="pago" role="status"><div className={`pago-f ${cor}`}><img src={foto} alt="" width="200" height="200" /><span className="selo-ok">{pago ? <Certo /> : <Icone n="prazo" />}</span></div>
        <h1 ref={titulo} tabIndex={-1}>{pago ? 'Pagamento confirmado!' : 'Pagamento em análise'}</h1>
        <p className="guia">{pago ? <>O prazo já está contando. Agora é com a gente, no WhatsApp: <b>manda a foto</b> e a gente personaliza o boneco com você.</> : 'O banco está conferindo, e o prazo começa quando ele aprovar. Já pode adiantar a foto no WhatsApp.'}</p>
        <a className="botao zap-b" href={zap} target="_blank" rel="noopener"><Whats />Mandar a foto no WhatsApp</a>
        <ul className="dicas-f">{[['rosto', 'De frente'], ['luz', 'Com luz'], ['foco', 'Nítida']].map(([i, t]) => <li key={t}><Icone n={i} />{t}</li>)}</ul>
        <p className="nota">Seu pedido é o <b>{codigo(ref)}</b>. Ele já vai escrito na mensagem.</p>
        {pago && <><Caminho feito={1} chega={chega} prazo={c.prazo} /><button type="button" className="liga" onClick={() => { novo(); setEtapa(1); topo(); }}>Comprar outro</button></>}</div>}
  </div>{resumo}</div></div>;

  const opcoes = Array.from({ length: c.parcelas }, (_, i) => i + 1);
  return <form className="pagar" noValidate onKeyDown={proximo} onSubmit={(e: FormEvent) => { e.preventDefault(); etapa === 1 ? continua() : paga(); }}>{cabeca}<div className="larg pagar-cx">{faixa}<Trilha n={etapa - 1} />{resumo}
    <div className="pagar-lado">
      <div key={etapa} className={`passo ${volta ? 'recua' : ''}`}>
        {etapa === 1 ? <><h1 ref={titulo} tabIndex={-1}>Quem recebe?</h1><fieldset className="folheto"><legend><Icone n="pessoa" />Seus dados</legend><div className="dados">
          <Dado id="nome" rotulo="Nome completo" valor={d.nome} erro={ruim.nome} muda={mudaD('nome')} dica={d.nome.trim() && erros(CAMPOS, d).nome ? 'Nome e sobrenome.' : ''} onBlur={sai('nome')} autoComplete="name" maxLength={100} className="toda" />
          <Dado id="cpf" rotulo="CPF" valor={d.cpf} erro={ruim.cpf} muda={mudaD('cpf')} onBlur={sai('cpf')} inputMode="numeric" autoComplete="off" className="larga" />
          <Dado id="fone" rotulo="WhatsApp com DDD" valor={d.fone} erro={ruim.fone} muda={mudaD('fone')} onBlur={sai('fone')} type="tel" autoComplete="tel-national" className="larga" />
          <Dado id="email" rotulo="E-mail" valor={d.email} erro={ruim.email} muda={mudaD('email')} onBlur={sai('email')} type="email" autoComplete="email" autoCapitalize="none" maxLength={120} className="toda" />
          </div></fieldset><fieldset className="folheto"><legend><Icone n="local" />Endereço</legend><div className="dados">
          <Dado id="cep" rotulo="CEP" valor={d.cep} erro={ruim.cep} muda={mudaD('cep')} onBlur={sai('cep')} inputMode="numeric" autoComplete="postal-code" className={cepAchou ? '' : 'toda'} />
          {cepAchou && <><Dado id="numero" rotulo="Número" valor={d.numero} erro={ruim.numero} muda={mudaD('numero')} maxLength={10} autoComplete="off" />
            <Dado id="rua" rotulo="Rua" valor={d.rua} erro={ruim.rua} muda={mudaD('rua')} autoComplete="address-line1" maxLength={120} className="toda" />
            <Dado id="complemento" rotulo="Complemento (opcional)" valor={d.complemento} muda={mudaD('complemento')} autoComplete="address-line2" maxLength={80} className="toda" />
            <Dado id="bairro" rotulo="Bairro" valor={d.bairro} erro={ruim.bairro} muda={mudaD('bairro')} autoComplete="address-level3" maxLength={80} />
            <Dado id="cidade" enterKeyHint="done" rotulo="Cidade" valor={d.cidade} erro={ruim.cidade} muda={mudaD('cidade')} autoComplete="address-level2" maxLength={80} /></>}</div>{!cepAchou && <p className="nota">Entregamos em todo o Brasil. O endereço e o frete aparecem pelo CEP.</p>}
          <div className="envio" aria-live="polite">{envios === 'busca' ? <p className="nota">Calculando o frete</p> : envios && <><h2 className="t">Entrega</h2><div className={`blocos ${envios.length > 1 ? 'dois' : ''}`} role="group" aria-label="Entrega">{envios.map((x) => <button key={x.id} type="button" aria-pressed={envio?.id === x.id} onClick={() => setEnvio(x)}><Icone n={x.id === 2 ? 'urgente' : 'entrega'} /><strong className="t">{dinheiro(x.preco)}</strong><span>{x.nome}<br />Previsão: {porExtenso(chegaAte(x.dias, undefined, c.prazo))}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>
            {!!c.dia && !!envio && chegaAte(envio.dias, undefined, c.prazo) > c.dia && <p className="nota">Pode chegar depois de {porExtenso(c.dia)}. Se a data é certa, fale com a gente antes.</p>}</>}</div></fieldset></>
        : <><h1 ref={titulo} tabIndex={-1}>Como quer pagar?</h1>
          <div className="blocos dois forma" role="group" aria-label="Forma de pagamento">{([['pix', 'pix', 'Pix', 'Aprova na hora'], ['cartao', 'cartao', 'Cartão de crédito', c.parcelas > 1 ? `Até ${c.parcelas}x sem juros` : 'À vista']] as const).map(([id, i, t, s]) => <button key={id} type="button" aria-pressed={forma === id} disabled={!!ocupado} onClick={() => { setForma(id); setAviso(''); setRuim({}); }}><Icone n={i} /><strong className="t">{t}</strong><span>{s}</span><i className="marca-v" aria-hidden="true"><Certo /></i></button>)}</div>
          {forma === 'cartao' && <><div className="cartao-v" aria-hidden="true"><i /><Icone n="toyart" /><b>{(k.numero || '•••• •••• •••• ••••')}</b><span>{k.nome.trim() || 'Nome no cartão'}</span><span>{k.validade || 'MM/AA'}</span></div><div className="dados">
            <Dado id="c-numero" rotulo="Número do cartão" valor={k.numero} erro={ruim['c-numero']} muda={mudaK('numero')} onBlur={saiK('numero')} inputMode="numeric" autoComplete="cc-number" className="toda" />
            <Dado id="c-validade" rotulo="Validade (MM/AA)" valor={k.validade} erro={ruim['c-validade']} muda={mudaK('validade')} onBlur={saiK('validade')} inputMode="numeric" autoComplete="cc-exp" />
            <Dado id="c-ccv" rotulo="Código (CVV)" valor={k.ccv} erro={ruim['c-ccv']} muda={mudaK('ccv')} onBlur={saiK('ccv')} inputMode="numeric" autoComplete="cc-csc" />
            <Dado id="c-nome" rotulo="Nome no cartão" valor={k.nome} erro={ruim['c-nome']} muda={mudaK('nome')} onBlur={saiK('nome')} autoComplete="cc-name" autoCapitalize="characters" maxLength={60} className="toda" />
            <Dado id="c-cpf" enterKeyHint="done" rotulo="CPF do titular" valor={k.cpf} erro={ruim['c-cpf']} muda={mudaK('cpf')} onBlur={saiK('cpf')} inputMode="numeric" autoComplete="off" className="toda" />
            {c.parcelas > 1 && <div className="dado toda"><label htmlFor="vezes">Parcelas</label><select id="vezes" value={vezes} onChange={(e) => setVezes(+e.target.value)}>{opcoes.map((n) => <option key={n} value={n}>{n}x de {dinheiro(Math.floor((c.total / n) * 100) / 100)}</option>)}</select></div>}</div></>}
          {forma === 'pix' && <p className="depois"><Icone n="pix" /><span>O código aparece aqui na tela. Pagou, a confirmação é na hora.</span></p>}
          <label className="novidades"><input type="checkbox" checked={novidades} onChange={(e) => setNovidades(e.target.checked)} />Quero receber novidades e ofertas</label>
          <p className="seguro"><Icone n="cadeado" />Pagamento processado pelo Asaas. A gente não guarda o seu cartão.</p></>}
        {aviso && <p className="falha" role="alert">{aviso}</p>}
      </div>
      <section className="depois-p"><h2 className="t">Depois do pagamento</h2><Caminho depois prazo={c.prazo} /></section>
      {etapa === 2 && <p className="nota regras">A gente só imprime depois que você aprova a prévia. <a href="/trocas" target="_blank">Trocas</a> e <a href="/privacidade" target="_blank">privacidade</a>.</p>}
    </div></div>
    <div className="criar-pe"><Falta textos={Object.values(ruim)} vez={vez} leva={leva} /><p className="total">{c.frete === null ? 'mais o frete' : c.frete ? 'com o frete' : 'frete grátis'}<b className="t">{dinheiro(c.total)}</b></p><button className="botao impresso" disabled={!!ocupado} aria-live="polite">{ocupado ? <><i className="roda" aria-hidden="true" />{ocupado}</> : etapa === 1 ? <>Continuar <Seta /></> : forma === 'pix' ? 'Gerar Pix' : 'Pagar'}</button></div>
  </form>;
}
