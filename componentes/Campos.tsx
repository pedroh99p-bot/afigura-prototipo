'use client';
import type { KeyboardEvent } from 'react';
import type { Contato } from '@/lib/guardado';
import { CAMPOS, MASCARA } from '@/lib/pagar.mjs';
import { Icone } from './Icone';
import { Whats } from './Icones';

/** "Próximo" no teclado pula para o campo seguinte. Sem isto, no iPhone, a tecla enviava o formulário e os avisos de erro apareciam antes da hora. No último campo ela envia. */
export const proximo = (e: KeyboardEvent<HTMLElement>) => {
  const a = e.target as HTMLInputElement; if (e.key !== 'Enter' || a.tagName !== 'INPUT' || a.type === 'checkbox') return;
  const l = [...e.currentTarget.querySelectorAll<HTMLElement>('input:not([type=checkbox], [type=file], [type=hidden]), select')].filter((x) => x.offsetParent), n = l[l.indexOf(a) + 1]; if (n) { e.preventDefault(); n.focus(); }
};
/** Só o primeiro nome já serve aqui. O nome completo é pedido na hora de pagar. */
export const contatoRuim = (c: Contato): Partial<Contato> => ({ ...(c.nome.trim().length < 2 && { nome: 'Coloque o seu nome.' }), ...(!CAMPOS.fone[0](c.fone) && { fone: CAMPOS.fone[1] }) });
/** Nome e WhatsApp, do mesmo jeito no montador e na prévia. */
export function Campos({ c, ruim, muda, base = 'ct' }: { base?: string; c: Contato; ruim: Partial<Contato>; muda: (c: Contato) => void }) {
  return <div className="contato-c" onKeyDown={proximo}>
    <label className="campo"><Icone n="pessoa" /><span className="sr">Seu nome</span><input id={`${base}-nome`} value={c.nome} maxLength={60} placeholder="Seu nome" autoComplete="name" enterKeyHint="next" aria-invalid={!!ruim.nome} aria-describedby={`${base}-nome-e`} onChange={(e) => muda({ ...c, nome: e.target.value })} /></label>
    <p className="erro" id={`${base}-nome-e`}>{ruim.nome}</p>
    <label className="campo"><span className="zap-i"><Whats /></span><span className="sr">WhatsApp com DDD</span><input id={`${base}-fone`} type="tel" value={c.fone} placeholder="WhatsApp com DDD" autoComplete="tel-national" enterKeyHint="done" aria-invalid={!!ruim.fone} aria-describedby={`${base}-fone-e`} onKeyDown={(k) => k.key === 'Enter' && k.currentTarget.blur()} onChange={(e) => muda({ ...c, fone: MASCARA.fone(e.target.value) })} /></label>
    <p className="erro" id={`${base}-fone-e`}>{ruim.fone}</p>
  </div>;
}
export const focaErro = () => requestAnimationFrame(() => document.querySelector<HTMLElement>('.contato-c [aria-invalid=true]')?.focus());
