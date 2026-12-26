'use client';
import { usePathname } from 'next/navigation';
import { Elo } from './Passagem';
export function Rodape({ empresa, whats }: { empresa: string[]; whats: string }) {
  if (usePathname() === '/criar') return null;
  return <footer className="rodape escuro"><div className="larg">
    <div><img src="/marca/logo-sobre-escuro.svg" alt="a.figura" width="150" height="35" loading="lazy" /><p style={{ marginTop: '1rem' }}>A pessoa vira peça.</p><p className="nota" style={{ marginTop: '.6rem' }}>a.figura é uma marca da casa da.viela</p>{empresa.map((e) => <p className="nota" key={e}>{e}</p>)}</div>
    <ul>{[['/boneco-toy-art-personalizado', 'Toy Art'], ['/boneco-caricatura-personalizado', 'Caricatura'], ['/boneco-realista-personalizado', 'Realista'], ['/boneco-pet-personalizado', 'Pet'], ['/boneco-casal-personalizado', 'Casal'], ['/boneco-familia-personalizado', 'Família'], ['/empresas', 'Empresas'], ['/precos', 'Preços'], ['/como-funciona', 'Como é feito'], ['/perguntas', 'Perguntas'], ['/trocas', 'Trocas'], ['/privacidade', 'Privacidade']].map(([h, n]) => <li key={h}><Elo href={h}>{n}</Elo></li>)}<li><a href={whats} target="_blank" rel="noopener">WhatsApp</a></li></ul>
  </div></footer>;
}
