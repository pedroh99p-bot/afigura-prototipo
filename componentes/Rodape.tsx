'use client';
import { usePathname } from 'next/navigation';
import { Borda } from './Borda';
import { Whats } from './Icones';
import { Elo } from './Passagem';
import { PAGINAS } from './Topo';

const GRUPOS: [string, string[]][] = [
  ['Modelos', ['/boneco-toy-art-personalizado', '/boneco-caricatura-personalizado', '/boneco-realista-personalizado', '/boneco-pet-personalizado', '/precos']],
  ['Para quem', ['/boneco-casal-personalizado', '/boneco-familia-personalizado', '/topo-de-bolo-personalizado', '/boneco-formatura-personalizado', '/empresas']],
  ['Presentes', ['/presente-personalizado-com-foto', '/presente-para-namorado', '/presente-para-mae', '/presente-para-pai', '/presente-de-casamento', '/homenagem-pet']],
  ['Ajuda', ['/guia-boneco-personalizado', '/como-funciona', '/perguntas', '/trocas', '/privacidade']],
];
export function Rodape({ empresa, whats }: { empresa: string[]; whats: string }) {
  if (['/criar', '/pagar'].includes(usePathname())) return null;
  const email = empresa.find((e) => e.includes('@')), [antes, depois] = email?.split('@') ?? [];   // email_off e o @ partido: o Cloudflare não embaralha e não carrega o arquivo que desembaralha
  return <footer className="rodape escuro"><Borda t="chao" /><div className="larg">
    <p className="frase t">Quem você ama, em pé na estante.</p>
    <div className="pe-links">{GRUPOS.map(([n, l]) => <div key={n}><b>{n}</b><ul>{l.map((h) => <li key={h}><Elo href={h} prefetch={false}>{PAGINAS[h]}</Elo></li>)}</ul></div>)}
      <div><b>Fale com a gente</b><ul><li><a className="botao zap-b" href={whats} target="_blank" rel="noopener"><Whats />WhatsApp</a></li>{email && <li dangerouslySetInnerHTML={{ __html: `<!--email_off--><a href="mailto:${encodeURI(email)}">E-mail</a><!--/email_off-->` }} />}</ul></div></div>
    <div className="pe-base"><img src="/marca/logo-sobre-escuro.svg" alt="a.figura" width="118" height="27" loading="lazy" /><p className="viela">Uma marca <img src="/marca/da-viela.svg" alt="da.viela" width="430" height="84" loading="lazy" /></p></div>
    <details><summary>Dados da loja</summary>{empresa.map((e) => <p key={e}>{e === email ? <>{antes}{'@'}{depois}</> : e}</p>)}</details>
  </div></footer>;
}
