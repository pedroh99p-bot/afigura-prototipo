// Porta do painel. Sem PAINEL_SENHA (12 letras ou mais) no servidor, o painel não existe.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { cookies } from 'next/headers';
import { notFound, redirect } from 'next/navigation';
import { banco, grava, linha } from './banco';

const NOME = process.env.NODE_ENV === 'production' ? '__Host-painel' : 'painel', DURA = 12 * 3600;
const senha = () => { const s = process.env.PAINEL_SENHA?.trim() ?? ''; return s.length >= 12 ? s : null; };
export const ligado = () => !!senha() && !!banco();
const resumoDe = (t: string) => createHash('sha256').update(t).digest();
/** A senha entra na conta: trocou a senha, todo mundo sai. */
const marca = (token: string) => resumoDe(`${token}:${senha()}`).toString('hex');
export const confere = (tentativa: unknown) => { const s = senha(); return !!s && typeof tentativa === 'string' && timingSafeEqual(resumoDe(tentativa), resumoDe(s)); };

export async function entra() {
  const token = randomBytes(32).toString('base64url');
  grava('INSERT INTO sessoes VALUES (?,?)', marca(token), Date.now() + DURA * 1000);
  (await cookies()).set(NOME, token, { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: DURA });
}
export async function dentro() {
  const token = (await cookies()).get(NOME)?.value;
  return ligado() && !!token && token.length < 100 && !!linha('SELECT 1 FROM sessoes WHERE hash=? AND ate>?', marca(token), Date.now());
}
export async function sai() {
  const c = await cookies(), token = c.get(NOME)?.value;
  if (token) grava('DELETE FROM sessoes WHERE hash=?', marca(token));
  c.set(NOME, '', { httpOnly: true, secure: true, sameSite: 'strict', path: '/', maxAge: 0 });
}
/** Toda página do painel começa por aqui: o layout sozinho não protege a página. */
export async function exige() { if (!ligado()) notFound(); if (!await dentro()) redirect('/painel/entrar'); }
