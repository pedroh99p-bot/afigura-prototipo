'use client';
import { useRef, useState } from 'react';
const espera = (el: HTMLElement, certo: string) => new Promise<void>((ok, nao) => { const t = setTimeout(() => nao(new Error('tempo')), 20_000); el.addEventListener(certo, () => { clearTimeout(t); ok(); }, { once: true }); el.addEventListener('error', () => { clearTimeout(t); nao(new Error('ler')); }, { once: true }); });
/** Redesenha em até 1600 px. O arquivo novo sai sem o lugar e a hora da foto. */
async function reduz(fonte: CanvasImageSource, l: number, a: number) {
  const k = Math.min(1, 1600 / Math.max(l, a)), c = document.createElement('canvas'); c.width = Math.round(l * k); c.height = Math.round(a * k); const x = c.getContext('2d')!; x.fillStyle = '#F3E6CF'; x.fillRect(0, 0, c.width, c.height); x.drawImage(fonte, 0, 0, c.width, c.height);
  const b = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', .85)); if (!b) throw new Error('ler'); return { b, l: c.width, a: c.height };
}
async function prepara(f: File) {
  const url = URL.createObjectURL(f), d = new FormData();
  try {
    if (f.type.startsWith('video/') || /\.(mp4|mov|m4v)$/i.test(f.name)) {
      const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; const pronto = espera(v, 'loadeddata'); v.src = url; await pronto;
      const foi = espera(v, 'seeked'); v.currentTime = Math.min(1, v.duration / 3 || 0); await foi; const r = await reduz(v, v.videoWidth, v.videoHeight);
      d.set('foto', r.b, 'capa.jpg'); d.set('video', f, 'video.mp4'); d.set('l', String(r.l)); d.set('a', String(r.a));
    } else { const i = new Image(), pronto = espera(i, 'load'); i.src = url; await pronto; const r = await reduz(i, i.naturalWidth, i.naturalHeight); d.set('foto', r.b, 'foto.jpg'); d.set('l', String(r.l)); d.set('a', String(r.a)); }
    return d;
  } finally { URL.revokeObjectURL(url); }
}
export function Envia() {
  const [diz, setDiz] = useState(''), [vai, setVai] = useState(false), campo = useRef<HTMLInputElement>(null);
  const envia = async (l: FileList | null) => {
    if (!l?.length || vai) return; setVai(true); const ruins: string[] = []; let n = 0;
    for (const f of [...l]) {
      setDiz(`Enviando ${++n} de ${l.length}…`);
      try { const r = await fetch('/painel/midia', { method: 'POST', body: await prepara(f) }); if (!r.ok) ruins.push(`${f.name}: ${((await r.json().catch(() => null)) as { erro?: string } | null)?.erro ?? 'não foi. Tente de novo.'}`); }
      catch { ruins.push(`${f.name}: este navegador não conseguiu abrir o arquivo. Se for vídeo do iPhone, grave em Ajustes, Câmera, Formatos, Mais compatível.`); }
    }
    if (campo.current) campo.current.value = ''; setVai(false); if (ruins.length) setDiz(ruins.join('\n')); else location.reload();
  };
  return <div className="envia"><label className="bt cheio">{vai ? 'Enviando…' : 'Escolher fotos e vídeos'}<input ref={campo} type="file" multiple accept="image/*,video/mp4,video/quicktime" disabled={vai} onChange={(e) => void envia(e.target.files)} /></label><p role="status">{diz}</p></div>;
}
