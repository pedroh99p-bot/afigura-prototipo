import { notFound, redirect } from 'next/navigation';
import { dentro, ligado } from '@/lib/painel';
import type { Busca_ } from '../pecas';
export default async function Entrar({ searchParams }: { searchParams: Busca_ }) {
  if (!ligado()) notFound(); if (await dentro()) redirect('/painel');
  const { erro } = await searchParams;
  return <div className="painel entrar"><form method="post" action="/painel/acao"><img src="/marca/logo-sobre-claro.svg" alt="a.figura" width="150" height="35" /><label htmlFor="senha">Senha</label><input id="senha" name="senha" type="password" autoComplete="current-password" required autoFocus maxLength={200} />{erro && <p role="alert">{erro === 'espera' ? 'Muitas tentativas. Espere 15 minutos.' : 'Senha errada.'}</p>}<button className="bt cheio" name="acao" value="entrar">Entrar</button></form></div>;
}
