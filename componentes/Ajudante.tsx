'use client';
import { usePathname } from 'next/navigation';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { responde, type Pergunta, type Resposta } from '@/lib/ajuda.mjs';
import { linkWhats, duvida } from '@/lib/loja.mjs';
import { Icone } from './Icone';
import { Seta, Whats } from './Icones';
import { Elo } from './Passagem';

export const abreAjuda = () => dispatchEvent(new Event('ajuda'));
const Rosto = () => <span className="rosto" aria-hidden="true"><img src="/img/m-lu.webp" alt="" width="190" height="323" loading="lazy" /></span>;
export const BotaoAjuda = ({ curto = false }: { curto?: boolean }) => <button type="button" className={curto ? 'ajuda-curto' : 'botao claro-b'} aria-label={curto ? 'Tirar uma dúvida' : undefined} onClick={abreAjuda}>{curto ? <Icone n="duvida" /> : <><Rosto />Tirar dúvida</>}</button>;

const RAPIDAS: [string, string, string][] = [['preco', 'Preço', 'Quanto custa?'], ['tamanho', 'Tamanho', 'Qual é o tamanho?'], ['prazo', 'Prazo', 'Quanto tempo leva?'], ['foto', 'Foto', 'Que foto eu mando?'], ['aprova', 'Prévia', 'Vejo antes de ficar pronto?'], ['empresa', 'Empresas', 'Faz para empresas?']];
type Fala = { eu: string } | Resposta & { pergunta?: string };

/** Tira-dúvidas: responde na hora, com o que está em dados/. Não manda nada para fora. */
export function Ajudante({ numero, perguntas, produtos }: { numero: string; perguntas: Pergunta[]; produtos: unknown }) {
  const caixa = useRef<HTMLDialogElement>(null), fim = useRef<HTMLDivElement>(null), campo = useRef<HTMLInputElement>(null), c = usePathname(), [falas, setFalas] = useState<Fala[]>([{ r: 'Oi! O que você quer saber?' }]), [texto, setTexto] = useState('');
  useEffect(() => {
    const d = caixa.current!, v = visualViewport;
    // a caixa mora na parte da tela que a pessoa vê: o teclado encolhe essa parte e depois a empurra, e são dois avisos diferentes (resize e scroll)
    const cabe = () => { if (v && d.open) for (const [n, x] of [['topo', v.offsetTop], ['vista', v.height], ['lado', v.offsetLeft], ['larga', v.width]] as const) d.style.setProperty(`--${n}`, `${x}px`); };
    const abre = () => { if (!d.open) d.showModal(); cabe(); };
    addEventListener('ajuda', abre); addEventListener('resize', cabe); v?.addEventListener('resize', cabe); v?.addEventListener('scroll', cabe);
    return () => { removeEventListener('ajuda', abre); removeEventListener('resize', cabe); v?.removeEventListener('resize', cabe); v?.removeEventListener('scroll', cabe); };
  }, []);
  useEffect(() => { caixa.current!.close(); }, [c]);
  useEffect(() => { fim.current!.scrollTo({ top: fim.current!.scrollHeight, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }, [falas]);
  const estilo = { '/boneco-toy-art-personalizado': 'toyart', '/boneco-caricatura-personalizado': 'caricatura', '/boneco-realista-personalizado': 'realista' }[c] ?? null;
  const pergunta = (t: string) => { const r = responde(t, { perguntas, produtos, estilo }); if (r.length) setFalas((f) => [...f, { eu: t.trim() }, ...r.map((x) => ({ ...x, pergunta: t.trim() }))]); };
  const manda = (e: FormEvent) => { e.preventDefault(); pergunta(texto); setTexto(''); campo.current?.focus(); };
  return <dialog className="ajuda" ref={caixa} aria-label="Tira-dúvidas" onClick={(e) => { if (e.target === e.currentTarget) caixa.current!.close(); }}>
    <div className="ajuda-cx">
      <header><Rosto /><p><b className="t">Tira-dúvidas</b><small>Resposta automática</small></p><button aria-label="Fechar" onClick={() => caixa.current!.close()}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" /></svg></button></header>
      <div className="falas" ref={fim} role="log" aria-live="polite" tabIndex={0} aria-label="Conversa">{falas.map((f, i) => 'eu' in f ? <p key={i} className="fala eu">{f.eu}</p> : <div key={i} className="fala">
        <p>{f.r}</p>{f.tabela && <dl>{f.tabela.map(([n, v]) => <div key={n}><dt>{n}</dt><dd>{v}</dd></div>)}</dl>}
        {f.acoes?.map((a) => a.whats ? <a key={a.t} className="fala-b zap-b" href={linkWhats(numero, a.leva ? `Oi! Vim pelo site e tenho uma dúvida: ${f.pergunta}` : duvida([], 'tira-dúvidas'))} target="_blank" rel="noopener"><Whats />{a.t}</a> : c === '/criar' ? <a key={a.t} className="fala-b" href={a.href}><Icone n="toyart" />{a.t}</a> : <Elo key={a.t} className="fala-b" href={a.href!} onClick={() => caixa.current!.close()}><Icone n={a.href === '/empresas' ? 'empresa' : 'toyart'} />{a.t}</Elo>)}</div>)}</div>
      <div className="rapidas">{RAPIDAS.map(([i, n, p]) => <button key={i} onClick={() => pergunta(p)}><Icone n={i} />{n}</button>)}</div>
      <form onSubmit={manda}><label className="sr" htmlFor="duvida">Sua pergunta</label><input id="duvida" ref={campo} value={texto} maxLength={200} onChange={(e) => setTexto(e.target.value)} placeholder="Escreve a sua pergunta" autoComplete="off" enterKeyHint="send" /><button aria-label="Enviar" disabled={!texto.trim()}><Seta /></button></form>
    </div>
  </dialog>;
}
