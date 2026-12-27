'use client';
import { usePathname } from 'next/navigation';
import { Elo } from './Passagem';
export function Rodape({ empresa, whats }: { empresa: string[]; whats: string }) {
  if (['/criar', '/pagar'].includes(usePathname())) return null;
  return <footer className="rodape escuro"><div className="larg">
    <div><img src="/marca/logo-sobre-escuro.svg" alt="a.figura" width="150" height="35" loading="lazy" /><p style={{ marginTop: '1rem' }}>A pessoa vira peça.</p>{empresa.map((e) => <p className="nota" key={e}>{e.includes('@') ? <a href={`mailto:${e}`}>{e}</a> : e}</p>)}</div>
    <ul>{[['/boneco-toy-art-personalizado', 'Toy Art'], ['/boneco-caricatura-personalizado', 'Caricatura'], ['/boneco-realista-personalizado', 'Realista'], ['/boneco-pet-personalizado', 'Pet'], ['/boneco-casal-personalizado', 'Casal'], ['/boneco-familia-personalizado', 'Família'], ['/topo-de-bolo-personalizado', 'Topo de bolo'], ['/boneco-formatura-personalizado', 'Formatura'], ['/empresas', 'Empresas'], ['/precos', 'Preços'], ['/como-funciona', 'Como é feito'], ['/perguntas', 'Perguntas'], ['/trocas', 'Trocas'], ['/privacidade', 'Privacidade']].map(([h, n]) => <li key={h}><Elo href={h}>{n}</Elo></li>)}<li><a href={whats} target="_blank" rel="noopener">WhatsApp</a></li></ul>
  </div>
    <div className="casa linhas"><div className="larg"><p>Uma marca da casa<img src="/marca/da-viela.svg" alt="da.viela" width="430" height="84" loading="lazy" /></p><p>Da viela pro mundo.</p></div></div></footer>;
}
