'use client';
import { useState } from 'react';
import { Whats } from '@/componentes/Icones';
/** Abre a conversa e já marca o contato como chamado. */
export function Chama({ id, href }: { id: number; href: string }) {
  const [foi, setFoi] = useState(false);
  return <a className="bt zap" href={href} target="_blank" rel="noopener noreferrer" onClick={() => { setFoi(true); void fetch('/painel/acao', { method: 'POST', body: new URLSearchParams({ acao: 'contato', id: String(id), estado: 'chamado' }), keepalive: true, redirect: 'manual' }).catch(() => {}); }}><Whats />{foi ? 'Chamado' : 'Chamar no WhatsApp'}</a>;
}
