'use client';
import { useEffect, useRef, useState } from 'react';
import type { Contato } from '@/lib/guardado';
import type { Escolha } from '@/lib/loja.mjs';
import { visita } from '@/lib/medir';
import { Campos, contatoRuim, focaErro } from './Campos';
import { Icone } from './Icone';

const LADO = 1024, FALAS = ['Olhando a foto', 'Modelando', 'Imprimindo as camadas', 'Pintando à mão', 'Quase pronto'];
/** Diminui a foto no próprio aparelho. De quebra, o lugar e a data que o celular grava na foto ficam para trás. */
async function encolhe(f: File): Promise<string> {
  const url = URL.createObjectURL(f);
  try {
    const i = new Image(); i.src = url; await i.decode();
    const s = Math.min(1, LADO / Math.max(i.naturalWidth, i.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(i.naturalWidth * s); c.height = Math.round(i.naturalHeight * s);
    if (Math.min(c.width, c.height) < 200) throw new Error('pequena');
    const g = c.getContext('2d')!; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/jpeg', .86);
  } finally { URL.revokeObjectURL(url); }
}
type Props = { escolha: Escolha; contato: Contato; sabe: boolean; muda: (c: Contato) => void; imagem: string; pronta: (imagem: string) => void; anda: (indo: boolean) => void };
/** A pessoa manda a foto e vê o boneco. O desenho é feito no servidor (app/api/previa). */
export function Previa({ escolha: e, contato, sabe, muda, imagem, pronta, anda }: Props) {
  const [foto, setFoto] = useState(''), [pode, setPode] = useState(false), [ruim, setRuim] = useState<Partial<Contato>>({}), [aviso, setAviso] = useState(''), [indo, setIndo] = useState(false), [fala, setFala] = useState(0), [restam, setRestam] = useState(1), arquivo = useRef<HTMLInputElement>(null), vivo = useRef(true);
  useEffect(() => { vivo.current = true; return () => { vivo.current = false; }; }, []);
  useEffect(() => { if (!indo) return; setFala(0); const t = setInterval(() => setFala((n) => Math.min(n + 1, FALAS.length - 1)), 4500); return () => clearInterval(t); }, [indo]);
  const escolheFoto = async (f?: File) => { if (!f) return; setAviso(''); try { setFoto(await encolhe(f)); if (imagem) pronta(''); } catch { setAviso('Não deu para abrir essa foto. Tente outra, maior ou em JPG.'); } };
  async function faz() {
    if (indo) return; setAviso('');
    if (!sabe) { const r = contatoRuim(contato); setRuim(r); if (Object.keys(r).length) return focaErro(); }
    if (!pode) return setAviso('Marque que você tem mais de 18 anos e pode usar a foto.');
    setIndo(true); anda(true);
    try {
      const r = await fetch('/api/previa', { method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: AbortSignal.timeout(95_000), body: JSON.stringify({ foto: foto.split(',')[1], pode, ...contato, visita: visita(), pedido: { estilo: e.estilo, pessoas: String(e.pessoas), pets: String(e.pets), nome: e.nome, ocasiao: e.ocasiao } }) });
      const j = await r.json(); if (!vivo.current) return;
      if (j.imagem) { setRestam(j.restam); pronta(j.imagem); } else setAviso(j.frase);
    } catch { if (vivo.current) setAviso('A prévia não saiu agora. Tente de novo ou continue o pedido.'); }
    if (vivo.current) { setIndo(false); anda(false); }
  }
  const quantos = e.pessoas + e.pets > 1 ? 'Uma foto com todo mundo junto, de frente.' : e.pessoas ? 'De frente, com luz no rosto.' : 'De frente, com o focinho aparecendo.';
  const Entrada = <input ref={arquivo} type="file" accept="image/*" className="sr" tabIndex={-1} aria-hidden="true" onChange={(x) => { escolheFoto(x.target.files?.[0]); x.target.value = ''; }} />, abre = () => arquivo.current?.click();
  if (imagem) return <div className="previa-p pronta">{Entrada}<figure><img src={imagem} alt="Prévia do seu boneco" /><figcaption>Prévia feita por IA</figcaption></figure><p>A final a gente acerta com você antes de imprimir.</p>{restam > 0 && <button type="button" className="liga" onClick={abre}>Tentar com outra foto</button>}{aviso && <p className="falha" role="alert">{aviso}</p>}</div>;
  if (!foto) return <div className="previa-p">{Entrada}<button type="button" className="solta" onClick={abre} onDragOver={(x) => x.preventDefault()} onDrop={(x) => { x.preventDefault(); escolheFoto(x.dataTransfer.files[0]); }}><Icone n="foto" /><b className="t">Escolher a foto</b><span>{quantos}</span></button>{aviso && <p className="falha" role="alert">{aviso}</p>}</div>;
  return <div className={`previa-p ${indo ? 'indo' : ''}`}>{Entrada}
    <div className="previa-f"><img src={foto} alt="A foto que você escolheu" />{indo ? <><i className="previa-c" aria-hidden="true" /><p role="status">{FALAS[fala]}</p></> : <button type="button" className="liga" onClick={abre}>Trocar a foto</button>}</div>
    {!indo && <>{!sabe && <Campos c={contato} ruim={ruim} muda={(c) => { muda(c); setRuim({}); }} />}
      <label className="novidades"><input type="checkbox" checked={pode} onChange={(x) => { setPode(x.target.checked); setAviso(''); }} />Tenho mais de 18 anos e posso usar esta foto</label>
      {aviso && <p className="falha" role="alert">{aviso}</p>}
      <button type="button" className="botao impresso" onClick={faz}><Icone n="modelo" />Ver a minha prévia</button>
      <p className="nota">Leva uns 20 segundos. A foto vai para o Google só para criar a prévia e some daqui em 60 dias. <a href="/privacidade" target="_blank">Privacidade</a></p></>}
  </div>;
}
